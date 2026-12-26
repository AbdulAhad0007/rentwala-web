export type AppReleaseStage = 'closed_testing' | 'public';

export const CANONICAL_DOMAIN = 'https://rantwala.in';

export const SITE = {
  brandName: 'RantWala',
  alternateName: 'RentWala',
  fullTitleName: 'RantWala (RentWala)',
  domain: 'rantwala.in',
  canonicalUrl: CANONICAL_DOMAIN,
  androidPackage: 'com.devfordevs.rentwala',
  /** Flip via NEXT_PUBLIC_APP_RELEASE_STAGE=public in .env.local once live on Google Play. */
  appReleaseStage: (process.env.NEXT_PUBLIC_APP_RELEASE_STAGE === 'public' ? 'public' : 'closed_testing') as AppReleaseStage,
  playStoreUrl: 'https://play.google.com/store/apps/details?id=com.devfordevs.rentwala',
  closedTestingUrl: 'https://play.google.com/apps/testing/com.devfordevs.rentwala',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'support@rantwala.in',
  primaryColor: '#7C3AED',
} as const;

export function getAppDownloadCta() {
  if (SITE.appReleaseStage === 'public') {
    return {
      href: SITE.playStoreUrl,
      label: 'Download on Google Play',
      badge: 'Available on Google Play',
      isPublic: true,
    };
  }
  return {
    href: SITE.closedTestingUrl,
    label: 'Join Android Closed Testing',
    badge: 'Android · Google Play Closed Testing',
    isPublic: false,
  };
}
