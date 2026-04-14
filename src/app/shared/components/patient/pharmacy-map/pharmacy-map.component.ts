import { ChangeDetectionStrategy, Component, computed, effect, input, output, signal } from '@angular/core';
import { CheckCircle2, ChevronRight, Clock, LucideAngularModule, MapPin, Phone, X } from 'lucide-angular';

import { Medication } from '../../../../../core/patient/models/medication.model';
import { Pharmacy } from '../../../../../core/patient/models/pharmacy.model';

@Component({
  selector: 'app-pharmacy-map',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './pharmacy-map.component.html',
  styleUrl: './pharmacy-map.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class PharmacyMapComponent {
  readonly pharmacies = input.required<ReadonlyArray<Pharmacy>>();
  readonly medications = input.required<ReadonlyArray<Medication>>();
  readonly selectedMedicationIds = input<ReadonlyArray<string>>([]);
  readonly selectedPharmacyId = input<string | null>(null);

  readonly selectPharmacy = output<{ pharmacyId: string; availableMedicationIds: ReadonlyArray<string> }>();

  readonly mapWidth = 400;
  readonly mapHeight = 280;

  private readonly selectedPinState = signal<string | null>(null);

  readonly selectedPharmacy = computed(() => {
    const selectedPin = this.selectedPinState();
    if (!selectedPin) {
      return null;
    }

    return this.pharmacies().find((pharmacy) => pharmacy.id === selectedPin) ?? null;
  });

  readonly bounds = computed(() => {
    const pharmacies = this.pharmacies();
    if (pharmacies.length === 0) {
      return { minLat: 48.84, maxLat: 48.88, minLng: 2.3, maxLng: 2.37 };
    }

    const latitudes = pharmacies.map((pharmacy) => pharmacy.lat);
    const longitudes = pharmacies.map((pharmacy) => pharmacy.lng);

    const latSpread = Math.max(...latitudes) - Math.min(...latitudes);
    const lngSpread = Math.max(...longitudes) - Math.min(...longitudes);
    const latPad = Math.max(0.025, latSpread * 0.45);
    const lngPad = Math.max(0.025, lngSpread * 0.45);

    return {
      minLat: Math.min(...latitudes) - latPad,
      maxLat: Math.max(...latitudes) + latPad,
      minLng: Math.min(...longitudes) - lngPad,
      maxLng: Math.max(...longitudes) + lngPad
    };
  });

  readonly streetLines = computed(() => {
    const lines: Array<{ x1: number; y1: number; x2: number; y2: number; opacity: number }> = [];

    for (let i = 1; i <= 5; i += 1) {
      const y = (this.mapHeight / 6) * i;
      lines.push({ x1: 0, y1: y, x2: this.mapWidth, y2: y, opacity: 0.12 + (i % 2) * 0.06 });
    }

    for (let i = 1; i <= 6; i += 1) {
      const x = (this.mapWidth / 7) * i;
      lines.push({ x1: x, y1: 0, x2: x, y2: this.mapHeight, opacity: 0.12 + (i % 2) * 0.06 });
    }

    lines.push({ x1: 0, y1: this.mapHeight * 0.2, x2: this.mapWidth, y2: this.mapHeight * 0.8, opacity: 0.15 });
    lines.push({ x1: this.mapWidth * 0.15, y1: 0, x2: this.mapWidth * 0.85, y2: this.mapHeight, opacity: 0.1 });

    return lines;
  });

  readonly buildingBlocks = computed(() => {
    const blocks: Array<{ x: number; y: number; w: number; h: number; rx: number; opacity: number }> = [];

    for (let row = 0; row < 5; row += 1) {
      for (let col = 0; col < 6; col += 1) {
        if ((row + col) % 2 === 0) {
          const x = (this.mapWidth / 7) * (col + 0.6) + (row % 2) * 8;
          const y = (this.mapHeight / 6) * (row + 0.5) + (col % 2) * 6;

          blocks.push({
            x,
            y,
            w: 22 + (col % 3) * 8,
            h: 16 + (row % 3) * 6,
            rx: 2,
            opacity: 0.06 + ((row + col) % 3) * 0.02
          });
        }
      }
    }

    return blocks;
  });

  constructor() {
    effect(() => {
      const externalSelectedPharmacyId = this.selectedPharmacyId();
      if (externalSelectedPharmacyId) {
        this.selectedPinState.set(externalSelectedPharmacyId);
      }
    });
  }

  pinTransform(pharmacy: Pharmacy): string {
    const position = this.toPixel(pharmacy.lat, pharmacy.lng);
    return `translate(${position.x}, ${position.y})`;
  }

  pinColor(pharmacy: Pharmacy): string {
    return pharmacy.openNow ? '#0EA5A4' : '#9CA3AF';
  }

  pinScale(pharmacyId: string): number {
    return this.isSelected(pharmacyId) ? 1.25 : 1;
  }

  waterPath(): string {
    return `M 0 ${this.mapHeight * 0.55} Q ${this.mapWidth * 0.25} ${this.mapHeight * 0.48}, ${this.mapWidth * 0.5} ${this.mapHeight * 0.52} T ${this.mapWidth} ${this.mapHeight * 0.48}`;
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

  private toPixel(lat: number, lng: number): { x: number; y: number } {
    const bounds = this.bounds();
    const x = ((lng - bounds.minLng) / (bounds.maxLng - bounds.minLng)) * this.mapWidth;
    const y = ((bounds.maxLat - lat) / (bounds.maxLat - bounds.minLat)) * this.mapHeight;

    return { x, y };
  }

  protected readonly mapPinIcon = MapPin;
  protected readonly phoneIcon = Phone;
  protected readonly clockIcon = Clock;
  protected readonly checkIcon = CheckCircle2;
  protected readonly chevronRightIcon = ChevronRight;
  protected readonly closeIcon = X;
}