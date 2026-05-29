import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { StockFacade } from './stock.facade';
import { PharmacyStockService } from '../../../../core/pharmacy/stock/services/pharmacy-stock.service';
import { StockAlertItem } from '../../../../core/pharmacy/stock/models/stock.model';

describe('StockFacade', () => {
  let facade: StockFacade;
  let stockService: jasmine.SpyObj<PharmacyStockService>;

  beforeEach(() => {
    stockService = jasmine.createSpyObj<PharmacyStockService>('PharmacyStockService', [
      'getAll',
      'create',
      'update',
      'delete'
    ]);
    stockService.getAll.and.returnValue(of([]));

    TestBed.configureTestingModule({
      providers: [
        StockFacade,
        { provide: PharmacyStockService, useValue: stockService }
      ]
    });

    facade = TestBed.inject(StockFacade);
  });

  it('filters medications by exact stock name', () => {
    facade.medications.set([
      createStockItem({ id: '1', name: 'Doliprane' }),
      createStockItem({ id: '2', name: 'Amoxicilline' })
    ]);

    facade.setSearchTerm('Doliprane');

    expect(facade.filteredMedications().map((item) => item.name)).toEqual(['Doliprane']);
  });

  it('matches search terms even when accents differ', () => {
    facade.medications.set([
      createStockItem({ id: '1', name: 'Parac\u00e9tamol' })
    ]);

    facade.setSearchTerm('paracetamol');

    expect(facade.filteredMedications().map((item) => item.name)).toEqual(['Parac\u00e9tamol']);
  });

  it('does not break search when stock data contains empty fields', () => {
    facade.medications.set([
      createStockItem({
        id: '1',
        name: 'Ibuprofene',
        dci: null as unknown as string,
        laboratoire: null as unknown as string,
        forme: null as unknown as string,
        dosage: null as unknown as string,
        dosageAmount: null as unknown as string,
        dosageUnit: null as unknown as string
      })
    ]);

    facade.setSearchTerm('ibuprofene');

    expect(() => facade.filteredMedications()).not.toThrow();
    expect(facade.filteredMedications().map((item) => item.name)).toEqual(['Ibuprofene']);
  });

  it('ignores a second delete request while one is already running', () => {
    stockService.delete.and.returnValue(of(void 0));
    facade.selectedMedication.set(createStockItem({ id: '7', name: 'Doliprane' }));

    facade.deleteSelected();
    facade.deleteSelected();

    expect(stockService.delete).toHaveBeenCalledTimes(1);
    expect(stockService.delete).toHaveBeenCalledWith('7');
  });
});

function createStockItem(overrides: Partial<StockAlertItem> = {}): StockAlertItem {
  return {
    id: 'default-id',
    medicamentId: '10',
    pharmacieId: '20',
    forme: 'Comprime',
    price: 5,
    name: 'Default',
    dosage: '500 mg',
    dosageAmount: '500',
    dosageUnit: 'mg',
    dci: 'Default DCI',
    laboratoire: 'Default Lab',
    quantity: 10,
    threshold: 3,
    stockLevel: 'disponible',
    updatedAt: '2026-01-01T00:00:00Z',
    ...overrides
  };
}
