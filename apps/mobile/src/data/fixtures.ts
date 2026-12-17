import type {
  Centre,
  EventItem,
  GivingCause,
  Member,
  ScheduleEntry,
  SubscriptionPlan,
  Vendor,
} from './types';

/**
 * Hand-written fixtures — deliberately not generated.
 * All dates are relative to "now" so the demo never looks stale.
 * Names are placeholder personas, not real people.
 */

const now = new Date();

function at(daysFromNow: number, hour: number, minute = 0): string {
  const date = new Date(now);
  date.setDate(date.getDate() + daysFromNow);
  date.setHours(hour, minute, 0, 0);
  return date.toISOString();
}

/** Same day, N hours from now — used for "happening today" fixtures. */
function inHours(hours: number): string {
  const date = new Date(now);
  date.setHours(date.getHours() + hours, 0, 0, 0);
  return date.toISOString();
}

export const centres: Centre[] = [
  {
    id: 'riverside',
    name: 'Riverside Mosque',
    city: 'Jersey City',
    memberCount: 412,
    distanceMiles: 2.1,
    blurb: 'A mosque serving families across Hudson County since 1998.',
  },
  {
    id: 'fairview',
    name: 'Fairview Islamic Centre',
    city: 'Newark',
    memberCount: 208,
    distanceMiles: 6.4,
    blurb: 'Prayer, classes and community support in Newark.',
  },
  {
    id: 'cedargrove',
    name: 'Cedar Grove Mosque',
    city: 'Edison',
    memberCount: 137,
    distanceMiles: 14.8,
    blurb: 'A newer mosque focused on youth programmes and newcomer support.',
  },
  {
    id: 'hilltop',
    name: 'Hilltop Mosque',
    city: 'Paterson',
    memberCount: 96,
    distanceMiles: 18.2,
    blurb: 'A small congregation with a busy weekend school.',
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
    distanceMiles: 3.4,
  },
  {
    id: 'meera-photo',
    centreId: 'riverside',
    name: 'Noor Photography',
    category: 'Photography',
    blurb: 'Event and portrait photography. Booked through the mosque only.',
    eventsServed: 9,
    distanceMiles: 4.8,
  },
  {
    id: 'bindra-sound',
    centreId: 'riverside',
    name: 'Barakah Sound & Light',
    category: 'Audio & lighting',
    blurb: 'Sound systems and stage lighting for halls up to 400 seats.',
    eventsServed: 6,
    distanceMiles: 7.2,
  },
  {
    id: 'alnoor-books',
    centreId: 'riverside',
    name: 'Al-Noor Books',
    category: 'Books & gifts',
    blurb: 'Stall holders at bazaars and Eid markets.',
    eventsServed: 11,
    distanceMiles: 2.6,
  },
  {
    id: 'barakah-bakery',
    centreId: 'riverside',
    name: 'Barakah Bakery',
    category: 'Bakery',
    blurb: 'Sweets and savouries for weddings and community gatherings.',
    eventsServed: 8,
    distanceMiles: 5.1,
  },
  {
    id: 'henna-zara',
    centreId: 'fairview',
    name: 'Henna by Zara',
    category: 'Henna & décor',
    blurb: 'Mehndi and event décor for celebrations and workshops.',
    eventsServed: 4,
    distanceMiles: 9.3,
  },
  {
    id: 'zamzam-catering',
    centreId: 'fairview',
    name: 'Zamzam Catering',
    category: 'Catering',
    blurb: 'Large-volume catering for 100 to 500 guests.',
    eventsServed: 17,
    distanceMiles: 11.7,
  },
];

