/**
 * The only seam between screens and data.
 *
 * Phase 1 replaces this file's internals with Supabase queries. Screens must
 * never import from ./fixtures directly — that is the whole point of the seam.
 */

import {
  centres,
  events,
  eventTemplates,
  members,
  schedule,
  subscriptionPlans,
  vendors,
} from './fixtures';
import type {
  Centre,
  EventItem,
  Member,
  ScheduleEntry,
  SearchResults,
  SubscriptionPlan,
  UnlistedCentreRequest,
  Vendor,
} from './types';

const latency = (ms = 220) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** In-memory only: what the demo mutates during a session. */
const state = {
  joinedCentreId: null as string | null,
  unlistedRequests: [] as UnlistedCentreRequest[],
  expressedInterest: new Set<string>(),
  rsvps: new Set<string>(),
  notificationLog: [] as { eventId: string; template: string }[],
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
