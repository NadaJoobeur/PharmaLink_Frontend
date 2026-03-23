import { Injectable } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Assistant } from '../models/assistant.model';
import { AssistantFormValue } from '../models/assistant-form.model';

const MOCK_ASSISTANTS: Assistant[] = [
  {
    id:          'ast-001',
    nom:         'Ben Salem',
    prenom:      'Rania',
    email:       'rania.bensalem@pharma.com',
    phone:       '+216 22 111 333',
    pharmacyId:  'ph-1',
    permissions: ['reservations', 'notifications'],
    isActive:    true,
    createdAt:   '2026-01-15T09:00:00.000Z',
  },
  {
    id:          'ast-002',
    nom:         'Gharbi',
    prenom:      'Mehdi',
    email:       'mehdi.gharbi@pharma.com',
    phone:       '+216 55 222 444',
    pharmacyId:  'ph-1',
    permissions: ['reservations', 'stock', 'notifications'],
    isActive:    true,
    createdAt:   '2026-02-03T10:30:00.000Z',
  },
  {
    id:          'ast-003',
    nom:         'Maaloul',
    prenom:      'Sonia',
    email:       'sonia.maaloul@pharma.com',
    phone:       '+216 98 333 555',
    pharmacyId:  'ph-1',
    permissions: ['stock'],
    isActive:    false,
    createdAt:   '2026-02-20T08:00:00.000Z',
  },
];

@Injectable({ providedIn: 'root' })
export class AssistantService {

  // TODO: swap inject(HttpClient) lors de l'intégration back
  private readonly items: Assistant[] = structuredClone(MOCK_ASSISTANTS);

  getAll(): Observable<Assistant[]> {
    return of(structuredClone(this.items)).pipe(delay(300));
    // BACKEND: return this.http.get<Assistant[]>('/api/assistants');
  }

  create(payload: AssistantFormValue): Observable<Assistant> {
    const newItem: Assistant = {
      ...payload,
      id:         `ast-${Date.now()}`,
      pharmacyId: 'ph-1',
      isActive:   true,
      createdAt:  new Date().toISOString(),
    };
    this.items.push(newItem);
    return of(structuredClone(newItem)).pipe(delay(400));
    // BACKEND: return this.http.post<Assistant>('/api/assistants', payload);
    // NOTE back: le back envoie l'email de création automatiquement
  }

  update(id: string, payload: AssistantFormValue): Observable<Assistant> {
    const index = this.items.findIndex(a => a.id === id);
    if (index === -1) return throwError(() => new Error(`Assistant introuvable : ${id}`));
    const updated: Assistant = { ...this.items[index], ...payload };
    this.items[index] = updated;
    return of(structuredClone(updated)).pipe(delay(400));
    // BACKEND: return this.http.patch<Assistant>(`/api/assistants/${id}`, payload);
  }

  toggleActive(id: string): Observable<Assistant> {
    const index = this.items.findIndex(a => a.id === id);
    if (index === -1) return throwError(() => new Error(`Assistant introuvable : ${id}`));
    this.items[index] = { ...this.items[index], isActive: !this.items[index].isActive };
    return of(structuredClone(this.items[index])).pipe(delay(200));
    // BACKEND: return this.http.patch<Assistant>(`/api/assistants/${id}/toggle`, {});
  }

  delete(id: string): Observable<void> {
    const index = this.items.findIndex(a => a.id === id);
    if (index === -1) return throwError(() => new Error(`Assistant introuvable : ${id}`));
    this.items.splice(index, 1);
    return of(void 0).pipe(delay(300));
    // BACKEND: return this.http.delete<void>(`/api/assistants/${id}`);
  }
}