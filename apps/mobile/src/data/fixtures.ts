import type {
  Centre,
  EventItem,
  Member,
  ScheduleEntry,
  SubscriptionPlan,
  Vendor,
} from './types';

/**
 * Hand-written fixtures — deliberately not generated.
 * Random names read as random; these read as a product.
 *
 * All dates are relative to "now" so the demo never looks stale.
 */

const now = new Date();

function at(daysFromNow: number, hour: number, minute = 0): string {
  const date = new Date(now);
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

export const centres: Centre[] = [
  {
    id: 'riverside',
    name: 'Riverside Community Centre',
    city: 'Jersey City',
    memberCount: 412,
    distanceMiles: 2.1,
    blurb: 'A community centre serving families across Hudson County since 1998.',
  },
  {
    id: 'fairview',
    name: 'Fairview Cultural Association',
    city: 'Newark',
    memberCount: 208,
    distanceMiles: 6.4,
    blurb: 'Cultural programmes, language classes and community support in Newark.',
  },
  {
    id: 'cedargrove',
    name: 'Cedar Grove Community Trust',
    city: 'Edison',
    memberCount: 137,
    distanceMiles: 14.8,
    blurb: 'A newer centre focused on youth programmes and newcomer support.',
  },
];

export const vendors: Vendor[] = [
  {
    id: 'spice-route',
    centreId: 'riverside',
    name: 'Spice Route',
    category: 'Catering',
    blurb: 'Home-style catering for community events since 2011.',
    eventsServed: 14,
  },
  {
    id: 'meera-photo',
    centreId: 'riverside',
    name: 'Meera Photography',
    category: 'Photography',
    blurb: 'Event and portrait photography. Booked through the centre only.',
    eventsServed: 9,
  },
  {
    id: 'bindra-sound',
    centreId: 'riverside',
    name: 'Bindra Sound & Light',
    category: 'Audio & lighting',
    blurb: 'Sound systems and stage lighting for halls up to 400 seats.',
    eventsServed: 6,
  },
  {
    id: 'henna-zara',
    centreId: 'fairview',
    name: 'Henna by Zara',
    category: 'Henna & décor',
    blurb: 'Mehndi and event décor for celebrations and workshops.',
    eventsServed: 4,
  },
];

export const events: EventItem[] = [
  {
    id: 'winter-recital',
    centreId: 'riverside',
    title: 'Winter Recital & Tea',
    description:
      'Join members of the Riverside Centre for a recital followed by tea. Seating is limited to forty guests.',
    startsAt: at(2, 18, 30),
    durationMinutes: 120,
    venue: 'Main hall',
    seatsLeft: 12,
    vendorIds: ['spice-route'],
  },
  {
    id: 'hindi-circle',
    centreId: 'riverside',
    title: 'Hindi Conversational Circle',
    description:
      'A relaxed hour of conversation for all levels. No preparation needed — come and speak.',
    startsAt: at(3, 11, 0),
    durationMinutes: 60,
    venue: 'Room 2',
    seatsLeft: 8,
    vendorIds: [],
  },
  {
    id: 'youth-workshop',
    centreId: 'riverside',
    title: 'Youth Leadership Workshop',
    description:
      'A half-day workshop for members aged 16 to 22, run with the centre’s youth committee.',
    startsAt: at(5, 10, 0),
    durationMinutes: 240,
    venue: 'Main hall',
    seatsLeft: 24,
    vendorIds: ['bindra-sound'],
    seekingVendors: true,
  },
  {
    id: 'community-kitchen',
    centreId: 'riverside',
    title: 'Community Kitchen',
    description:
      'Cook and share a meal with neighbours. Volunteers welcome — no experience necessary.',
    startsAt: at(6, 17, 0),
    durationMinutes: 180,
    venue: 'Kitchen wing',
    seatsLeft: 15,
    vendorIds: [],
  },
  {
    id: 'qawwali-evening',
    centreId: 'fairview',
    title: 'Qawwali Evening',
    description: 'An evening of devotional music with local performers.',
    startsAt: at(4, 19, 0),
    durationMinutes: 150,
    venue: 'Fairview Hall',
    seatsLeft: 40,
    vendorIds: ['henna-zara'],
  },
  {
    id: 'newcomer-clinic',
    centreId: 'cedargrove',
    title: 'Newcomer Support Clinic',
    description: 'Drop-in help with paperwork, school enrolment and local services.',
    startsAt: at(7, 14, 0),
    durationMinutes: 120,
    venue: 'Cedar Grove office',
    seatsLeft: 20,
    vendorIds: [],
  },
];

export const members: Member[] = [
  {
    id: 'm-anjali',
    centreId: 'riverside',
    displayName: 'Anjali K.',
    initials: 'AK',
    age: 29,
    curatorNote:
      'Family has been with the centre for years. Quiet, thoughtful, works in healthcare.',
    mutualConnections: 2,
    vouched: true,
  },
  {
    id: 'm-rohan',
    centreId: 'riverside',
    displayName: 'Rohan S.',
    initials: 'RS',
    age: 32,
    curatorNote: 'Volunteers at the community kitchen most months. Straightforward and kind.',
    mutualConnections: 1,
    vouched: true,
  },
  {
    id: 'm-priya',
    centreId: 'riverside',
    displayName: 'Priya M.',
    initials: 'PM',
    age: 27,
    curatorNote: 'Recently moved back to Jersey City. Teaches at the weekend language school.',
    mutualConnections: 3,
    vouched: true,
  },
  {
    id: 'm-arjun',
    centreId: 'riverside',
    displayName: 'Arjun D.',
    initials: 'AD',
    age: 34,
    curatorNote: 'Runs the youth leadership workshop. Family known to the centre since 2004.',
    mutualConnections: 2,
    vouched: true,
  },
  {
    id: 'm-neha',
    centreId: 'riverside',
    displayName: 'Neha B.',
    initials: 'NB',
    age: 30,
    curatorNote: 'Joined last year, active in the recital group.',
    mutualConnections: 1,
    vouched: true,
  },
  {
    id: 'm-vikram',
    centreId: 'fairview',
    displayName: 'Vikram R.',
    initials: 'VR',
    age: 31,
    curatorNote: 'Long-standing member at Fairview. Sits on the events committee.',
    mutualConnections: 0,
    vouched: true,
  },
];

export const schedule: ScheduleEntry[] = [
  {
    id: 'fajr',
    centreId: 'riverside',
    label: 'Fajr',
    kind: 'prayer',
    startTime: '05:42',
    estimated: false,
  },
  {
    id: 'dhuhr',
    centreId: 'riverside',
    label: 'Dhuhr',
    kind: 'prayer',
    startTime: '12:15',
    estimated: false,
  },
  {
    id: 'asr',
    centreId: 'riverside',
    label: 'Asr',
    kind: 'prayer',
    startTime: '15:30',
    estimated: false,
  },
  {
    id: 'maghrib',
    centreId: 'riverside',
    label: 'Maghrib',
    kind: 'prayer',
    startTime: '16:38',
    estimated: true,
  },
  {
    id: 'isha',
    centreId: 'riverside',
    label: 'Isha',
    kind: 'prayer',
    startTime: '18:05',
    estimated: false,
  },
  {
    id: 'language-class',
    centreId: 'riverside',
    label: 'Language school',
    kind: 'class',
    startTime: '10:00',
    endTime: '12:00',
    estimated: false,
  },
];

/** TODO(pricing): placeholder amounts — real prices come from the payments session. */
export const subscriptionPlans: SubscriptionPlan[] = [
  { id: 'plan-30', days: 30, priceLabel: '$29' },
  { id: 'plan-60', days: 60, priceLabel: '$49', note: 'Most chosen' },
  { id: 'plan-90', days: 90, priceLabel: '$69' },
  { id: 'plan-180', days: 180, priceLabel: '$119' },
];

/** The template messages that replace free text. Deliberately closed. */
export const eventTemplates = [
  'Where and when is this event?',
  'How do I get there?',
  'Tell me about the speaker or workshop',
  'Is it suitable for children?',
];
