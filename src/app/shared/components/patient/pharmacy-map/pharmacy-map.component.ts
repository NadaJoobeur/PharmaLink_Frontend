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
// Cette carte affiche les pharmacies et les details medicaments selon le contexte courant.
export class PharmacyMapComponent implements AfterViewInit, OnDestroy {
  @ViewChild('mapContainer', { static: false }) mapContainer!: ElementRef<HTMLDivElement>;

  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();
  readonly medications = input.required<ReadonlyArray<Medication>>();
  readonly selectedMedicationIds = input<ReadonlyArray<string>>([]);
  readonly selectedMedicationLabels = input<ReadonlyArray<string>>([]);
  readonly selectedPharmacyId = input<string | null>(null);
  readonly currentLocation = input<PatientMapLocation | null>(null);
  readonly actionLabel = input('Reserver');
  readonly actionMode = input<'contextual' | 'always' | 'none'>('contextual');

  readonly selectPharmacy = output<{ pharmacyId: string; availableMedicationIds: ReadonlyArray<string> }>();
  readonly legendAction = output<'open' | 'closed' | 'you'>();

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
  readonly hasMedicationContext = computed(
    () => this.selectedMedicationLabels().length > 0 || this.selectedMedicationCards().length > 0
  );

  // Cette methode recalcule les cartes medicaments selectionnees a partir des IDs stockes.
  readonly selectedMedicationCards = computed(() =>
    this.medications().filter((medication) => this.selectedMedicationIds().includes(medication.id))
  );

  constructor() {
    effect(() => {
      const externalSelectedPharmacyId = this.selectedPharmacyId();
      if (externalSelectedPharmacyId) {
        this.selectedPinState.set(externalSelectedPharmacyId);
        this.focusPharmacyMarker(externalSelectedPharmacyId);
      }
    });

    effect(() => {
      const pharmacies = this.pharmacies();
      const selectedPinId = this.selectedPinState();
      const currentLocation = this.currentLocation();
      const selectedMedicationIds = this.selectedMedicationIds();
      const selectedMedicationLabels = this.selectedMedicationLabels();

      this.syncMapLayers(
        pharmacies,
        selectedPinId,
        currentLocation,
        selectedMedicationIds,
        selectedMedicationLabels
      );
    });
  }

