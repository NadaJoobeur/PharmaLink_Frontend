import { Injectable, NgZone, inject } from '@angular/core';

import { AuthStorageService } from './auth-storage.service';

export interface AuthenticatedSseEvent<T> {
  readonly event: string;
  readonly data: T;
}

export interface AuthenticatedSseHandlers<T> {
  readonly onMessage: (event: AuthenticatedSseEvent<T>) => void;
  readonly onOpen?: () => void;
  readonly onError?: (error: unknown) => void;
}

export interface AuthenticatedSseSubscription {
  readonly close: () => void;
}

@Injectable({ providedIn: 'root' })
export class AuthenticatedSseClientService {
  private readonly authStorage = inject(AuthStorageService);
  private readonly zone = inject(NgZone);

  // Ouvre un flux SSE avec reconnexion automatique.
  connect<T>(
    url: string,
    handlers: AuthenticatedSseHandlers<T>,
    retryDelayMs = 3000
  ): AuthenticatedSseSubscription {
    const abortController = new AbortController();
    let closed = false;

    const run = async (): Promise<void> => {
      while (!closed) {
        try {
          const token = this.authStorage.getToken();

          if (!token) {
            throw new Error('Jeton JWT introuvable pour ouvrir le flux SSE.');
          }

          const response = await fetch(url, {
            method: 'GET',
            headers: {
              Accept: 'text/event-stream',
              Authorization: `Bearer ${token}`,
              Cache: 'no-store'
            },
            signal: abortController.signal,
            credentials: 'include'
          });

          if (!response.ok || !response.body) {
            throw new Error(`Flux SSE inaccessible (${response.status}).`);
          }

          this.zone.run(() => {
            handlers.onOpen?.();
          });

          await this.readStream(response.body, handlers.onMessage, abortController.signal);
        } catch (error) {
          if (closed || abortController.signal.aborted) {
            return;
          }

          this.zone.run(() => {
            handlers.onError?.(error);
          });

          try {
            await this.wait(retryDelayMs, abortController.signal);
          } catch {
            return;
          }
        }
      }
    };

    this.zone.runOutsideAngular(() => {
      void run();
    });

    return {
      close: () => {
        closed = true;
        abortController.abort();
      }
    };
  }

  // Lit les evenements SSE depuis le flux HTTP.
  private async readStream<T>(
    body: ReadableStream<Uint8Array>,
    onMessage: (event: AuthenticatedSseEvent<T>) => void,
    signal: AbortSignal
  ): Promise<void> {
    const reader = body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (!signal.aborted) {
      const { done, value } = await reader.read();

      if (done) {
        return;
      }

      buffer += decoder.decode(value, { stream: true }).replace(/\r/g, '');

      let separatorIndex = buffer.indexOf('\n\n');

      while (separatorIndex >= 0) {
        const rawEvent = buffer.slice(0, separatorIndex).trim();
        buffer = buffer.slice(separatorIndex + 2);

        if (rawEvent.length > 0) {
          const parsedEvent = this.parseEventChunk<T>(rawEvent);

          if (parsedEvent) {
            this.zone.run(() => {
              onMessage(parsedEvent);
            });
          }
        }

        separatorIndex = buffer.indexOf('\n\n');
      }
    }
  }

  // Parse un bloc SSE brut en evenement typed.
  private parseEventChunk<T>(chunk: string): AuthenticatedSseEvent<T> | null {
    const lines = chunk.split('\n');
    let eventName = 'message';
    const dataLines: string[] = [];

    for (const line of lines) {
      if (!line || line.startsWith(':')) {
        continue;
      }

      if (line.startsWith('event:')) {
        eventName = line.slice(6).trim() || 'message';
        continue;
      }

      if (line.startsWith('data:')) {
        dataLines.push(line.slice(5).trim());
      }
    }

    if (dataLines.length === 0) {
      return null;
    }

    const rawData = dataLines.join('\n');

    try {
      return {
        event: eventName,
        data: JSON.parse(rawData) as T
      };
    } catch {
      return {
        event: eventName,
        data: rawData as T
      };
    }
  }

  // Attend avant une tentative de reconnexion.
  private wait(delayMs: number, signal: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      const timeoutId = window.setTimeout(() => {
        cleanup();
        resolve();
      }, delayMs);

      const onAbort = () => {
        cleanup();
        reject(new DOMException('Aborted', 'AbortError'));
      };

      const cleanup = () => {
        window.clearTimeout(timeoutId);
        signal.removeEventListener('abort', onAbort);
      };

      signal.addEventListener('abort', onAbort, { once: true });
    });
  }
}
