import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  OnDestroy,
  PLATFORM_ID,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  signal
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import * as L from 'leaflet';

import {
  BiCityCoverage,
  BiTerritorialCoverage
} from '../../../../../core/admin/models/bi-statistics.model';

type RegionKey = 'north' | 'center' | 'south';
type CoverageTone = 'strong' | 'medium' | 'weak' | 'idle';
type FilterState = CoverageTone | 'all';

interface CityGeoMeta {
  readonly lat: number;
  readonly lng: number;
  readonly region: RegionKey;
  readonly shortLabel?: string;
}

interface MappedCityCoverage extends BiCityCoverage {
  readonly lat: number;
  readonly lng: number;
  readonly region: RegionKey;
  readonly shortLabel: string;
  readonly tone: CoverageTone;
}

interface RegionSummary {
  readonly key: RegionKey;
  readonly label: string;
  readonly cityCount: number;
  readonly activePharmacies: number;
}

interface RegionAccumulator {
  key: RegionKey;
  label: string;
  cityCount: number;
  activePharmacies: number;
}

const CITY_GEO: Record<string, CityGeoMeta> = {
  tunis: { lat: 36.8065, lng: 10.1815, region: 'north', shortLabel: 'Tunis' },
  ariana: { lat: 36.8665, lng: 10.1647, region: 'north', shortLabel: 'Ariana' },
  'ben arous': { lat: 36.7531, lng: 10.2189, region: 'north', shortLabel: 'Ben Arous' },
  manouba: { lat: 36.81, lng: 10.095, region: 'north', shortLabel: 'Manouba' },
  bizerte: { lat: 37.2744, lng: 9.8739, region: 'north', shortLabel: 'Bizerte' },
  beja: { lat: 36.7333, lng: 9.1833, region: 'north', shortLabel: 'Beja' },
  jendouba: { lat: 36.5011, lng: 8.7802, region: 'north', shortLabel: 'Jendouba' },
  kef: { lat: 36.1742, lng: 8.7049, region: 'north', shortLabel: 'Kef' },
  siliana: { lat: 36.0833, lng: 9.3667, region: 'north', shortLabel: 'Siliana' },
  nabeul: { lat: 36.4513, lng: 10.7357, region: 'north', shortLabel: 'Nabeul' },
  zaghouan: { lat: 36.4029, lng: 10.1429, region: 'north', shortLabel: 'Zaghouan' },

  sousse: { lat: 35.8256, lng: 10.6084, region: 'center', shortLabel: 'Sousse' },
  monastir: { lat: 35.777, lng: 10.8262, region: 'center', shortLabel: 'Monastir' },
  mahdia: { lat: 35.5047, lng: 11.0622, region: 'center', shortLabel: 'Mahdia' },
  kairouan: { lat: 35.6781, lng: 10.0963, region: 'center', shortLabel: 'Kairouan' },
  sfax: { lat: 34.7406, lng: 10.7603, region: 'center', shortLabel: 'Sfax' },
  kasserine: { lat: 35.1676, lng: 8.8365, region: 'center', shortLabel: 'Kasserine' },
  'sidi bouzid': { lat: 35.0382, lng: 9.4849, region: 'center', shortLabel: 'Sidi Bouzid' },
  sidi_bouzid: { lat: 35.0382, lng: 9.4849, region: 'center', shortLabel: 'Sidi Bouzid' },

  gabes: { lat: 33.8815, lng: 10.0982, region: 'south', shortLabel: 'Gabes' },
  medenine: { lat: 33.3549, lng: 10.5055, region: 'south', shortLabel: 'Medenine' },
  tataouine: { lat: 32.9297, lng: 10.4518, region: 'south', shortLabel: 'Tataouine' },
  gafsa: { lat: 34.425, lng: 8.7842, region: 'south', shortLabel: 'Gafsa' },
  tozeur: { lat: 33.9197, lng: 8.1335, region: 'south', shortLabel: 'Tozeur' },
  kebili: { lat: 33.7044, lng: 8.969, region: 'south', shortLabel: 'Kebili' }
};

