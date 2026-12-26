export interface FaqItem {
  category: 'General' | 'Finding & Booking' | 'Listing Spaces' | 'App & Technical';
  q: string;
  a: string;
}

export const FAQS: readonly FaqItem[] = [
  {
    category: 'General',
    q: 'What is RantWala (RentWala)?',
    a: 'RantWala (also searched as RentWala) is an Indian map-based rental marketplace that connects people needing short- or medium-term spaces with property owners who have available parking spots, lockable garages, storage rooms, shops, offices, warehouses, and event venues.',
  },
  {
    category: 'General',
    q: 'Why do I see both RantWala and RentWala?',
    a: 'Our official app and domain brand is RantWala (rantwala.in, Android package com.devfordevs.rentwala), and many users also search for it as RentWala or Rent Wala. Both spellings refer to the same platform and Android application.',
  },
  {
    category: 'General',
    q: 'How does RantWala work?',
    a: 'Renters search spaces on a live interactive map using location and duration filters, review pricing and availability upfront, and send a booking request. Property owners review requests, approve bookings they accept, and coordinate access once confirmed.',
  },
  {
    category: 'General',
    q: 'Is RantWala free to browse and join?',
    a: 'Creating an account and browsing available rental listings on RantWala is free. Actual rental rates are set in Indian Rupees (₹) by individual space owners on each listing, and any applicable platform or service fee shown at checkout is displayed upfront before you submit a booking request.',
  },
  {
    category: 'Finding & Booking',
    q: 'How can I find rental spaces near me?',
    a: 'Open the Explore tab in the RantWala Android app (or search via the website), enter a city, locality, or PIN code (or enable device GPS), choose your category and required rental duration, and compare nearby pins on the map.',
  },
  {
    category: 'Finding & Booking',
    q: 'How does booking work?',
    a: 'Select your start and end date/time on a listing to check live availability and see the calculated price breakdown in ₹. Submit a booking request with an optional note for the owner. Once the owner approves (and payment is completed when online payments are enabled), exact address and contact details unlock in My Rents.',
  },
  {
    category: 'Finding & Booking',
    q: 'How is availability displayed?',
    a: 'Listings track weekly operating hours alongside existing confirmed or payment-held bookings in Postgres so overlapping bookings are blocked automatically. You can inspect busy periods before requesting a slot.',
  },
  {
    category: 'Listing Spaces',
    q: 'How can I list my property or unused space?',
    a: 'Switch your account type to Owner or Both inside RantWala, complete profile and owner verification requirements, pin your property location, add ₹ pricing and photos, set availability hours, and submit your listing for moderation approval.',
  },
  {
    category: 'App & Technical',
    q: 'Is the RantWala Android app available?',
    a: 'Yes, the RantWala Android app (package com.devfordevs.rentwala) is currently in Google Play Closed Testing ahead of full public rollout. Visit the Download page to join Closed Testing or request tester access.',
  },
  {
    category: 'App & Technical',
    q: 'What happens if my internet connection disconnects while using the app?',
    a: 'The RantWala Android app uses global connectivity monitoring to detect offline and server-unreachable states without crashing or losing the screen you are on. Cached read views stay visible safely, non-idempotent actions like bookings/payments are blocked cleanly from duplicate retries while offline, and a "You’re back online!" banner safely refreshes data when connectivity returns.',
  },
  {
    category: 'App & Technical',
    q: 'How can I contact RantWala support?',
    a: 'You can reach our team directly using the Contact form on /contact or by emailing our support address listed in the footer and Privacy Policy.',
  },
];

export const HOMEPAGE_FAQS = FAQS.slice(0, 6);
