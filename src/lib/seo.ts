import type { Metadata } from 'next';
import { CANONICAL_DOMAIN, SITE } from './site';

export function canonical(path = '/'): string {
  const clean = path === '/' ? '/' : `/${path.replace(/^\/+|\/+$/g, '')}`;
  return `${CANONICAL_DOMAIN}${clean === '/' ? '/' : clean}`;
}

export interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  type?: 'website' | 'article';
  noIndex?: boolean;
  publishedTime?: string;
  modifiedTime?: string;
  image?: string;
}

export function buildMetadata(input: PageMetaInput): Metadata {
  const url = canonical(input.path);
  const imageUrl = input.image ?? '/images/feature-graphic.png';

  return {
    title: input.title,
    description: input.description,
    keywords: input.keywords,
    alternates: { canonical: url },
    robots: input.noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            'max-snippet': -1,
            'max-image-preview': 'large',
            'max-video-preview': -1,
          },
        },
    openGraph: {
      type: input.type ?? 'website',
      url,
      siteName: SITE.fullTitleName,
      title: input.title,
      description: input.description,
      locale: 'en_IN',
      ...(input.publishedTime ? { publishedTime: input.publishedTime } : {}),
      ...(input.modifiedTime ? { modifiedTime: input.modifiedTime } : {}),
      images: [
        {
          url: imageUrl,
          width: 1024,
          height: 500,
          alt: `${input.title} — ${SITE.fullTitleName}`,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: input.title,
      description: input.description,
      images: [imageUrl],
    },
  };
}

export function organizationJsonLd() {
  return {
    '@type': 'Organization',
    '@id': `${CANONICAL_DOMAIN}/#organization`,
    name: SITE.brandName,
    alternateName: ['RentWala', 'Rent Wala', 'Rant Wala'],
    url: CANONICAL_DOMAIN,
    logo: {
      '@type': 'ImageObject',
      url: `${CANONICAL_DOMAIN}/images/app-icon.png`,
      width: 512,
      height: 512,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer support',
      email: SITE.supportEmail,
      areaServed: 'IN',
      availableLanguage: ['English', 'Hindi'],
    },
    ...(SITE.appReleaseStage === 'public' ? { sameAs: [SITE.playStoreUrl] } : {}),
  };
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': `${CANONICAL_DOMAIN}/#website`,
    name: SITE.brandName,
    alternateName: ['RentWala', 'RantWala (RentWala)', 'Rant Wala', 'Rent Wala'],
    url: CANONICAL_DOMAIN,
    publisher: { '@id': `${CANONICAL_DOMAIN}/#organization` },
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${CANONICAL_DOMAIN}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export function softwareAppJsonLd() {
  const downloadUrl = SITE.appReleaseStage === 'public' ? SITE.playStoreUrl : `${CANONICAL_DOMAIN}/download`;
  return {
    '@type': ['SoftwareApplication', 'MobileApplication'],
    '@id': `${CANONICAL_DOMAIN}/#android-app`,
    name: 'RantWala — RentWala Space Rentals',
    alternateName: ['RentWala', 'RentWala App', 'RantWala App'],
    operatingSystem: 'Android',
    applicationCategory: 'LifestyleApplication',
    url: `${CANONICAL_DOMAIN}/download`,
    downloadUrl,
    identifier: SITE.androidPackage,
    screenshot: [
      `${CANONICAL_DOMAIN}/images/screenshot-explore.png`,
      `${CANONICAL_DOMAIN}/images/screenshot-search.png`,
      `${CANONICAL_DOMAIN}/images/screenshot-details.png`,
      `${CANONICAL_DOMAIN}/images/screenshot-rents.png`,
    ],
    featureList: [
      'Interactive map discovery for nearby spaces',
      'Duration filtering by hour, day, week or month',
      'Transparent upfront ₹ pricing and booking requests',
      'Direct in-app chat and real-time notifications',
      'Owner listing and verification management',
    ],
    publisher: { '@id': `${CANONICAL_DOMAIN}/#organization` },
  };
}

export function breadcrumbJsonLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: canonical(item.path),
    })),
  };
}

export function faqJsonLd(items: { q: string; a: string }[]) {
  return {
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.a,
      },
    })),
  };
}

export function siteNavigationJsonLd() {
  const nav = [
    { name: 'Explore Rentals', url: '/search' },
    { name: 'Categories', url: '/categories' },
    { name: 'Download App', url: '/download' },
    { name: 'Features', url: '/features' },
    { name: 'For Owners', url: '/for-owners' },
    { name: 'For Renters', url: '/for-renters' },
    { name: 'How It Works', url: '/how-it-works' },
    { name: 'FAQ', url: '/faq' },
    { name: 'Contact', url: '/contact' },
  ];

  return {
    '@type': 'ItemList',
    '@id': `${CANONICAL_DOMAIN}/#sitenav`,
    name: 'RantWala Primary Navigation',
    itemListElement: nav.map((item, idx) => ({
      '@type': 'SiteNavigationElement',
      position: idx + 1,
      name: item.name,
      url: canonical(item.url),
    })),
  };
}
