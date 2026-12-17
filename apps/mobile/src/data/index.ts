/**
 * The only seam between screens and data.
 *
 * Phase 1 replaces this file's internals with Supabase queries. Screens must
 * never import from ./fixtures directly — that is the whole point of the seam.
 */

import {
  centres,
  contactRoles,
  events,
  eventTemplates,
  givingCauses,
  introTemplates,
  members,
  onboardingSubcategories,
  schedule,
  subscriptionPlans,
  vendors,
  zipCities,
} from './fixtures';
import type {
  Centre,
  EventItem,
  GivingCause,
  IntroRequest,
  Member,
  OnboardingSubmission,
  OnboardingType,
  ScheduleEntry,
  SearchResults,
  SubscriptionPlan,
  UnlistedCentreRequest,
  Vendor,
  VendorEventInterest,
  VendorMosqueRequest,
} from './types';

const latency = (ms = 220) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** In-memory only: what the demo mutates during a session. */
const state = {
  joinedCentreId: null as string | null,
  unlistedRequests: [] as UnlistedCentreRequest[],
  expressedInterest: new Set<string>(),
  rsvps: new Set<string>(),
  notificationLog: [] as { eventId: string; template: string }[],
  introRequests: [
    {
      id: 'ir-seed-1',
      direction: 'received',
      memberId: 'm-bilal',
      template: introTemplates[0],
      status: 'awaiting',
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'ir-seed-2',
      direction: 'received',
      memberId: 'm-yusuf',
      template: introTemplates[3],
      status: 'awaiting',
      createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'ir-seed-3',
      direction: 'sent',
      memberId: 'm-zainab',
      template: introTemplates[2],
      status: 'awaiting',
      createdAt: new Date(Date.now() - 30 * 60 * 60 * 1000).toISOString(),
    },
  ] as IntroRequest[],
  shortlist: new Set<string>(),
  onboardingSubmissions: [] as OnboardingSubmission[],
  vendorMosqueRequests: [] as VendorMosqueRequest[],
  eventInterests: [] as VendorEventInterest[],
};

// ---------------------------------------------------------------- centres

export async function listCentres(): Promise<Centre[]> {
  await latency();
  return [...centres].sort((a, b) => a.distanceMiles - b.distanceMiles);
}

export async function searchCentres(query: string): Promise<Centre[]> {
  await latency(180);
  const needle = query.trim().toLowerCase();
  if (!needle) return listCentres();
  return centres.filter(
    (centre) =>
      centre.name.toLowerCase().includes(needle) ||
      centre.city.toLowerCase().includes(needle),
  );
}

export async function getCentre(id: string): Promise<Centre | undefined> {
  await latency(140);
  return centres.find((centre) => centre.id === id);
}

export async function resolveCentreCode(code: string): Promise<Centre | null> {
  await latency(260);
  // Demo codes map onto fixtures; Phase 1 looks them up in the database.
  const map: Record<string, string> = { RVR001: 'riverside', FRV002: 'fairview' };
  const id = map[code.trim().toUpperCase()];
  return centres.find((centre) => centre.id === id) ?? null;
}

export async function requestJoin(centreId: string): Promise<void> {
  await latency(420);
  state.joinedCentreId = centreId;
}

export async function submitUnlistedCentre(
  request: UnlistedCentreRequest,
): Promise<void> {
  await latency(420);
  state.unlistedRequests.push(request);
}

// ---------------------------------------------------------------- events

export async function listEvents(centreId: string): Promise<EventItem[]> {
  await latency();
  return events
    .filter((event) => event.centreId === centreId)
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
}

export async function listUpcomingEvents(
  centreId: string,
  days = 7,
): Promise<EventItem[]> {
  const all = await listEvents(centreId);
  const limit = Date.now() + days * 24 * 60 * 60 * 1000;
  return all.filter((event) => new Date(event.startsAt).getTime() <= limit);
}

export async function getEvent(id: string): Promise<EventItem | undefined> {
  await latency(160);
  return events.find((event) => event.id === id);
}