  ngAfterViewInit(): void {
    this.initializeMap();
    this.syncMapLayers(
      this.pharmacies(),
      this.selectedPinState(),
      this.currentLocation(),
      this.selectedMedicationIds(),
      this.selectedMedicationLabels()
    );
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

  togglePin(pharmacyId: string): void {
    this.selectedPinState.update((selectedPin) => (selectedPin === pharmacyId ? null : pharmacyId));
    this.focusPharmacyMarker(pharmacyId);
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

  medicationName(medicationId: string): string {
    return this.medications().find((medication) => medication.id === medicationId)?.name ?? medicationId;
  }

  availableMedicationIds(pharmacy: Pharmacy): ReadonlyArray<string> {
    return this.getAvailableMedicationIds(pharmacy);
  }

  // Cette methode retourne les cartes medicaments couvertes pour la recherche manuelle.
  matchedSelectedMedications(pharmacy: Pharmacy): ReadonlyArray<Medication> {
    return this.selectedMedicationCards().filter((medication) =>
      this.equivalentIds(medication).some((medicationId) =>
        pharmacy.medications.some((stock) => stock.medicationId === medicationId && stock.available)
      )
    );
  }

  // Cette methode retourne les noms disponibles pour le flux scan.
  availableMedicationNames(pharmacy: Pharmacy): ReadonlyArray<string> {
    const names = new Set<string>();

    for (const stock of pharmacy.medications) {
      if (!stock.available) {
        continue;
      }

      const resolvedName = (stock.medicationName?.trim() || this.medicationName(stock.medicationId)).trim();

      if (resolvedName) {
        names.add(resolvedName);
      }
    }

    return [...names];
  }

  // Cette methode remonte le clic sur un statut de la legende.
  triggerLegendAction(action: 'open' | 'closed' | 'you'): void {
    if (action === 'you') {
      this.focusCurrentLocation();
    }

    this.legendAction.emit(action);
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
    selectedMedicationIds: ReadonlyArray<string>,
    selectedMedicationLabels: ReadonlyArray<string>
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

    const viewportKey = this.buildViewportKey(
      pharmacies,
      currentLocation,
      selectedMedicationIds,
      selectedMedicationLabels
    );

    if (viewportKey !== this.lastViewportKey) {
      this.lastViewportKey = viewportKey;
      this.fitMapToContent(pharmacies, currentLocation);
    }

    if (selectedPinId) {
      this.focusPharmacyMarker(selectedPinId);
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

  // Cette methode retourne le resume x/y selon le contexte courant.
  coverageSummary(pharmacy: Pharmacy): { available: number; total: number; label: string } {
    if (this.selectedMedicationLabels().length > 0) {
      const total = this.selectedMedicationLabels().length;
      const available = Math.min(this.availableMedicationNames(pharmacy).length, total);

      return {
        available,
        total,
        label: `${available}/${total}`
      };
    }

    const selectedMedications = this.selectedMedicationCards();

    if (selectedMedications.length === 0) {
      return {
        available: 0,
        total: 0,
        label: ''
      };
    }

    const available = this.matchedSelectedMedications(pharmacy).length;

    return {
      available,
      total: selectedMedications.length,
      label: `${available}/${selectedMedications.length}`
    };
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
    const countColor = pharmacy.openNow ? '#0f766e' : '#475569';
    const selectedPulse = selected
      ? `<span class="patient-map-marker__pulse" style="border-color: ${color}; background: ${color};"></span>`
      : '';
    const countMarkup = this.hasMedicationContext()
      ? `<span class="patient-map-marker__count">${this.coverageSummary(pharmacy).label}</span>`
      : '';

    return L.divIcon({
      className: 'patient-map-marker leaflet-div-icon',
      // The SVG pin tip sits higher than the bottom of the visual container,
      // so the anchor must match the actual tip rather than the outer box.
      iconSize: [44, 50],
      iconAnchor: [22, 34],
      html: `
        <button
          class="patient-map-marker__button"
          type="button"
          style="--marker-color: ${color}; --marker-scale: ${scale}; --marker-count-color: ${countColor};"
          aria-label="${this.escapeHtml(pharmacy.name)}"
        >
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
          ${countMarkup}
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
    selectedMedicationIds: ReadonlyArray<string>,
    selectedMedicationLabels: ReadonlyArray<string>
  ): string {
    const pharmacyKey = pharmacies.map((pharmacy) => `${pharmacy.id}:${pharmacy.lat}:${pharmacy.lng}`).join('|');
    const locationKey = this.isValidCoordinate(currentLocation)
      ? `${currentLocation.latitude}:${currentLocation.longitude}`
      : 'no-location';

    return `${pharmacyKey}::${locationKey}::${selectedMedicationIds.join(',')}::${selectedMedicationLabels.join(',')}`;
  }

  triggerAction(pharmacy: Pharmacy): void {
    this.selectPharmacy.emit({
      pharmacyId: pharmacy.id,
      availableMedicationIds: this.getAvailableMedicationIds(pharmacy)
    });
  }

  canTriggerAction(): boolean {
    const mode = this.actionMode();
    if (mode === 'none') {
      return false;
    }

    if (mode === 'always') {
      return true;
    }

    return this.hasMedicationContext();
  }

  private focusPharmacyMarker(pharmacyId: string): void {
    const marker = this.pharmacyMarkers.get(pharmacyId);

    if (!this.map || !marker) {
      return;
    }

    this.map.flyTo(marker.getLatLng(), Math.max(this.map.getZoom(), 15), {
      animate: true,
      duration: 0.6
    });
  }

  // Cette methode recentre la carte sur la position du patient.
  private focusCurrentLocation(): void {
    const currentLocation = this.currentLocation();

    if (!this.map || !this.isValidCoordinate(currentLocation)) {
      return;
    }

    this.map.flyTo([currentLocation.latitude, currentLocation.longitude], 15, {
      animate: true,
      duration: 0.8
    });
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
    if (this.selectedMedicationLabels().length > 0) {
      return [
        ...new Set(
          pharmacy.medications
            .filter((stock) => stock.available)
            .map((stock) => stock.medicationId)
        )
      ];
    }

    const availableIds = new Set<string>();

    for (const medication of this.selectedMedicationCards()) {
      for (const medicationId of this.equivalentIds(medication)) {
        const isAvailable = pharmacy.medications.some(
          (stock) => stock.medicationId === medicationId && stock.available
        );

        if (isAvailable) {
          availableIds.add(medicationId);
        }
      }
    }

    return [...availableIds];
  }

  // Cette methode retourne les IDs equivalents portes par une carte medicament.
  private equivalentIds(medication: Medication): ReadonlyArray<string> {
    return medication.equivalentIds?.length ? medication.equivalentIds : [medication.id];
  }

  protected readonly mapPinIcon = MapPin;
  protected readonly phoneIcon = Phone;
  protected readonly clockIcon = Clock;
  protected readonly checkIcon = CheckCircle2;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly closeIcon = X;
}
