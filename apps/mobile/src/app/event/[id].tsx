import { useCallback, useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  getEvent,
  getVendorsByIds,
  isRsvpd,
  listEventTemplates,
  sendEventTemplate,
  toggleRsvp,
} from '@/data';
import type { EventItem, Vendor } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Badge,
  Button,
  Card,
  GoldRule,
  ListRow,
  Screen,
  Sheet,
  Skeleton,
  Text,
  useToast,
} from '@/components/ui';
import { SectionHead } from '@/components/app/SectionHead';

function longWhen(iso: string): string {
  const date = new Date(iso);
  return `${date.toLocaleDateString('en-US', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
  })} · ${date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
}

export default function EventDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const toast = useToast();

  const [event, setEvent] = useState<EventItem | null>(null);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [rsvpd, setRsvpd] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [sending, setSending] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    const found = await getEvent(id);
    setEvent(found ?? null);
    if (found) {
      setVendors(await getVendorsByIds(found.vendorIds));
      setRsvpd(isRsvpd(found.id));
    }
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const onRsvp = async () => {
    if (!event) return;
    const next = await toggleRsvp(event.id);
    setRsvpd(next);
    toast.show(next ? 'You are on the list.' : 'RSVP cancelled.');
  };

  const send = async (template: string) => {
    if (!event) return;
    setSending(template);
    await sendEventTemplate(event.id, template);
    setSending(null);
    setSheet(false);
    toast.show('Sent to the mosque.');
  };

  if (loading) {
    return (
      <Screen>
        <Skeleton height={140} radiusValue={15} />
        <Skeleton height={26} width={240} style={{ marginTop: space.xl }} />
        <Skeleton height={80} radiusValue={15} style={{ marginTop: space.lg }} />
      </Screen>
    );
  }

  if (!event) {
    return (
      <Screen>
        <Text variant="title">Event not found</Text>
        <Button
          label="Back to events"
          variant="outline"
          onPress={() => router.replace('/(main)/events')}
          style={{ marginTop: space.lg }}
        />
      </Screen>
    );
  }

  const seats =
    event.seatsLeft <= 0 ? 'Full' : `${event.seatsLeft} seats left`;

  return (
    <>
      <Screen>
        <View style={styles.topBar}>
          <Pressable
            onPress={() => router.back()}
            accessibilityRole="button"
            accessibilityLabel="Back"
            hitSlop={12}
          >
            <Text variant="meta" color={colors.goldText}>
              Back
            </Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Text variant="label" color={colors.muted}>
            {longWhen(event.startsAt)}
          </Text>
          <Text variant="display" style={styles.title}>
            {event.title}
          </Text>
          <GoldRule width={56} style={styles.rule} />
          <Text variant="meta">
            {event.venue} · {seats}
          </Text>
        </View>

        <Text variant="body" style={styles.body}>
          {event.description}
        </Text>

        {vendors.length > 0 ? (
          <>
            <SectionHead title="Who is involved" />
            <Card>
              {vendors.map((vendor) => (
                <ListRow
                  key={vendor.id}
                  title={vendor.name}
                  subtitle={`${vendor.category} · introduced by the mosque`}
                  divider={vendor.id !== vendors[vendors.length - 1].id}
                />
              ))}
            </Card>
          </>
        ) : null}

        <View style={styles.actions}>
          <Button
            label={rsvpd ? 'You are on the list — cancel' : 'RSVP'}
            onPress={onRsvp}
            variant={rsvpd ? 'outline' : 'primary'}
          />
          <Button
            label="Ask about this event"
            variant="outline"
            onPress={() => setSheet(true)}
          />
        </View>

        <Text variant="meta" style={styles.footnote}>
          Questions are sent as one of four prepared messages, so the mosque can answer
          quickly and nothing needs moderating.
        </Text>
      </Screen>

      <Sheet
        visible={sheet}
        onClose={() => setSheet(false)}
        title="Ask the mosque"
        subtitle="Choose a message. The centre replies directly."
      >
        {listEventTemplates().map((template) => (
          <Pressable
            key={template}
            onPress={() => void send(template)}
            disabled={sending !== null}
            accessibilityRole="button"
            accessibilityLabel={template}
            style={({ pressed }) => [styles.template, pressed && styles.templatePressed]}
          >
            <Text variant="body" color={colors.ink}>
              {template}
            </Text>
            {sending === template ? (
              <Badge label="Sending" tone="pista" />
            ) : (
              <Text variant="chip" color={colors.goldText}>
                Send
              </Text>
            )}
          </Pressable>
        ))}
      </Sheet>
    </>
  );
}

const styles = StyleSheet.create({
  topBar: { paddingTop: space.sm, paddingBottom: space.md },
  hero: { paddingBottom: space.md },
  title: { marginTop: space.sm, fontSize: 26, lineHeight: 31 },
  rule: { marginTop: space.md },
  body: { marginTop: space.md },
  actions: { marginTop: space.xl, gap: space.md },
  footnote: { marginTop: space.lg, fontStyle: 'italic' },
  template: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.md,
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.md,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    marginBottom: space.sm + 2,
    minHeight: 52,
  },
  templatePressed: { opacity: 0.7 },
});