@Component({
  selector: 'app-bi-territorial-coverage',
  standalone: true,
  imports: [],
  templateUrl: './bi-territorial-coverage.component.html',
  styleUrl: './bi-territorial-coverage.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class BiTerritorialCoverageComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer')
  private readonly mapContainer?: ElementRef<HTMLDivElement>;

  readonly coverage = input.required<BiTerritorialCoverage>();

  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private readonly tunisiaBounds = L.latLngBounds(
    [30.1, 7.4],
    [37.7, 12.2]
  );

  private map: L.Map | null = null;
  private readonly markersLayer = L.layerGroup();

  readonly activeFilter = signal<FilterState>('all');

  readonly mappedCities = computed<ReadonlyArray<MappedCityCoverage>>(() => {
    // Étape 1 : collecte des villes géolocalisées sans tone (données brutes tunisiennes)
    type RawEntry = BiCityCoverage & {
      lat: number;
      lng: number;
      region: RegionKey;
      shortLabel: string;
    };

    const rawList: RawEntry[] = this.coverage().cities.flatMap((city) => {
      if (city.pharmacyActive <= 0) return [];
      const meta = this.resolveCity(city.city);
      if (!meta) return [];
      return [{ ...city, lat: meta.lat, lng: meta.lng, region: meta.region, shortLabel: meta.shortLabel ?? city.city }];
    });

    if (rawList.length === 0) return [];

    // Étape 2 : seuils relatifs au dataset tunisien courant
    const max = Math.max(...rawList.map(c => c.pharmacyActive));

    return rawList.map(entry => ({
      ...entry,
      tone: this.coverageTone(entry.pharmacyActive, max)
    }));
  });

  readonly filteredCities = computed<ReadonlyArray<MappedCityCoverage>>(() => {
    const filter = this.activeFilter();
    if (filter === 'all') return this.mappedCities();
    return this.mappedCities().filter(city => city.tone === filter);
  });

  readonly totalActivePharmacies = computed(() =>
    this.coverage().cities.reduce((sum, city) => sum + city.pharmacyActive, 0)
  );

  readonly regionSummaries = computed<ReadonlyArray<RegionSummary>>(() => {
    const base: Record<RegionKey, RegionAccumulator> = {
      north: {
        key: 'north',
        label: 'Nord',
        cityCount: 0,
        activePharmacies: 0
      },
      center: {
        key: 'center',
        label: 'Centre',
        cityCount: 0,
        activePharmacies: 0
      },
      south: {
        key: 'south',
        label: 'Sud',
        cityCount: 0,
        activePharmacies: 0
      }
    };

    for (const city of this.mappedCities()) {
      const region = base[city.region];
      region.cityCount += 1;
      region.activePharmacies += city.pharmacyActive;
    }

    return (['north', 'center', 'south'] as const).map((key) => ({ ...base[key] }));
  });

  readonly unmappedCityCount = computed(() =>
    Math.max(
      this.coverage().cities.filter((city) => city.pharmacyActive > 0).length - this.mappedCities().length,
      0
    )
  );

  readonly strongestRegion = computed(() =>
    this.regionSummaries().reduce<RegionSummary | null>((best, region) => {
      if (!best || region.activePharmacies > best.activePharmacies) {
        return region;
      }
      return best;
    }, null)
  );

  readonly coverageIntensity = computed(() => {
    const total = this.totalActivePharmacies();
    if (total >= 30) return 'dense';
    if (total >= 15) return 'balanced';
    return 'light';
  });

  constructor() {
    effect(() => {
      this.coverage();
      this.activeFilter(); // re-render quand le filtre change
      if (this.map) {
        this.renderMarkers();
      }
    });
  }

  ngAfterViewInit(): void {
    if (!this.isBrowser || !this.mapContainer) {
      return;
    }

    this.initMap();
    this.renderMarkers();
  }

  ngOnDestroy(): void {
    this.map?.remove();
    this.map = null;
  }

  private initMap(): void {
    if (!this.mapContainer) {
      return;
    }

    this.map = L.map(this.mapContainer.nativeElement, {
      preferCanvas: true,
      zoomControl: false,
      attributionControl: false,
      dragging: false,
      scrollWheelZoom: false,
      doubleClickZoom: false,
      boxZoom: false,
      keyboard: false,
      touchZoom: false,
      maxBounds: this.tunisiaBounds,
      maxBoundsViscosity: 1
    });

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
      maxZoom: 20
    }).addTo(this.map);

    this.markersLayer.addTo(this.map);
    this.map.setView([34.2, 9.4], 6);
  }

  private renderMarkers(): void {
    if (!this.map) {
      return;
    }

    this.markersLayer.clearLayers();

    const cities = this.filteredCities();
    if (cities.length === 0) {
      this.map.fitBounds(this.tunisiaBounds, {
        animate: false,
        padding: [12, 12]
      });
      return;
    }

    const bounds = L.latLngBounds([]);

    for (const city of cities) {
      const marker = L.circleMarker([city.lat, city.lng], {
        radius: this.markerRadius(city.pharmacyActive),
        weight: 2,
        color: this.strokeColor(city.tone),
        fillColor: this.fillColor(city.tone),
        fillOpacity: 0.82
      });

      marker.bindTooltip(this.tooltipContent(city), {
        direction: 'top',
        sticky: true,
        opacity: 0.96,
        offset: [0, -4]
      });

      marker.addTo(this.markersLayer);
      bounds.extend([city.lat, city.lng]);
    }

    const paddedBounds = bounds.pad(0.18);
    const finalBounds = L.latLngBounds(
      [
        Math.max(paddedBounds.getSouth(), this.tunisiaBounds.getSouth()),
        Math.max(paddedBounds.getWest(), this.tunisiaBounds.getWest())
      ],
      [
        Math.min(paddedBounds.getNorth(), this.tunisiaBounds.getNorth()),
        Math.min(paddedBounds.getEast(), this.tunisiaBounds.getEast())
      ]
    );

    this.map.fitBounds(finalBounds, {
      animate: false,
      maxZoom: 6,
      padding: [12, 12]
    });
  }

  setFilter(tone: CoverageTone): void {
    this.activeFilter.update(current => current === tone ? 'all' : tone);
  }

  resetFilter(): void {
    this.activeFilter.set('all');
  }

  private markerRadius(activePharmacies: number): number {
    if (activePharmacies >= 10) return 16;
    if (activePharmacies >= 7) return 13;
    if (activePharmacies >= 4) return 10;
    if (activePharmacies >= 2) return 8;
    return 6;
  }

  private coverageTone(activePharmacies: number, max: number): CoverageTone {
    if (activePharmacies <= 0) return 'idle';
    const ratio = activePharmacies / max;
    if (ratio >= 0.65) return 'strong';
    if (ratio >= 0.30) return 'medium';
    return 'weak';
  }

  private fillColor(tone: CoverageTone): string {
    switch (tone) {
      case 'strong':  return '#0EA5A4'; // primary teal
      case 'medium':  return '#5BBFBE'; // teal moyen
      case 'weak':    return '#9CA3AF'; // gris doux
      case 'idle':
      default:        return '#D1D5DB';
    }
  }

  private strokeColor(tone: CoverageTone): string {
    switch (tone) {
      case 'strong':  return '#0B8C8B'; // primary-dark
      case 'medium':  return '#219ca3'; // teal-600
      case 'weak':    return '#6B7280'; // gray-500
      case 'idle':
      default:        return '#9CA3AF';
    }
  }

  private tooltipContent(city: MappedCityCoverage): string {
    return `
      <div class="bi-geo-tooltip">
        <strong>${city.city}</strong><br>
        Pharmacies actives : ${city.pharmacyActive}
      </div>
    `;
  }

  private resolveCity(city: string): CityGeoMeta | null {
    return CITY_GEO[this.normalizeCity(city)] ?? null;
  }

  private normalizeCity(city: string): string {
    return city
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  }
}
