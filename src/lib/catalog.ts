export interface CategoryDetail {
  slug: string;
  dbSlug: string;
  name: string;
  headline: string;
  shortDesc: string;
  overview: string;
  keywords: string[];
  idealFor: string[];
  beforeBookingChecklist: string[];
  ownerTips: string[];
  faqs: { q: string; a: string }[];
}

export const CATEGORIES: readonly CategoryDetail[] = [
  {
    slug: 'parking',
    dbSlug: 'parking',
    name: 'Parking Spaces',
    headline: 'Find Car & Two-Wheeler Parking Near You',
    shortDesc: 'Open driveways, stilt bays, and private parking spots near offices, stations, and markets.',
    overview:
      'Street congestion and limited commercial parking make daily commutes and short errands difficult across Indian cities. RantWala helps drivers discover nearby residential driveways, stilt parking slots, and compound spaces with clear hourly, daily, weekly, or monthly ₹ rates.',
    keywords: ['parking space for rent', 'hourly parking rental India', 'car parking near me', 'RantWala parking'],
    idealFor: [
      'Office commuters needing weekday daytime car or bike parking',
      'Shoppers and visitors avoiding street-towing zones for a few hours',
      'Residents looking for an extra overnight monthly spot nearby',
    ],
    beforeBookingChecklist: [
      'Check maximum vehicle size and entry width in listing details',
      'Verify open hours and access instructions before requesting a slot',
      'Confirm whether the spot is covered, open, or inside a gated society',
    ],
    ownerTips: [
      'Mention clearance height, entry gate timing, and whether both 2-wheelers and 4-wheelers fit.',
      'Set accurate hourly and monthly rates if commuters regularly park near your street.',
    ],
    faqs: [
      {
        q: 'Can I book a parking space for just a few hours?',
        a: 'Yes, where the space owner configures hourly pricing and your selected window meets the listing minimum duration and schedule.',
      },
      {
        q: 'When do I receive the exact parking spot address?',
        a: 'RantWala shows the approximate locality on the discovery map beforehand and shares the exact address and gate access instructions once your booking is approved and confirmed.',
      },
    ],
  },
  {
    slug: 'garages',
    dbSlug: 'garage',
    name: 'Garages',
    headline: 'Covered & Lockable Private Garages for Rent',
    shortDesc: 'Weather-protected, enclosed garage bays for cars, bikes, tools, and equipment.',
    overview:
      'When an open parking slot is not enough, a covered, lockable garage shields vehicles and gear from monsoon rain, summer heat, dust, and tampering. RantWala lets you compare nearby residential and independent garages with upfront pricing and schedule visibility.',
    keywords: ['garage for rent', 'lockable garage rental', 'covered car garage India', 'RantWala garages'],
    idealFor: [
      'Long-term or vacation vehicle storage while travelling out of town',
      'Motorcycle and EV owners wanting enclosed weather protection',
      'Technicians and hobbyists keeping tools safely stored near project sites',
    ],
    beforeBookingChecklist: [
      'Confirm shutter or door dimensions for SUV or sedan entry',
      'Review whether electricity or EV charging access is permitted by the owner',
      'Check lock and key handoff timing via in-app chat',
    ],
    ownerTips: [
      'Upload clear daytime photos showing the shutter width and interior floor condition.',
      'Specify security features such as CCTV coverage, compound gate, or independent padlock.',
    ],
    faqs: [
      {
        q: 'Are lockable garages inspected before appearing on the map?',
        a: 'Every owner and listing on RantWala goes through moderation checks before going live on the discovery map.',
      },
      {
        q: 'Can I chat with a garage owner before requesting a booking?',
        a: 'Yes. You can message the owner inside the RantWala app to clarify dimensions, access hours, or vehicle compatibility.',
      },
    ],
  },
  {
    slug: 'storage',
    dbSlug: 'storage',
    name: 'Storage & Rooms',
    headline: 'Lockable Storage Rooms, Lockers & Spare Rooms Nearby',
    shortDesc: 'Clean, accessible indoor rooms and lockers for household goods, luggage, and business stock.',
    overview:
      'Moving homes, renovating an apartment, or running an online store often creates temporary space shortages. Instead of signing multi-year leases, RantWala lets you browse nearby spare rooms, lockable chambers, and clean storage spaces by the day, week, or month.',
    keywords: ['storage space for rent', 'luggage storage room', 'household storage India', 'room for rent storage'],
    idealFor: [
      'Families storing furniture and boxed items during home renovations or relocation',
      'Small e-commerce sellers holding packed inventory close to courier hubs',
      'Students keeping trunks and books safe between academic terms',
    ],
    beforeBookingChecklist: [
      'Verify floor level, lift or stair access, and loading convenience',
      'Check damp-proofing, ventilation, and whether perishable or restricted items are barred',
      'Note permitted access hours if you need frequent stock pickups',
    ],
    ownerTips: [
      'Include usable square-foot area, floor number, and ceiling height in your listing.',
      'Clearly mention what items are allowed and whether the renter brings their own lock.',
    ],
    faqs: [
      {
        q: 'Can I rent a small storage room for a week or a month?',
        a: 'Yes, select your preferred start and end date in RantWala to view availability and calculate the exact upfront cost.',
      },
      {
        q: 'Are exact property addresses visible publicly before booking?',
        a: 'No. Approximate neighborhood zones appear during search, while exact street details unlock after confirmation.',
      },
    ],
  },
  {
    slug: 'shops',
    dbSlug: 'shop',
    name: 'Shops & Retail',
    headline: 'Commercial Shops, Kiosks & Retail Counters for Rent',
    shortDesc: 'High-visibility street counters, pop-up bays, and commercial retail rooms.',
    overview:
      'Testing a new market neighborhood, running a weekend pop-up stall, or setting up a local pickup counter should not require heavy multi-year security deposits right away. Discover shops, commercial frontages, and retail kiosks on RantWala across local markets.',
    keywords: ['shop for rent', 'commercial space for rent', 'pop up retail counter India', 'RantWala shops'],
    idealFor: [
      'Direct-to-consumer brands testing weekend pop-ups and festive stalls',
      'Service desks, repair counters, and parcel collection points',
      'Local entrepreneurs validating footfall before signing a long-term shop lease',
    ],
    beforeBookingChecklist: [
      'Review frontage width, power connection load, and shutter hours',
      'Confirm whether signage or display stands are permitted outside the shop',
      'Check water supply and washroom access for staff',
    ],
    ownerTips: [
      'Highlight nearby landmarks, market days, and pedestrian traffic in your description.',
      'Specify commercial operating hours and power/utility rules upfront.',
    ],
    faqs: [
      {
        q: 'Can I rent a retail counter for weekend or seasonal events?',
        a: 'Yes, owners can set daily, weekly, or monthly schedules so you only request the exact dates your business needs.',
      },
    ],
  },
  {
    slug: 'offices',
    dbSlug: 'office',
    name: 'Offices & Workspaces',
    headline: 'Quiet Desks, Private Cabins & Meeting Rooms Nearby',
    shortDesc: 'On-demand work desks, study rooms, and enclosed team cabins without rigid leases.',
    overview:
      'Remote professionals, founders, tutors, and visiting teams often need a reliable desk, meeting cabin, or quiet room for a few hours or days without committing to full office overhead. Compare workspaces nearby on RantWala by location, availability, and duration.',
    keywords: ['office space for rent', 'hourly cabin rental', 'workspace near me', 'meeting room rent India'],
    idealFor: [
      'Freelancers and remote workers needing a quiet cabin for client calls',
      'Small project teams hosting workshops or interviews by the day',
      'Founders seeking a flexible neighborhood office desk close to home',
    ],
    beforeBookingChecklist: [
      'Check seating capacity, backup power availability, and Wi-Fi mention in listing notes',
      'Confirm noise expectations and access timings on weekends if needed',
      'Verify air-conditioning and drinking water availability with the owner',
    ],
    ownerTips: [
      'List desk count, power backup, Wi-Fi speed (if provided), and building access rules clearly.',
      'Upload bright photos showing seating layout and workspace lighting.',
    ],
    faqs: [
      {
        q: 'Can teams book an office cabin for specific days of the week?',
        a: 'Yes, you can pick exact start and end timestamps and inspect busy dates on the listing availability calendar before sending a request.',
      },
    ],
  },
  {
    slug: 'warehouse',
    dbSlug: 'warehouse',
    name: 'Warehouses',
    headline: 'Warehouse Bays & Logistics Godown Space for Rent',
    shortDesc: 'Large-format godowns, distribution bays, and bulk storage capacity.',
    overview:
      'Seasonal stock spikes, wholesale dispatches, and regional distribution frequently exceed permanent warehouse capacity. RantWala lets businesses discover nearby godown sections and warehouse floors by area, duration, and vehicle loading access.',
    keywords: ['warehouse for rent', 'godown space India', 'commercial storage space', 'RantWala warehouse'],
    idealFor: [
      'Distributors holding seasonal inventory near city transport corridors',
      'Event and exhibition vendors storing staging gear between shows',
      'Retailers overflowing existing backroom storage during festive sales',
    ],
    beforeBookingChecklist: [
      'Verify truck/tempo approach road width and loading bay height',
      'Confirm floor load limits, fire-safety provisions, and security hours',
      'Use square-foot dimensions on the listing to estimate pallet fit',
    ],
    ownerTips: [
      'Add area measurements (sq ft / sq m), gate height, and vehicle turnaround info.',
      'Clearly mention security guards, lighting, and accessible dispatch timings.',
    ],
    faqs: [
      {
        q: 'Does RantWala show area size on warehouse listings?',
        a: 'Where entered by the owner, listings display area measurements alongside clear pricing units and availability windows.',
      },
    ],
  },
  {
    slug: 'event-spaces',
    dbSlug: 'event-space',
    name: 'Event Spaces',
    headline: 'Halls, Rooftop Terraces & Community Venues for Rent',
    shortDesc: 'Flexible venues for shoots, workshops, meetups, rehearsals, and gatherings.',
    overview:
      'Creative shoots, community meetups, training sessions, and small family gatherings need transparent venue availability without endless phone follow-ups. Browse halls, studios, and open terraces nearby on RantWala with clear hourly and daily schedules.',
    keywords: ['event space for rent', 'hall for rent by hour', 'terrace venue India', 'studio space rent'],
    idealFor: [
      'Photography, video shoots, and creator workshops needing day lighting',
      'Community meetups, yoga batches, and rehearsal groups',
      'Intimate gatherings requiring clean indoor halls or open terraces',
    ],
    beforeBookingChecklist: [
      'Check sound/curfew guidelines and guest capacity limits beforehand',
      'Review restroom facilities, power outlets, and setup/cleanup buffer hours',
      'Include your planned activity notes inside the booking request message',
    ],
    ownerTips: [
      'State clear guest limits, noise curfew hours, and decoration rules to avoid disputes.',
      'Account for setup and cleanup durations when setting minimum rental windows.',
    ],
    faqs: [
      {
        q: 'Can I tell the venue owner about my event before confirmation?',
        a: 'Yes, every booking request includes an optional note field plus direct in-app chat so owners understand your use case before approving.',
      },
    ],
  },
];

const SLUG_TO_CATEGORY = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function getCategoryBySlug(slug: string): CategoryDetail | undefined {
  return SLUG_TO_CATEGORY.get(slug);
}

/** Maps a Postgres `rental_categories.slug` to its canonical web route `/categories/...`. */
export function categoryHrefFromDbSlug(dbSlug: string): string {
  const match = CATEGORIES.find((c) => c.dbSlug === dbSlug || c.slug === dbSlug);
  return match ? `/categories/${match.slug}` : '/categories';
}