export async function toggleRsvp(eventId: string): Promise<boolean> {
  await latency(320);
  if (state.rsvps.has(eventId)) {
    state.rsvps.delete(eventId);
    return false;
  }
  state.rsvps.add(eventId);
  return true;
}

export function isRsvpd(eventId: string): boolean {
  return state.rsvps.has(eventId);
}

export async function sendEventTemplate(
  eventId: string,
  template: string,
): Promise<void> {
  await latency(360);
  state.notificationLog.push({ eventId, template });
}

export function listEventTemplates(): string[] {
  return eventTemplates;
}

// ---------------------------------------------------------------- vendors

export async function listVendors(centreId: string): Promise<Vendor[]> {
  await latency(180);
  return vendors.filter((vendor) => vendor.centreId === centreId);
}

export async function getVendor(id: string): Promise<Vendor | undefined> {
  await latency(140);
  return vendors.find((vendor) => vendor.id === id);
}

export async function getVendorsByIds(ids: string[]): Promise<Vendor[]> {
  return vendors.filter((vendor) => ids.includes(vendor.id));
}

/** Every event within a radius, nearest first. Used by the Events tab. */
export async function listNearbyEvents(maxMiles = 20): Promise<EventItem[]> {
  await latency();
  return events
    .filter((event) => event.distanceMiles <= maxMiles)
    .sort((a, b) => a.distanceMiles - b.distanceMiles);
}

/** Every vendor within a radius, nearest first. */
export async function listNearbyVendors(maxMiles = 20): Promise<Vendor[]> {
  await latency(180);
  return vendors
    .filter((vendor) => vendor.distanceMiles <= maxMiles)
    .sort((a, b) => a.distanceMiles - b.distanceMiles);
}

// ---------------------------------------------------------------- members

export async function listMembers(centreId: string): Promise<Member[]> {
  await latency();
  return members.filter((member) => member.centreId === centreId);
}

export async function expressInterest(memberId: string): Promise<void> {
  await latency(380);
  state.expressedInterest.add(memberId);
}

export function hasExpressedInterest(memberId: string): boolean {
  return state.expressedInterest.has(memberId);
}

// ---------------------------------------------------------------- schedule

export async function getSchedule(centreId: string): Promise<ScheduleEntry[]> {
  await latency(170);
  return schedule
    .filter((entry) => entry.centreId === centreId)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));
}

// ---------------------------------------------------------------- marriage

export async function listSubscriptionPlans(): Promise<SubscriptionPlan[]> {
  await latency(140);
  return subscriptionPlans;
}

// ---------------------------------------------------------------- search

export async function searchAll(query: string): Promise<SearchResults> {
  await latency(240);
  const needle = query.trim().toLowerCase();
  if (!needle) return { centres: [], events: [], vendors: [] };

  return {
    centres: centres.filter(
      (centre) =>
        centre.name.toLowerCase().includes(needle) ||
        centre.city.toLowerCase().includes(needle),
    ),
    events: events.filter(
      (event) =>
        event.title.toLowerCase().includes(needle) ||
        event.description.toLowerCase().includes(needle),
    ),
    vendors: vendors.filter(
      (vendor) =>
        vendor.name.toLowerCase().includes(needle) ||
        vendor.category.toLowerCase().includes(needle),
    ),
  };
}

// ---------------------------------------------------------------- v2: introductions

export function listIntroTemplates(): string[] {
  return introTemplates;
}

export function getMemberById(id: string): Member | undefined {
  return members.find((member) => member.id === id);
}

export function listIntroRequests(): IntroRequest[] {
  return [...state.introRequests];
}

export async function sendIntroRequest(
  memberId: string,
  template: string,
): Promise<IntroRequest> {
  await latency(380);
  const request: IntroRequest = {
    id: `ir-${Date.now()}`,
    direction: 'sent',
    memberId,
    template,
    status: 'awaiting',
    createdAt: new Date().toISOString(),
  };
  state.introRequests.push(request);
  return request;
}

export async function respondToIntro(
  id: string,
  accept: boolean,
): Promise<IntroRequest | undefined> {
  await latency(360);
  const request = state.introRequests.find((item) => item.id === id);
  if (!request) return undefined;
  request.status = accept ? 'mutual' : 'declined';
  return request;
}

