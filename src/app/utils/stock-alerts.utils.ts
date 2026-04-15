import { StockLevel } from '../../core/pharmacy/stock/models/stock.model';

// Utilitaire retournant le libelle UI correspondant a un niveau de stock.
export function getStockLevelLabel(level: StockLevel): string {
  if (level === 'rupture') {
    return 'Rupture';
  }

  if (level === 'faible') {
    return 'Faible';
  }

  return 'Disponible';
}
