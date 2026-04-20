import { inject } from '@angular/core';
import {
  CanActivateChildFn,
  CanActivateFn,
  Router,
  UrlTree,
} from '@angular/router';

import { OnboardingAccessService } from '../services/onboarding-access.service';

// Applique la redirection obligatoire vers la route d onboarding.
function resolveOnboardingAccess(url: string): boolean | UrlTree {
  const router = inject(Router);
  const onboardingAccess = inject(OnboardingAccessService);

  const redirectUrl = onboardingAccess.resolveRedirectUrl(url);

  if (!redirectUrl) {
    return true;
  }

  return router.parseUrl(redirectUrl);
}

// Verrouille les enfants d un espace role tant que l onboarding n est pas termine.
export const onboardingEnforcementGuard: CanActivateChildFn = (
  _childRoute,
  state
) => resolveOnboardingAccess(state.url);

// Verrouille aussi une page simple si besoin dans les tickets suivants.
export const onboardingPageGuard: CanActivateFn = (_route, state) =>
  resolveOnboardingAccess(state.url);
