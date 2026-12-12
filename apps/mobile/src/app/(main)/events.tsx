import { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import {
  listCentres,
  listNearbyEvents,
  listNearbyVendors,
  searchAll,
} from '@/data';
import type { Centre, EventItem, SearchResults, Vendor } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  EmptyState,
  Input,
  ListRow,
  Screen,
  SkeletonList,
  Text,
} from '@/components/ui';
import { EventCard } from '@/components/app/EventCard';
import { EventTile } from '@/components/app/EventTile';
import { SectionHead } from '@/components/app/SectionHead';
import { StickyHeader } from '@/components/app/StickyHeader';

/** "Riverside Mosque" -> "Riverside". Keeps filter chips narrow. */
function shortName(name: string): string {
  return name.replace(/\s+(Mosque|Islamic Centre|Community Centre).*$/i, '');
}

export default function Events() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [centres, setCentres] = useState<Centre[]>([]);
  const [results, setResults] = useState<SearchResults | null>(null);
  const [filter, setFilter] = useState<'all' | string>('all');

  const load = useCallback(async () => {
    setLoading(true);
    const [eventData, vendorData, centreData] = await Promise.all([
      listNearbyEvents(20),
      listNearbyVendors(20),
      listCentres(),
    ]);
    setEvents(eventData);
    setVendors(vendorData);
    setCentres(centreData);
    setLoading(false);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults(null);
      return;
    }
    let active = true;
    const timer = setTimeout(async () => {
      const found = await searchAll(trimmed);
      if (active) setResults(found);
    }, 280);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const vendorName = useMemo(() => {
    const map = new Map(vendors.map((vendor) => [vendor.id, vendor]));
    return (ids: string[]) =>
      ids.map((id) => map.get(id)).filter((item): item is Vendor => Boolean(item));
  }, [vendors]);

  /** Mosques that actually have events, grouped, filtered by the chip row. */
  const groups = useMemo(() => {
    const pool = filter === 'all' ? centres : centres.filter((centre) => centre.id === filter);
    return pool
      .map((centre) => ({
        centre,
        items: events.filter((event) => event.centreId === centre.id),
      }))
      .filter((group) => group.items.length > 0);
  }, [centres, events, filter]);

  const searching = query.trim().length > 0;
  const nothingFound =
    searching &&
    results !== null &&
    results.events.length === 0 &&
    results.vendors.length === 0 &&
    results.centres.length === 0;

  const chips = [{ id: 'all', label: 'All' }, ...centres.map((centre) => ({
    id: centre.id,
    label: shortName(centre.name),
  }))];

  return (
    <Screen header={<StickyHeader text="Events" />}>
      <Input
        label="Search"
        placeholder="Events, vendors, mosques"
        value={query}
        onChangeText={setQuery}
        autoCapitalize="none"
        returnKeyType="search"
        style={styles.search}
      />

      {loading ? (
        <SkeletonList rows={3} />
      ) : searching ? (
        nothingFound ? (
          <EmptyState
            title="Nothing matched"
            body={`No events, vendors or mosques for “${query.trim()}”. Try a different word.`}
            actionLabel="Clear search"
            onAction={() => setQuery('')}
          />
        ) : (
          <>
            {results && results.events.length > 0 ? (
              <>
                <SectionHead title="Events" />
                {results.events.map((event) => (
                  <EventCard key={event.id} event={event} vendors={vendorName(event.vendorIds)} />
                ))}
              </>
            ) : null}

            {results && results.vendors.length > 0 ? (
              <>
                <SectionHead title="Vendors" />
                {results.vendors.map((vendor) => (
                  <ListRow
                    key={vendor.id}
                    title={vendor.name}
                    subtitle={`${vendor.category} · ${vendor.eventsServed} events · ${vendor.distanceMiles.toFixed(1)} mi`}
                    divider
                  />
                ))}
              </>
            ) : null}

            {results && results.centres.length > 0 ? (
              <>
                <SectionHead title="Mosques" />
                {results.centres.map((centre) => (
                  <ListRow
                    key={centre.id}
                    title={centre.name}
                    subtitle={`${centre.city} · ${centre.memberCount} members`}
                    divider
                  />
                ))}
              </>
            ) : null}
          </>
        )
      ) : (
        <>
          {events.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.carousel}
              contentContainerStyle={styles.carouselContent}
              accessibilityLabel="Featured events"
            >
              {events.slice(0, 5).map((event, index) => (
                <EventTile
                  key={event.id}
                  event={event}
                  index={index}
                  onPress={() => router.push(`/event/${event.id}`)}
                />
              ))}
            </ScrollView>
          ) : null}

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipRow}
            contentContainerStyle={styles.chipRowContent}
            accessibilityLabel="Filter by mosque"
          >
            {chips.map((chip) => {
              const active = filter === chip.id;
              return (
                <Pressable
                  key={chip.id}
                  onPress={() => setFilter(chip.id)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  accessibilityLabel={`Show ${chip.label}`}
                  style={({ pressed }) => [
                    styles.chip,
                    active && styles.chipActive,
                    pressed && styles.chipPressed,
                  ]}
                >
                  <Text variant="chip" color={active ? colors.goldText : colors.muted}>
                    {chip.label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {groups.length === 0 ? (
            <EmptyState
              title="Nothing scheduled yet"
              body="No events within 20 miles. They appear here as soon as a mosque publishes one."
            />
          ) : (
            groups.map((group) => (
              <View key={group.centre.id}>
                <SectionHead
                  title={group.centre.name}
                  action={`${group.centre.distanceMiles.toFixed(1)} mi`}
                />
                {group.items.map((event, index) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    index={index}
                    vendors={vendorName(event.vendorIds)}
                  />
                ))}
              </View>
            ))
          )}

          <SectionHead title="Vendors" />
          {vendors.length === 0 ? (
            <EmptyState
              title="No vendors yet"
              body="Vendors are added by the mosque and appear on the events they serve."
            />
          ) : (
            vendors.map((vendor) => (
              <ListRow
                key={vendor.id}
                title={vendor.name}
                subtitle={`${vendor.category} · ${vendor.eventsServed} events · ${vendor.distanceMiles.toFixed(1)} mi`}
                right={
                  <Text variant="meta" color={colors.goldText}>
                    Mosque-vouched
                  </Text>
                }
                divider
              />
            ))
          )}

          <Text variant="meta" style={styles.footnote}>
            Vendors are introduced by the mosque. They cannot contact you directly.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: { marginTop: space.lg },
  carousel: { marginTop: space.lg, marginHorizontal: -space.lg },
  carouselContent: { paddingHorizontal: space.lg },
  chipRow: { marginTop: space.lg, marginHorizontal: -space.lg },
  chipRowContent: { paddingHorizontal: space.lg, gap: space.sm },
  chip: {
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: space.md + 2,
    paddingVertical: 7,
  },
  chipActive: { borderColor: colors.goldMid, backgroundColor: colors.goldWash },
  chipPressed: { opacity: 0.7 },
  footnote: { marginTop: space.lg, fontStyle: 'italic', textAlign: 'center' },
});
