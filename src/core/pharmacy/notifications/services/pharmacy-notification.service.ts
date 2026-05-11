import { Injectable, computed, inject, signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { Observable, Subject, catchError, map, of, tap, throwError } from 'rxjs';

import { environment } from '../../../../environments/environment';
import {
  AuthenticatedSseClientService,
  AuthenticatedSseEvent,
  AuthenticatedSseSubscription
} from '../../../auth/services/authenticated-sse-client.service';
import { AuthStorageService } from '../../../auth/services/auth-storage.service';
import { AppVisibilityService } from '../../../utils/services/app-visibility.service';
import {
  PharmacyReclamationStreamPayload
} from '../../../reclamation/models/pharmacy-reclamation-stream.model';
import {
  Notification,
  PharmacyNotificationApiResponse,
  PharmacyNotificationStreamPayload,
  versNotification
} from '../models/pharmacy-notification.model';
import { PharmacyNotificationRepository } from '../repositories/pharmacy-notification.repository';

type PharmacySsePayload =
  | PharmacyNotificationStreamPayload
  | PharmacyReclamationStreamPayload;

@Injectable({ providedIn: 'root' })
export class PharmacyNotificationService {
  private readonly repository = inject(PharmacyNotificationRepository);
  private readonly authStorage = inject(AuthStorageService);
  private readonly sseClient = inject(AuthenticatedSseClientService);
  private readonly appVisibility = inject(AppVisibilityService);

  private readonly notificationsState = signal<readonly Notification[]>([]);
  private readonly loadingState = signal(false);
  private readonly errorState = signal<string | null>(null);
  private readonly initializedState = signal(false);

  private readonly notifications$ = toObservable(this.notificationsState);
  private readonly notificationsStreamUrl = `${environment.apiBaseUrl}/api/notifications/stream`;
  private readonly reclamationEventsSubject =
    new Subject<AuthenticatedSseEvent<PharmacyReclamationStreamPayload>>();
  private readonly reservationEventsSubject =
    new Subject<AuthenticatedSseEvent<PharmacyNotificationApiResponse>>();

  private notificationStreamSubscription: AuthenticatedSseSubscription | null = null;

  readonly notifications = this.notificationsState.asReadonly();
  readonly loading = this.loadingState.asReadonly();
  readonly error = this.errorState.asReadonly();
  readonly initialized = this.initializedState.asReadonly();
  readonly isAppVisible = computed(() => this.appVisibility.isAppVisible());
  readonly isAppHidden = computed(() => this.appVisibility.isAppHidden());
  private readonly streamOpenedSubject = new Subject<void>();

  readonly unreadCount = computed(() =>
    this.notificationsState().filter((notification) => !notification.isRead).length
  );

  initialize(forceReload = false): void {
    if (this.loadingState()) {
      return;
    }

    if (this.initializedState() && !forceReload) {
      this.refreshNotificationsFromApi();
      this.connectNotificationStream();
      return;
    }

    this.loadingState.set(true);
    this.errorState.set(null);

    this.repository.getAll().pipe(
      map((list) => list.map(versNotification))
    ).subscribe({
      next: (notifications) => {
        this.notificationsState.set(this.sortNotifications(notifications));
        this.initializedState.set(true);
        this.loadingState.set(false);
        this.errorState.set(null);
        this.connectNotificationStream();
      },
      error: () => {
        this.loadingState.set(false);
        this.initializedState.set(false);
        this.errorState.set('Impossible de charger les notifications.');
      }
    });
  }

  getAll(): Observable<Notification[]> {
    this.initialize();
    return this.notifications$ as Observable<Notification[]>;
  }

  getReclamationEvents(): Observable<AuthenticatedSseEvent<PharmacyReclamationStreamPayload>> {
    this.initialize();
    return this.reclamationEventsSubject.asObservable();
  }

  getReservationEvents(): Observable<AuthenticatedSseEvent<PharmacyNotificationApiResponse>> {
    this.initialize();
    return this.reservationEventsSubject.asObservable();
  }

  markAsRead(id: string): Observable<Notification> {
    const previous = this.notificationsState();

    this.notificationsState.update((notifications) =>
      notifications.map((notification) =>
        notification.id === id ? { ...notification, isRead: true } : notification
      )
    );

    return this.repository.markAsRead(id).pipe(
      map(versNotification),
      tap((updated) => {
        this.upsertNotification(updated);
        this.errorState.set(null);
      }),
      catchError((error) => {
        this.notificationsState.set(previous);
        return throwError(() => error);
      })
    );
  }

  getStreamOpenedEvents(): Observable<void> {
    this.initialize();
    return this.streamOpenedSubject.asObservable();
  }

  markAsUnread(id: string): Observable<Notification> {
    const previous = this.notificationsState();

    this.notificationsState.update((notifications) =>
      notifications.map((notification) =>
        notification.id === id ? { ...notification, isRead: false } : notification
      )
    );

    return this.repository.markAsUnread(id).pipe(
      map(versNotification),
      tap((updated) => {
        this.upsertNotification(updated);
        this.errorState.set(null);
      }),
      catchError((error) => {
        this.notificationsState.set(previous);
        return throwError(() => error);
      })
    );
  }

  markAllRead(): Observable<void> {
    const previous = this.notificationsState();

    this.notificationsState.update((notifications) =>
      notifications.map((notification) => ({ ...notification, isRead: true }))
    );

    return this.repository.markAllRead().pipe(
      tap(() => this.errorState.set(null)),
      catchError((error) => {
        this.notificationsState.set(previous);
        return throwError(() => error);
      })
    );
  }

  delete(id: string): Observable<void> {
    const previous = this.notificationsState();

    this.notificationsState.update((notifications) =>
      notifications.filter((notification) => notification.id !== id)
    );

    return this.repository.delete(id).pipe(
      tap(() => this.errorState.set(null)),
      catchError((error) => {
        this.notificationsState.set(previous);
        return throwError(() => error);
      })
    );
  }

  disconnect(): void {
    this.notificationStreamSubscription?.close();
    this.notificationStreamSubscription = null;
  }

  private connectNotificationStream(): void {
    if (this.notificationStreamSubscription || !this.authStorage.getToken()) {
      return;
    }

    this.notificationStreamSubscription = this.sseClient.connect<PharmacySsePayload>(
      this.notificationsStreamUrl,
      {
        onOpen: () => {
          this.refreshNotificationsFromApi();
          this.streamOpenedSubject.next();
        },

        onMessage: (event) => this.handleNotificationStreamEvent(event),
        onError: () => {
          // La reconnexion est geree par le client SSE.
        }
      }
    );
  }

  private handleNotificationStreamEvent(
    event: AuthenticatedSseEvent<PharmacySsePayload>
  ): void {
    if (event.event === 'heartbeat' || event.event === 'connected') {
      return;
    }

    if (event.event.startsWith('reclamation-')) {
      const payload = event.data as PharmacyReclamationStreamPayload;

      if (!payload?.reclamation) {
        return;
      }

      this.refreshNotificationsFromApi();

      this.reclamationEventsSubject.next({
        event: event.event,
        data: payload
      });

      return;
    }

    const payload = event.data as PharmacyNotificationStreamPayload;

    if (!payload?.notification) {
      return;
    }

    const notification = versNotification(payload.notification);

    this.upsertNotification(notification);
    this.errorState.set(null);

    if (notification.type === 'reservation' && notification.referenceId != null) {
      this.reservationEventsSubject.next({
        event: event.event,
        data: payload.notification
      });
    }
  }

  private refreshNotificationsFromApi(): void {
    this.repository.getAll().pipe(
      map((list) => list.map(versNotification)),
      catchError(() => of<Notification[] | null>(null))
    ).subscribe((notifications) => {
      if (!notifications) {
        return;
      }

      this.notificationsState.set(this.sortNotifications(notifications));
      this.initializedState.set(true);
      this.errorState.set(null);
    });
  }

  private upsertNotification(notification: Notification): void {
    this.notificationsState.update((notifications) =>
      this.sortNotifications([
        notification,
        ...notifications.filter((item) => item.id !== notification.id)
      ])
    );
  }

  private sortNotifications(notifications: readonly Notification[]): Notification[] {
    return [...notifications].sort(
      (left, right) =>
        new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime()
    );
  }
}
