import { Pipe, PipeTransform } from '@angular/core';

import { PHARMACY_STATUS_LABELS } from '../../../core/admin/constants/admin-status.constants';
import { PharmacyStatus } from '../../../core/admin/models/pharmacy.model';

// Ce fichier transforme un statut pharmacie en libellé lisible.
// Il garde les templates simples quand aucun texte spécial n'est nécessaire.
@Pipe({
  name: 'pharmacyStatusLabel',
  standalone: true,
  pure: true
})
export class PharmacyStatusLabelPipe implements PipeTransform {
  // Cette méthode retourne le libellé français d'un statut pharmacie.
  // Elle est utilisée dans les écrans qui affichent directement le statut brut.
  transform(value: PharmacyStatus): string {
    return PHARMACY_STATUS_LABELS[value] ?? value;
  }
}