export const events: EventItem[] = [
  {
    id: 'today-tafsir',
    centreId: 'riverside',
    title: 'Evening Tafsir Circle',
    description:
      'A short session after Asr, open to all. Bring your own copy if you have one; spares are available at the door.',
    startsAt: inHours(2),
    durationMinutes: 60,
    venue: 'Prayer hall',
    seatsLeft: 30,
    vendorIds: [],
    distanceMiles: 2.1,
  },
  {
    id: 'today-kitchen',
    centreId: 'riverside',
    title: 'Iftar Preparation',
    description:
      'Volunteers needed to prepare and pack meals. Come for as long as you can — no experience necessary.',
    startsAt: inHours(5),
    durationMinutes: 120,
    venue: 'Kitchen wing',
    seatsLeft: 9,
    vendorIds: ['spice-route'],
    distanceMiles: 2.1,
  },
  {
    id: 'winter-recital',
    centreId: 'riverside',
    title: 'Winter Recital & Tea',
    description:
      'Join members of Riverside Mosque for a recital followed by tea. Seating is limited to forty guests.',
    startsAt: at(2, 18, 30),
    durationMinutes: 120,
    venue: 'Main hall',
    seatsLeft: 12,
    vendorIds: ['spice-route', 'barakah-bakery'],
    distanceMiles: 2.1,
  },
  {
    id: 'hindi-circle',
    centreId: 'riverside',
    title: 'Qur’an Study Circle',
    description:
      'A relaxed hour of recitation and discussion for all levels. No preparation needed.',
    startsAt: at(3, 11, 0),
    durationMinutes: 60,
    venue: 'Room 2',
    seatsLeft: 8,
    vendorIds: [],
    distanceMiles: 2.1,
  },
  {
    id: 'youth-workshop',
    centreId: 'riverside',
    title: 'Youth Leadership Workshop',
    description:
      'A half-day workshop for members aged 16 to 22, run with the mosque’s youth committee.',
    startsAt: at(5, 10, 0),
    durationMinutes: 240,
    venue: 'Main hall',
    seatsLeft: 24,
    vendorIds: ['bindra-sound'],
    seekingVendors: true,
    distanceMiles: 2.1,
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
    distanceMiles: 2.1,
  },
  {
    id: 'vendor-bazaar',
    centreId: 'riverside',
    title: 'Community Bazaar & Vendor Stalls',
    description:
      'Twenty local stalls — books, clothing, bakery, henna and gifts. Open to the whole neighbourhood.',
    startsAt: at(4, 12, 0),
    durationMinutes: 300,
    venue: 'Car park & main hall',
    seatsLeft: 180,
    vendorIds: ['alnoor-books', 'barakah-bakery', 'spice-route'],
    distanceMiles: 2.1,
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
    vendorIds: ['henna-zara', 'zamzam-catering'],
    distanceMiles: 6.4,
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
    distanceMiles: 14.8,
  },
  {
    id: 'eid-market',
    centreId: 'hilltop',
    title: 'Eid Market',
    description:
      'Stalls from local families and businesses, plus a children’s corner. Free entry.',
    startsAt: at(9, 11, 0),
    durationMinutes: 360,
    venue: 'Hilltop courtyard',
    seatsLeft: 200,
    vendorIds: ['alnoor-books'],
    distanceMiles: 18.2,
  },
  {
    id: 'career-paths',
    centreId: 'riverside',
    title: 'Career Pathways Workshop',
    description:
      'CV reviews, interview practice and a panel of members working in hiring. Bring a draft CV if you have one.',
    startsAt: at(8, 18, 0),
    durationMinutes: 120,
    venue: 'Room 2',
    seatsLeft: 30,
    vendorIds: [],
    distanceMiles: 2.1,
  },
  {
    id: 'quran-intensive',
    centreId: 'riverside',
    title: 'Weekend Qur’an Intensive',
    description:
      'A focused weekend of recitation and tajweed for adults. Registration covers both days and materials.',
    startsAt: at(10, 10, 0),
    durationMinutes: 300,
    venue: 'Main hall',
    seatsLeft: 25,
    vendorIds: ['alnoor-books'],
    seekingVendors: true,
    distanceMiles: 2.1,
  },
  {
    id: 'stem-kids',
    centreId: 'fairview',
    title: 'STEM for Kids',
    description:
      'Hands-on science and robotics for ages 8 to 14, run by volunteer engineers from the community.',
    startsAt: at(8, 11, 0),
    durationMinutes: 180,
    venue: 'Fairview Hall',
    seatsLeft: 40,
    vendorIds: [],
    distanceMiles: 6.4,
  },
  {
    id: 'hadith-series',
    centreId: 'fairview',
    title: 'Hadith Study Series',
    description:
      'A weekly evening circle reading and discussing selected hadith with the imam.',
    startsAt: at(11, 19, 0),
    durationMinutes: 90,
    venue: 'Fairview Hall',
    seatsLeft: 35,
    vendorIds: [],
    distanceMiles: 6.4,
  },
  {
    id: 'school-drive',
    centreId: 'cedargrove',
    title: 'Back to School Drive',
    description:
      'Collecting backpacks, stationery and uniforms for families in the area. Drop-off and volunteer spots available.',
    startsAt: at(12, 10, 0),
    durationMinutes: 240,
    venue: 'Cedar Grove office',
    seatsLeft: 60,
    vendorIds: [],
    distanceMiles: 14.8,
  },
  {
    id: 'marriage-workshop',
    centreId: 'cedargrove',
    title: 'Marriage & Family Workshop',
    description:
      'A practical session on communication, expectations and the marriage process, led by a counsellor.',
    startsAt: at(13, 17, 0),
    durationMinutes: 120,
    venue: 'Cedar Grove hall',
    seatsLeft: 30,
    vendorIds: [],
    distanceMiles: 14.8,
  },
  {
    id: 'zakat-clinic',
    centreId: 'hilltop',
    title: 'Zakat Clinic',
    description:
      'One-to-one help working out your zakat. Drop in; a volunteer will go through the calculation with you.',
    startsAt: at(9, 14, 0),
    durationMinutes: 180,
    venue: 'Hilltop courtyard',
    seatsLeft: 50,
    vendorIds: [],
    distanceMiles: 18.2,
  },
  {
    id: 'youth-stem',
    centreId: 'hilltop',
    title: 'Youth STEM Lab',
    description:
      'After-school coding and electronics for teens. Laptops provided; no experience needed.',
    startsAt: at(14, 16, 0),
    durationMinutes: 120,
    venue: 'Hilltop community room',
    seatsLeft: 24,
    vendorIds: ['bindra-sound'],
    seekingVendors: true,
    distanceMiles: 18.2,
  },
];

