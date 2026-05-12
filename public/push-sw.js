// Handles browser push events and notification click navigation.

self.addEventListener('push', (event) => {
  event.waitUntil(handlePushEvent(event));
});

// Opens or focuses the application and navigates to the target URL.
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(handleNotificationClick(event));
});

async function handlePushEvent(event) {
  const payload = await readPushPayload(event);
  const title = payload.title || 'Nouvelle notification';
  const body = payload.body || 'Vous avez une nouvelle notification.';
  const targetUrl = resolveTargetUrl(payload);

  await self.registration.showNotification(title, {
    body,
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: buildNotificationTag(payload),
    data: {
      targetUrl,
      notificationId: payload.notificationId ?? null,
      type: payload.type ?? null,
      role: payload.role ?? null,
      createdAt: payload.createdAt ?? null
    }
  });
}

// Reads and normalizes the push payload from the browser event.
async function readPushPayload(event) {
  if (!event.data) {
    return {};
  }

  try {
    return event.data.json();
  } catch {
    try {
      return {
        body: event.data.text()
      };
    } catch {
      return {};
    }
  }
}

// Builds a stable notification tag when an identifier exists.
function buildNotificationTag(payload) {
  if (payload.notificationId != null) {
    return `push-notification-${payload.notificationId}`;
  }

  return 'push-notification';
}

// Resolves the click target from payload data or business fallbacks.
function resolveTargetUrl(payload) {
  const explicitTarget = typeof payload.targetUrl === 'string' ? payload.targetUrl.trim() : '';

  if (explicitTarget.length > 0) {
    return normalizeTargetUrl(explicitTarget);
  }

  return normalizeTargetUrl(buildFallbackTargetUrl(payload));
}

// Builds a safe fallback route when targetUrl is missing.
function buildFallbackTargetUrl(payload) {
  const role = String(payload.role || '').trim().toUpperCase();
  const type = String(payload.type || '').trim().toUpperCase();
  const referenceId = payload.referenceId ?? payload.reservationId ?? null;

  if (role === 'PATIENT') {
    if (type === 'RESERVATION' && referenceId != null) {
      return `/patient/reservation/${referenceId}`;
    }

    // ALERT = reclamation status update from admin — navigate to notifications page.
    if (type === 'ALERT') {
      return '/patient/notifications';
    }

    return '/patient/notifications';
  }

  if (role === 'PHARMACIEN' || role === 'ASSISTANT') {
    if (
      (type === 'RESERVATION_EN_ATTENTE'
        || type === 'RESERVATION_CONFIRMEE'
        || type === 'RESERVATION_EXPIREE'
        || type === 'RESERVATION_ANNULEE')
      && referenceId != null
    ) {
      return `/pharmacy/reservations/${referenceId}`;
    }

    if (type === 'STOCK_FAIBLE' || type === 'STOCK_RUPTURE') {
      return '/pharmacy/stock';
    }

    // RECLAMATION — pharmacy staff navigates to notifications page.
    if (type === 'RECLAMATION') {
      return '/pharmacy/notifications';
    }

    return '/pharmacy/notifications';
  }

  return '/';
}

// Resolves the target URL against the current application origin.
function normalizeTargetUrl(targetUrl) {
  try {
    return new URL(targetUrl, self.location.origin).href;
  } catch {
    return self.location.origin + '/';
  }
}

// Handles the click by focusing an existing tab or opening a new one.
async function handleNotificationClick(event) {
  const targetUrl = resolveTargetUrl(event.notification.data || {});
  const clientList = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  });

  const exactClient = clientList.find((client) => client.url === targetUrl);

  if (exactClient) {
    await exactClient.focus();
    return;
  }

  const appClient = clientList.find((client) => {
    try {
      return new URL(client.url).origin === self.location.origin;
    } catch {
      return false;
    }
  });

  if (appClient) {
    await appClient.focus();

    if (typeof appClient.navigate === 'function') {
      await appClient.navigate(targetUrl);
    }

    return;
  }

  await self.clients.openWindow(targetUrl);
}
