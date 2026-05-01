import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  computed,
  effect,
  inject,
  input,
  output,
  signal
} from '@angular/core';
import { CheckCircle2, ChevronRight, Clock, LucideAngularModule, MapPin, Phone, X } from 'lucide-angular';
import * as L from 'leaflet';

import { Medication } from '../../../../../core/patient/models/medication.model';
import { Pharmacy } from '../../../../../core/patient/models/pharmacy.model';

interface PatientMapLocation {
  readonly latitude: number;
  readonly longitude: number;
}

@Component({
  selector: 'app-pharmacy-map',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './pharmacy-map.component.html',
  styleUrl: './pharmacy-map.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyMapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef<HTMLDivElement>;

  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();
  readonly medications = input.required<ReadonlyArray<Medication>>();
  readonly selectedMedicationIds = input<ReadonlyArray<string>>([]);
  readonly selectedPharmacyId = input<string | null>(null);
  readonly currentLocation = input<PatientMapLocation | null>(null);

  readonly selectPharmacy = output<{ pharmacyId: string; availableMedicationIds: ReadonlyArray<string> }>();

  private readonly zone = inject(NgZone);
  private readonly selectedPinState = signal<string | null>(null);
  private readonly pharmacyMarkers = new Map<string, L.Marker>();
  private map: L.Map | null = null;
  private currentLocationMarker: L.Marker | null = null;
  private hasRenderedMarkers = false;
  private lastViewportKey = '';

  readonly selectedPharmacy = computed(() => {
    const selectedPin = this.selectedPinState();
    if (!selectedPin) {
      return null;
    }

    return this.pharmacies().find((pharmacy) => pharmacy.id === selectedPin) ?? null;
  });

  readonly hasCurrentLocation = computed(() => this.isValidCoordinate(this.currentLocation()));

  constructor() {
    effect(() => {
      const externalSelectedPharmacyId = this.selectedPharmacyId();
      if (externalSelectedPharmacyId) {
        this.selectedPinState.set(externalSelectedPharmacyId);
      }
    });

    effect(() => {
      const pharmacies = this.pharmacies();
      const selectedPinId = this.selectedPinState();
      const currentLocation = this.currentLocation();
      const selectedMedicationIds = this.selectedMedicationIds();

      this.syncMapLayers(pharmacies, selectedPinId, currentLocation, selectedMedicationIds);
    });
  }

  ngAfterViewInit(): void {
    this.initializeMap();
    this.syncMapLayers(this.pharmacies(), this.selectedPinState(), this.currentLocation(), this.selectedMedicationIds());
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
      this.map = null;
    }
  }

  pinColor(pharmacy: Pharmacy): string {
    return pharmacy.openNow ? '#0EA5A4' : '#9CA3AF';
  }

  pinScale(pharmacyId: string): number {
    return this.isSelected(pharmacyId) ? 1.25 : 1;
  }

  togglePin(pharmacyId: string): void {
    this.selectedPinState.update((selectedPin) => (selectedPin === pharmacyId ? null : pharmacyId));
  }

  closeDetail(): void {
    this.selectedPinState.set(null);
  }

  reserve(pharmacy: Pharmacy): void {
    this.selectPharmacy.emit({
      pharmacyId: pharmacy.id,
      availableMedicationIds: this.getAvailableMedicationIds(pharmacy)
    });
  }

  isSelected(pharmacyId: string): boolean {
    return this.selectedPinState() === pharmacyId;
  }

  availableMedicationCount(pharmacy: Pharmacy): number {
    return this.getAvailableMedicationIds(pharmacy).length;
  }

  medicationName(medicationId: string): string {
    return this.medications().find((medication) => medication.id === medicationId)?.name ?? medicationId;
  }

  availableMedicationIds(pharmacy: Pharmacy): ReadonlyArray<string> {
    return this.getAvailableMedicationIds(pharmacy);
  }

  private initializeMap(): void {
    this.map = L.map(this.mapContainer.nativeElement, {
      center: this.resolveInitialCenter(),
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: true,
      doubleClickZoom: true,
      touchZoom: true,
      dragging: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    setTimeout(() => this.map?.invalidateSize(), 0);
  }

  private syncMapLayers(
    pharmacies: ReadonlyArray<Pharmacy>,
    selectedPinId: string | null,
    currentLocation: PatientMapLocation | null,
    selectedMedicationIds: ReadonlyArray<string>
  ): void {
    if (!this.map) {
      return;
    }

    const visiblePharmacyIds = new Set(pharmacies.map((pharmacy) => pharmacy.id));

    for (const [pharmacyId, marker] of this.pharmacyMarkers.entries()) {
      if (!visiblePharmacyIds.has(pharmacyId)) {
        marker.remove();
        this.pharmacyMarkers.delete(pharmacyId);
      }
    }

    for (const pharmacy of pharmacies) {
      const latLng: L.LatLngExpression = [pharmacy.lat, pharmacy.lng];
      const selected = pharmacy.id === selectedPinId;
      const icon = this.createPharmacyIcon(pharmacy, selected);
      const marker = this.pharmacyMarkers.get(pharmacy.id);

      if (marker) {
        marker.setLatLng(latLng);
        marker.setIcon(icon);
        marker.setZIndexOffset(selected ? 500 : 0);
        continue;
      }

      const createdMarker = L.marker(latLng, {
        icon,
        keyboard: true,
        title: pharmacy.name,
        zIndexOffset: selected ? 500 : 0
      });

      createdMarker.on('click', () => {
        this.zone.run(() => this.togglePin(pharmacy.id));
      });

      createdMarker.addTo(this.map);
      this.pharmacyMarkers.set(pharmacy.id, createdMarker);
    }

    this.syncCurrentLocationMarker(currentLocation);

    const viewportKey = this.buildViewportKey(pharmacies, currentLocation, selectedMedicationIds);
    if (viewportKey !== this.lastViewportKey) {
      this.lastViewportKey = viewportKey;
      this.fitMapToContent(pharmacies, currentLocation);
    }

    this.hasRenderedMarkers = true;
  }

  private syncCurrentLocationMarker(currentLocation: PatientMapLocation | null): void {
    if (!this.map) {
      return;
    }

    if (!this.isValidCoordinate(currentLocation)) {
      this.currentLocationMarker?.remove();
      this.currentLocationMarker = null;
      return;
    }

    const latLng: L.LatLngExpression = [currentLocation.latitude, currentLocation.longitude];

    if (this.currentLocationMarker) {
      this.currentLocationMarker.setLatLng(latLng);
      return;
    }

    this.currentLocationMarker = L.marker(latLng, {
      icon: this.createCurrentLocationIcon(),
      interactive: false,
      keyboard: false,
      zIndexOffset: 1000
    }).addTo(this.map);
  }

  private fitMapToContent(pharmacies: ReadonlyArray<Pharmacy>, currentLocation: PatientMapLocation | null): void {
    if (!this.map) {
      return;
    }

    const points = pharmacies.map((pharmacy) => L.latLng(pharmacy.lat, pharmacy.lng));

    if (this.isValidCoordinate(currentLocation)) {
      points.push(L.latLng(currentLocation.latitude, currentLocation.longitude));
    }

    if (points.length === 0) {
      return;
    }

    if (points.length === 1) {
      this.map.setView(points[0], this.hasRenderedMarkers ? this.map.getZoom() : 14, {
        animate: this.hasRenderedMarkers
      });
      return;
    }

    this.map.fitBounds(L.latLngBounds(points), {
      animate: this.hasRenderedMarkers,
      maxZoom: 15,
      padding: [48, 48]
    });
  }

  private resolveInitialCenter(): L.LatLngExpression {
    const currentLocation = this.currentLocation();
    if (this.isValidCoordinate(currentLocation)) {
      return [currentLocation.latitude, currentLocation.longitude];
    }

    const firstPharmacy = this.pharmacies()[0];
    if (firstPharmacy) {
      return [firstPharmacy.lat, firstPharmacy.lng];
    }

    return [36.8065, 10.1815];
  }

  private createPharmacyIcon(pharmacy: Pharmacy, selected: boolean): L.DivIcon {
    const color = this.pinColor(pharmacy);
    const scale = selected ? 1.25 : 1;
    const medicationCount = this.availableMedicationCount(pharmacy);
    const selectedPulse = selected
      ? `<span class="patient-map-marker__pulse" style="border-color: ${color}; background: ${color};"></span>`
      : '';

    return L.divIcon({
      className: 'patient-map-marker leaflet-div-icon',
      iconSize: [44, 50],
      iconAnchor: [22, 40],
      html: `
        <button class="patient-map-marker__button" type="button" style="--marker-color: ${color}; --marker-scale: ${scale};" aria-label="${this.escapeHtml(pharmacy.name)}">
          ${selectedPulse}
          <span class="patient-map-marker__shadow"></span>
          <svg class="patient-map-marker__pin" viewBox="-14 -28 28 34" aria-hidden="true" focusable="false">
            <path
              d="M0 0 C0 0, -10.8 -7.2, -10.8 -15.6 C-10.8 -22.8, -6 -27.6, 0 -27.6 C6 -27.6, 10.8 -22.8, 10.8 -15.6 C10.8 -7.2, 0 0, 0 0 Z"
              fill="${color}"
              stroke="white"
              stroke-width="1.8"
            />
            <line x1="-3.6" y1="-16.8" x2="3.6" y2="-16.8" stroke="white" stroke-width="2" stroke-linecap="round" />
            <line x1="0" y1="-20.4" x2="0" y2="-13.2" stroke="white" stroke-width="2" stroke-linecap="round" />
          </svg>
          <span class="patient-map-marker__count">${medicationCount}</span>
        </button>
      `
    });
  }

  private createCurrentLocationIcon(): L.DivIcon {
    return L.divIcon({
      className: 'patient-map-you leaflet-div-icon',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      html: `
        <span class="patient-map-you__pulse"></span>
        <span class="patient-map-you__halo"></span>
        <span class="patient-map-you__dot"></span>
      `
    });
  }

  private buildViewportKey(
    pharmacies: ReadonlyArray<Pharmacy>,
    currentLocation: PatientMapLocation | null,
    selectedMedicationIds: ReadonlyArray<string>
  ): string {
    const pharmacyKey = pharmacies.map((pharmacy) => `${pharmacy.id}:${pharmacy.lat}:${pharmacy.lng}`).join('|');
    const locationKey = this.isValidCoordinate(currentLocation)
      ? `${currentLocation.latitude}:${currentLocation.longitude}`
      : 'no-location';

    return `${pharmacyKey}::${locationKey}::${selectedMedicationIds.join(',')}`;
  }

  private isValidCoordinate(value: PatientMapLocation | null): value is PatientMapLocation {
    return Boolean(
      value &&
        Number.isFinite(value.latitude) &&
        Number.isFinite(value.longitude) &&
        Math.abs(value.latitude) <= 90 &&
        Math.abs(value.longitude) <= 180
    );
  }

  private escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private getAvailableMedicationIds(pharmacy: Pharmacy): ReadonlyArray<string> {
    const selectedMedicationIds = this.selectedMedicationIds();

    if (selectedMedicationIds.length === 0) {
      return pharmacy.medications
        .filter((stock) => stock.available)
        .map((stock) => stock.medicationId);
    }

    return selectedMedicationIds.filter((medicationId) =>
      pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
    );
  }

  protected readonly mapPinIcon = MapPin;
  protected readonly phoneIcon = Phone;
  protected readonly clockIcon = Clock;
  protected readonly checkIcon = CheckCircle2;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly closeIcon = X;
}
