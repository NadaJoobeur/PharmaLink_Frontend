import { StockLevel } from '../../models/stock-alerts.model';

export function getStockLevelLabel(level: StockLevel): string {
  if (level === 'rupture') {
    return 'Rupture';
  }

  if (level === 'faible') {
    return 'Faible';
  }

  return 'Disponible';
}