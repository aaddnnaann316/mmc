/**
 * Domain types shared by the whole Phase 0 app.
 * These are the shapes Phase 1 will map from Postgres — keep them honest.
 */

export type CentreRole = 'home' | 'away';
export type MembershipStatus = 'pending' | 'vouched';

export type Centre = {
  id: string;
  name: string;
  city: string;
  memberCount: number;
  distanceMiles: number;
  blurb: string;
};

export type Membership = {
  centreId: string;
  role: CentreRole;
  status: MembershipStatus;
  requestedAt: string;
  vouchedAt?: string;
};

export type Member = {
  id: string;
  centreId: string;
  /** First name plus initial, e.g. "Anjali K." — never a full surname. */
  displayName: string;
  initials: string;
  age: number;
  /** Human-written note from the centre. There is no algorithm. */
  curatorNote: string;
  mutualConnections: number;
  vouched: boolean;
};

export type Vendor = {
  id: string;
  centreId: string;
  name: string;
  category: string;
  blurb: string;
  eventsServed: number;
  /** Miles from the member's location. Demo values. */
  distanceMiles: number;
};

export type EventItem = {
  id: string;
  centreId: string;
  title: string;
  description: string;
  /** ISO timestamp. Always stored with a timezone; rendered in device time. */
  startsAt: string;
  durationMinutes: number;
  venue: string;
  seatsLeft: number;
  vendorIds: string[];
  seekingVendors?: boolean;
  /** Miles from the member's location. Demo values. */
  distanceMiles: number;
};

export type ScheduleKind = 'prayer' | 'aarti' | 'service' | 'class' | 'other';

export type ScheduleEntry = {
  id: string;
  centreId: string;
  label: string;
  kind: ScheduleKind;
  startTime: string;
  endTime?: string;
  /** True when the time was computed astronomically rather than provided. */
  estimated: boolean;
};

export type SubscriptionPlan = {
  id: string;
  days: number;
  priceLabel: string;
  note?: string;
};

export type SearchResults = {
  centres: Centre[];
  events: EventItem[];
  vendors: Vendor[];
};

export type UnlistedCentreRequest = {
  name: string;
  city: string;
  email: string;
};

export type AccessTier = 'limited' | 'primary';

export type Viewer = {
  id: string;
  firstName: string;
  email: string;
  tier: AccessTier;
  centreId: string | null;
  memberships: Membership[];
};