/** Photos unlock when both parties have agreed. */
export function isMutualWith(memberId: string): boolean {
  return state.introRequests.some(
    (item) => item.memberId === memberId && item.status === 'mutual',
  );
}

// ---------------------------------------------------------------- v2: shortlist

export async function toggleShortlist(memberId: string): Promise<boolean> {
  await latency(180);
  if (state.shortlist.has(memberId)) {
    state.shortlist.delete(memberId);
    return false;
  }
  state.shortlist.add(memberId);
  return true;
}

export function isShortlisted(memberId: string): boolean {
  return state.shortlist.has(memberId);
}

export function listShortlistedIds(): string[] {
  return [...state.shortlist];
}

// ---------------------------------------------------------------- v2: giving

export async function listGivingCauses(): Promise<GivingCause[]> {
  await latency(180);
  return givingCauses;
}

// ---------------------------------------------------------------- v2: onboarding

export function getOnboardingOptions() {
  return {
    subcategories: onboardingSubcategories,
    roles: contactRoles,
    zipCities,
  };
}

export type OnboardingInput = {
  type: OnboardingType;
  name: string;
  subcategory: string;
  zip: string;
  city: string;
  contactName: string;
  role: string;
  email: string;
  website?: string;
};

export async function submitOnboarding(
  input: OnboardingInput,
): Promise<OnboardingSubmission> {
  await latency(520);
  const submission: OnboardingSubmission = {
    ...input,
    id: `sub-${Date.now()}`,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  state.onboardingSubmissions.push(submission);
  return submission;
}

export function getSubmission(id: string): OnboardingSubmission | undefined {
  return state.onboardingSubmissions.find((item) => item.id === id);
}

export async function approveSubmission(
  id: string,
): Promise<OnboardingSubmission | undefined> {
  await latency(320);
  const submission = state.onboardingSubmissions.find((item) => item.id === id);
  if (!submission) return undefined;
  submission.status = 'approved';
  submission.approvedBy =
    submission.type === 'mosque' ? 'Muslim Mosque Connect' : 'Riverside Mosque';
  return submission;
}

// ---------------------------------------------------------------- v2: vendor workspace

export const VENDOR_LIMITS = {
  maxOpenRequests: 5,
  maxApprovedMosques: 3,
  maxActiveEventInterests: 3,
  declineCooldownMs: 24 * 60 * 60 * 1000,
};

export async function requestMosque(centreId: string): Promise<VendorMosqueRequest> {
  await latency(380);
  const existing = state.vendorMosqueRequests.find((item) => item.centreId === centreId);
  if (existing) {
    existing.status = 'pending';
    existing.requestedAt = new Date().toISOString();
    delete existing.declinedAt;
    return existing;
  }
  const request: VendorMosqueRequest = {
    centreId,
    status: 'pending',
    requestedAt: new Date().toISOString(),
  };
  state.vendorMosqueRequests.push(request);
  return request;
}

export function listVendorMosqueRequests(): VendorMosqueRequest[] {
  return [...state.vendorMosqueRequests];
}

export async function approveVendorMosque(centreId: string): Promise<void> {
  await latency(280);
  const request = state.vendorMosqueRequests.find((item) => item.centreId === centreId);
  if (request) request.status = 'approved';
}

export async function declineVendorMosque(centreId: string): Promise<void> {
  await latency(280);
  const request = state.vendorMosqueRequests.find((item) => item.centreId === centreId);
  if (request) {
    request.status = 'declined';
    request.declinedAt = new Date().toISOString();
  }
}

export async function expressEventInterest(eventId: string): Promise<void> {
  await latency(320);
  if (!state.eventInterests.some((item) => item.eventId === eventId)) {
    state.eventInterests.push({ eventId, status: 'interested' });
  }
}

export function listVendorEventInterests(): VendorEventInterest[] {
  return [...state.eventInterests];
}

/** Events flagged seeking vendors, restricted to mosques that approved the vendor. */
export function listSeekingVendorEvents(approvedCentreIds: string[]): EventItem[] {
  return events.filter(
    (event) => event.seekingVendors && approvedCentreIds.includes(event.centreId),
  );
}
