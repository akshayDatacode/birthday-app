import type { Href, useRouter } from 'expo-router';

type Router = ReturnType<typeof useRouter>;

/** Go back if there is history (normal case), otherwise land on a sensible screen (deep links, reloads). */
export function goBack(router: Router, fallback: Href = '/') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
