import { useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/auth/AuthProvider';
import { listEvents, listVendors, searchAll } from '@/data';
import type { EventItem, SearchResults, Vendor } from '@/data/types';
import { colors, space } from '@/design/tokens';
import {
  Button,
  EmptyState,
  GoldRule,
  Input,
  ListRow,
  Screen,
  SkeletonList,
  Text,
} from '@/components/ui';
import { EventCard } from '@/components/app/EventCard';
import { SectionHead } from '@/components/app/SectionHead';

export default function Events() {
  const { viewer } = useAuth();
  const centreId = viewer?.centreId ?? null;

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [results, setResults] = useState<SearchResults | null>(null);

  const load = useCallback(async () => {
    if (!centreId) return;
    setLoading(true);
    const [eventData, vendorData] = await Promise.all([
      listEvents(centreId),
      listVendors(centreId),
    ]);
    setEvents(eventData);
    setVendors(vendorData);
    setLoading(false);
  }, [centreId]);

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

  const searching = query.trim().length > 0;
  const nothingFound =
    searching &&
    results !== null &&
    results.events.length === 0 &&
    results.vendors.length === 0 &&
    results.centres.length === 0;

  return (
    <Screen>
      <View style={styles.head}>
        <Text variant="label">This week</Text>
        <Text variant="display" style={styles.title}>
          Events
        </Text>
        <GoldRule width={64} style={styles.rule} />
      </View>

      <Input
        label="Search"
        placeholder="Events, vendors, centres"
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
            body={`No events, vendors or centres for “${query.trim()}”. Try a different word.`}
            actionLabel="Clear search"
            onAction={() => setQuery('')}
          />
        ) : (
          <>
            {results && results.events.length > 0 ? (
              <>
                <SectionHead title="Events" />
                {results.events.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    vendors={vendorName(event.vendorIds)}
                    onPress={() => router.push(`/event/${event.id}`)}
                  />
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
                    subtitle={`${vendor.category} · ${vendor.eventsServed} events served`}
                    divider
                  />
                ))}
              </>
            ) : null}

            {results && results.centres.length > 0 ? (
              <>
                <SectionHead title="Centres" />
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
          <SectionHead title="Coming up" />
          {events.length === 0 ? (
            <EmptyState
              title="Nothing scheduled yet"
              body="Your centre has not published any events. They appear here as soon as they do."
            />
          ) : (
            events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                vendors={vendorName(event.vendorIds)}
                onPress={() => router.push(`/event/${event.id}`)}
              />
            ))
          )}

          <SectionHead title="Vendors" />
          {vendors.length === 0 ? (
            <EmptyState
              title="No vendors yet"
              body="Vendors are added by the centre and appear on the events they serve."
            />
          ) : (
            vendors.map((vendor) => (
              <ListRow
                key={vendor.id}
                title={vendor.name}
                subtitle={`${vendor.category} · ${vendor.eventsServed} events served`}
                right={
                  <Text variant="meta" color={colors.goldText}>
                    Centre-vouched
                  </Text>
                }
                divider
              />
            ))
          )}

          <Text variant="meta" style={styles.footnote}>
            Vendors are introduced by the centre. They cannot contact you directly.
          </Text>
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: space.md },
  title: { marginTop: space.sm },
  rule: { marginTop: space.md },
  search: { marginTop: space.lg },
  footnote: { marginTop: space.lg, fontStyle: 'italic', textAlign: 'center' },
});