export const members: Member[] = [
  {
    id: 'm-aisha',
    centreId: 'riverside',
    displayName: 'Aisha K.',
    initials: 'AK',
    age: 29,
    curatorNote:
      'Family has been with the mosque for years. Quiet, thoughtful, works in healthcare.',
    mutualConnections: 2,
    vouched: true,
    subscriber: true,
  },
  {
    id: 'm-bilal',
    centreId: 'riverside',
    displayName: 'Bilal S.',
    initials: 'BS',
    age: 32,
    curatorNote:
      'Volunteers at the community kitchen most months. Straightforward and kind.',
    mutualConnections: 1,
    vouched: true,
  },
  {
    id: 'm-fatima',
    centreId: 'riverside',
    displayName: 'Fatima M.',
    initials: 'FM',
    age: 27,
    curatorNote:
      'Recently moved back to Jersey City. Teaches at the weekend school.',
    mutualConnections: 3,
    vouched: true,
    subscriber: true,
  },
  {
    id: 'm-yusuf',
    centreId: 'riverside',
    displayName: 'Yusuf D.',
    initials: 'YD',
    age: 34,
    curatorNote:
      'Runs the youth leadership workshop. Family known to the mosque since 2004.',
    mutualConnections: 2,
    vouched: true,
    subscriber: true,
  },
  {
    id: 'm-zainab',
    centreId: 'riverside',
    displayName: 'Zainab B.',
    initials: 'ZB',
    age: 30,
    curatorNote: 'Joined last year, active in the recital group.',
    mutualConnections: 1,
    vouched: true,
  },
  {
    id: 'm-maryam',
    centreId: 'riverside',
    displayName: 'Maryam T.',
    initials: 'MT',
    age: 28,
    curatorNote: 'Runs the weekend school. Thoughtful and well regarded by parents.',
    mutualConnections: 4,
    vouched: true,
    subscriber: true,
  },
  {
    id: 'm-omar',
    centreId: 'fairview',
    displayName: 'Omar R.',
    initials: 'OR',
    age: 31,
    curatorNote: 'Long-standing member at Fairview. Sits on the events committee.',
    mutualConnections: 0,
    vouched: true,
  },
  {
    id: 'm-hamza',
    centreId: 'riverside',
    displayName: 'Hamza J.',
    initials: 'HJ',
    age: 33,
    curatorNote:
      'Runs his family business in the city. Known to the mosque through the Friday volunteer rota.',
    mutualConnections: 2,
    vouched: true,
    subscriber: true,
  },
  {
    id: 'm-khadija',
    centreId: 'riverside',
    displayName: 'Khadija N.',
    initials: 'KN',
    age: 26,
    curatorNote:
      'Finished her masters last year, now teaching. Her mother has been a member for two decades.',
    mutualConnections: 3,
    vouched: true,
  },
  {
    id: 'm-ibrahim',
    centreId: 'riverside',
    displayName: 'Ibrahim A.',
    initials: 'IA',
    age: 35,
    curatorNote:
      'Quiet and steady. Helps with the bazaar every year and never asks for anything.',
    mutualConnections: 1,
    vouched: true,
  },
  {
    id: 'm-safiya',
    centreId: 'riverside',
    displayName: 'Safiya R.',
    initials: 'SR',
    age: 31,
    curatorNote:
      'Moved from Michigan two years ago. Active in the weekend school and the kitchen.',
    mutualConnections: 2,
    vouched: true,
    subscriber: true,
  },
  {
    id: 'm-tariq',
    centreId: 'riverside',
    displayName: 'Tariq H.',
    initials: 'TH',
    age: 29,
    curatorNote:
      'Newer member, vouched last spring. Works in logistics, prays Fajr at the mosque most days.',
    mutualConnections: 1,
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
    id: 'weekend-school',
    centreId: 'riverside',
    label: 'Weekend school',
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

// ---------------------------------------------------------------- v2 additions

/** Six prepared introduction notes. No typing — pick one. */
export const introTemplates = [
  'We seem to share a lot — I’d welcome an introduction.',
  'Our families may share similar values. Would you be open to talking?',
  'We have a couple of mutual connections — I’d be glad to be introduced.',
  'Assalaamualaikum — I’d value the chance to learn more about you.',
  'Your profile resonated with me. I’d like to explore this further.',
  'If you’re open to it, I’d like to know more about your family and your deen.',
];

/** Named giving causes — showcase only, no money moves through the app. */
export const givingCauses: GivingCause[] = [
  {
    id: 'riverside-zakat',
    title: 'Zakat Fund',
    centreId: 'riverside',
    blurb: 'Distributed to eligible families in Hudson County through the mosque’s zakat committee.',
  },
  {
    id: 'riverside-building',
    title: 'Building Fund',
    centreId: 'riverside',
    blurb: 'Roof repairs and a new ablution area for the main hall.',
  },
  {
    id: 'fairview-relief',
    title: 'Winter Relief',
    centreId: 'fairview',
    blurb: 'Warm clothing and food parcels for local households through the winter.',
  },
  {
    id: 'cedargrove-school',
    title: 'School Support',
    centreId: 'cedargrove',
    blurb: 'Backpacks, stationery and tuition help for families in the area.',
  },
  {
    id: 'hilltop-meals',
    title: 'Community Meals',
    centreId: 'hilltop',
    blurb: 'Weekly hot meals for anyone in the neighbourhood who needs one.',
  },
  {
    id: 'fairview-sadaqah',
    title: 'Sadaqah Fund',
    centreId: 'fairview',
    blurb: 'General charity for urgent needs the mosque is made aware of.',
  },
];

/** Sub-categories by onboarding type. */
export const onboardingSubcategories: Record<'mosque' | 'vendor', string[]> = {
  mosque: ['Mosque', 'Islamic centre', 'Community centre', 'Other'],
  vendor: [
    'Catering',
    'Photography',
    'Audio & lighting',
    'Books & gifts',
    'Bakery',
    'Henna & décor',
    'Other',
  ],
};

/** Contact roles differ by who the organisation is. */
export const contactRoles: Record<'mosque' | 'vendor', string[]> = {
  mosque: ['Imam', 'Trustee', 'Secretary', 'Events lead', 'Volunteer', 'Other'],
  vendor: ['Owner', 'Manager', 'Events lead', 'Sales', 'Head chef', 'Photographer', 'Other'],
};

/** Small offline ZIP → city table for the demo. Unknown ZIPs fall back to "City". */
export const zipCities: Record<string, string> = {
  '07302': 'Jersey City',
  '07030': 'Hoboken',
  '07002': 'Bayonne',
  '07102': 'Newark',
  '07104': 'Newark',
  '08817': 'Edison',
  '08854': 'Piscataway',
  '08901': 'New Brunswick',
  '07501': 'Paterson',
  '07055': 'Passaic',
  '07901': 'Summit',
  '07090': 'Westfield',
  '10001': 'New York',
  '11201': 'Brooklyn',
  '10451': 'Bronx',
};
