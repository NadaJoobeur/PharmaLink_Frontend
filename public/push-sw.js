// Handles browser push events and notification click navigation.

self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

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
      referenceId: extractNotificationReferenceId(payload),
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
  const businessTarget = buildBusinessTargetUrl(payload);

  if (businessTarget) {
    return normalizeTargetUrl(businessTarget);
  }

  const explicitTarget = typeof payload.targetUrl === 'string' ? payload.targetUrl.trim() : '';

  if (explicitTarget.length > 0) {
    return normalizeTargetUrl(explicitTarget);
  }

  return normalizeTargetUrl(buildFallbackTargetUrl(payload));
}

function buildBusinessTargetUrl(payload) {
  const role = String(payload.role || '').trim().toUpperCase();
  const type = String(payload.type || '').trim().toUpperCase();
  const referenceId = extractNotificationReferenceId(payload);

  if (role === 'PATIENT') {
    if (type === 'RESERVATION' && referenceId != null) {
      return `/patient/reservation/${referenceId}`;
    }

    if (type === 'ALERT' && referenceId != null) {
      return `/patient/submit-claim?history=open&highlight=${referenceId}`;
    }

    return null;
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

    if (type === 'APPROVISIONNEMENT_EN_ATTENTE' && referenceId != null) {
      return `/pharmacy/approvisionnements?approvisionnementId=${encodeURIComponent(String(referenceId))}`;
    }

    if (type === 'STOCK_FAIBLE' || type === 'STOCK_RUPTURE') {
      return '/pharmacy/stock';
    }

    if (type === 'RECLAMATION' && referenceId != null) {
      return `/pharmacy/reclamations?history=open&highlight=${referenceId}`;
    }
  }

  return null;
}

// Builds a safe fallback route when targetUrl is missing.
function buildFallbackTargetUrl(payload) {
  const role = String(payload.role || '').trim().toUpperCase();
  const type = String(payload.type || '').trim().toUpperCase();
  const referenceId = extractNotificationReferenceId(payload);

  if (role === 'PATIENT') {
    if (type === 'RESERVATION' && referenceId != null) {
      return `/patient/reservation/${referenceId}`;
    }

    // ALERT = reclamation status update from admin — open the highlighted claim when possible.
    if (type === 'ALERT' && referenceId != null) {
      return `/patient/submit-claim?history=open&highlight=${referenceId}`;
    }

    if (payload.notificationId != null) {
      return `/patient/notifications?notificationId=${payload.notificationId}`;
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

    // RECLAMATION — open the highlighted claim when possible.
    if (type === 'RECLAMATION' && referenceId != null) {
      return `/pharmacy/reclamations?history=open&highlight=${referenceId}`;
    }

    if (payload.notificationId != null) {
      return `/pharmacy/notifications?notificationId=${payload.notificationId}`;
    }

    return '/pharmacy/notifications';
  }

  return '/';
}

function extractNotificationReferenceId(payload) {
  return payload.referenceId ?? payload.reservationId ?? payload.approvisionnementId ?? null;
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
  const payload = event.notification.data || {};
  const targetUrl = resolveTargetUrl(payload);
  const clientList = await self.clients.matchAll({
    type: 'window',
    includeUncontrolled: true
  });

  const exactClient = clientList.find((client) => client.url === targetUrl);

  if (exactClient) {
    await exactClient.focus();
    exactClient.postMessage(buildNotificationOpenMessage(payload, targetUrl));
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

    appClient.postMessage(buildNotificationOpenMessage(payload, targetUrl));

    return;
  }

  const newClient = await self.clients.openWindow(targetUrl);

  if (newClient) {
    newClient.postMessage(buildNotificationOpenMessage(payload, targetUrl));
  }
}

// Construit le message applicatif pour ouvrir la notification exacte dans l UI.
function buildNotificationOpenMessage(payload, targetUrl) {
  return {
    type: 'open-push-notification',
    targetUrl,
    notificationId: payload.notificationId ?? null,
    role: payload.role ?? null,
    notificationType: payload.type ?? null,
    referenceId: extractNotificationReferenceId(payload)
  };
}
