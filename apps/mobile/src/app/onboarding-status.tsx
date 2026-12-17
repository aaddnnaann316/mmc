import { useCallback, useEffect, useMemo, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  VENDOR_LIMITS,
  approveSubmission,
  approveVendorMosque,
  declineVendorMosque,
  expressEventInterest,
  getSubmission,
  listCentres,
  listSeekingVendorEvents,
  listVendorEventInterests,
  listVendorMosqueRequests,
  requestMosque,
} from '@/data';
import type {
  Centre,
  OnboardingSubmission,
  VendorEventInterest,
  VendorMosqueRequest,
} from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Screen,
  Skeleton,
  Text,
  useToast,
} from '@/components/ui';
import { SectionHead } from '@/components/app/SectionHead';
import { StickyHeader } from '@/components/app/StickyHeader';

export default function OnboardingStatus() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const toast = useToast();

  const [submission, setSubmission] = useState<OnboardingSubmission | null>(null);
  const [centres, setCentres] = useState<Centre[]>([]);
  const [requests, setRequests] = useState<VendorMosqueRequest[]>([]);
  const [interests, setInterests] = useState<VendorEventInterest[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyCentre, setBusyCentre] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const sub = id ? (getSubmission(id) ?? null) : null;
    setSubmission(sub);
    setCentres(await listCentres());
    setRequests(listVendorMosqueRequests());
    setInterests(listVendorEventInterests());
    setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const centreName = useMemo(() => {
    const map = new Map(centres.map((centre) => [centre.id, centre.name]));
    return (centreId: string) => map.get(centreId) ?? centreId;
  }, [centres]);

  const approve = async () => {
    if (!submission) return;
    await approveSubmission(submission.id);
    setSubmission(getSubmission(submission.id) ?? null);
    toast.show('Approved.');
  };

  const requestMosqueDemo = async (centreId: string) => {
    setBusyCentre(centreId);
    await requestMosque(centreId);
    setRequests(listVendorMosqueRequests());
    setBusyCentre(null);
    toast.show('Request sent to the mosque.');
  };

  const approveNextMosque = async () => {
    const next = requests.find((item) => item.status === 'pending');
    if (!next) return;
    await approveVendorMosque(next.centreId);
    setRequests(listVendorMosqueRequests());
    toast.show(`Approved by ${centreName(next.centreId)}.`);
  };

  const declineNextMosque = async () => {
    const next = requests.find((item) => item.status === 'pending');
    if (!next) return;
    await declineVendorMosque(next.centreId);
    setRequests(listVendorMosqueRequests());
    toast.show('Declined — cooldown started.');
  };

  const sendEventInterest = async (eventId: string) => {
    await expressEventInterest(eventId);
    setInterests(listVendorEventInterests());
    toast.show('Interest sent to the mosque.');
  };

  if (loading) {
    return (
      <Screen>
        <Skeleton height={28} width={220} />
        <Skeleton height={140} radiusValue={15} style={{ marginTop: space.xl }} />
      </Screen>
    );
  }

  if (!submission) {
    return (
      <Screen>
        <EmptyState
          title="Submission not found"
          body="This submission is no longer available in this session."
          actionLabel="Back"
          onAction={() => router.replace('/')}
        />
      </Screen>
    );
  }

  const approved = submission.status === 'approved';
  const isVendor = submission.type === 'vendor';

  const pendingRequests = requests.filter((item) => item.status === 'pending');
  const approvedRequests = requests.filter((item) => item.status === 'approved');
  const approvedIds = approvedRequests.map((item) => item.centreId);

  const canRequestMore =
    pendingRequests.length < VENDOR_LIMITS.maxOpenRequests &&
    approvedRequests.length < VENDOR_LIMITS.maxApprovedMosques;

  const seekingEvents = isVendor ? listSeekingVendorEvents(approvedIds) : [];
  const activeInterests = interests.length;
  const eventCapReached = activeInterests >= VENDOR_LIMITS.maxActiveEventInterests;

  return (
    <Screen
      header={
        <StickyHeader text={isVendor ? 'Vendor submission' : 'Mosque submission'} />
      }
    >
      <Card goldEdge={approved} style={styles.card}>
        <View style={styles.cardHead}>
          <Text variant="label" color={approved ? colors.goldText : colors.locked}>
            {isVendor ? 'Vendor' : 'Mosque'}
          </Text>
          <Badge
            label={approved ? 'Approved' : 'Awaiting review'}
            tone={approved ? 'gold' : 'muted'}
          />
        </View>

        <Text variant="title" style={styles.name}>
          {submission.name}
        </Text>
        <Text variant="meta">
          {submission.subcategory} · {submission.city}
          {submission.zip ? ` (${submission.zip})` : ''}
        </Text>

        <View style={styles.detailList}>
          <Text variant="meta">
            {submission.contactName} · {submission.role}
          </Text>
          <Text variant="meta">{submission.email}</Text>
          {submission.website ? <Text variant="meta">{submission.website}</Text> : null}
        </View>

        {approved ? (
          <View style={styles.approvedRow}>
            <Ionicons name="checkmark-circle" size={15} color={colors.goldText} />
            <Text variant="meta" color={colors.ink}>
              Approved by {submission.approvedBy}
            </Text>
          </View>
        ) : null}
      </Card>

      {!approved ? (
        <>
          <Button
            label="Demo: simulate approval"
            onPress={() => void approve()}
            style={styles.demoButton}
          />
          <Text variant="meta" style={styles.demoNote}>
            Demo only — the platform would review this submission.
          </Text>
        </>
      ) : isVendor ? (
        <>
          <SectionHead title="Mosques you would like to serve" />
          <Text variant="meta" style={styles.capLine}>
            {pendingRequests.length} of {VENDOR_LIMITS.maxOpenRequests} open requests ·{' '}
            {approvedRequests.length} of {VENDOR_LIMITS.maxApprovedMosques} approved
          </Text>

          {centres.map((centre) => {
            const request = requests.find((item) => item.centreId === centre.id);
            const declinedAt = request?.declinedAt
              ? new Date(request.declinedAt).getTime()
              : null;
            const cooldownLeft = declinedAt
              ? declinedAt + VENDOR_LIMITS.declineCooldownMs - Date.now()
              : 0;

            return (
              <View key={centre.id} style={styles.row}>
                <View style={styles.rowMain}>
                  <Text variant="title" style={styles.rowTitle}>
                    {centre.name}
                  </Text>
                  <Text variant="meta">
                    {centre.city} · {centre.distanceMiles.toFixed(1)} mi
                  </Text>
                </View>

                {request?.status === 'pending' ? (
                  <Badge label="Requested" tone="pista" />
                ) : request?.status === 'approved' ? (
                  <Badge label="Approved" tone="gold" />
                ) : request?.status === 'declined' && cooldownLeft > 0 ? (
                  <Text variant="meta" style={styles.cooldown}>
                    Try again in {Math.ceil(cooldownLeft / 3600000)}h
                  </Text>
                ) : (
                  <Pressable
                    onPress={() => void requestMosqueDemo(centre.id)}
                    disabled={!canRequestMore || busyCentre === centre.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Request ${centre.name}`}
                    style={({ pressed }) => [
                      styles.requestBtn,
                      (!canRequestMore || busyCentre === centre.id) && styles.requestBtnDisabled,
                      pressed && styles.pressed,
                    ]}
                  >
                    <Text
                      variant="chip"
                      color={canRequestMore ? colors.goldText : colors.muted}
                    >
                      Request
                    </Text>
                  </Pressable>
                )}
              </View>
            );
          })}

          {!canRequestMore ? (
            <Text variant="meta" style={styles.capNote}>
              {approvedRequests.length >= VENDOR_LIMITS.maxApprovedMosques
                ? 'You have reached the maximum of 3 approved mosques.'
                : 'You have 5 open requests — wait for one to be answered.'}
            </Text>
          ) : null}

          {pendingRequests.length > 0 ? (
            <View style={styles.demoRow}>
              <Button
                label="Demo: mosque approves"
                onPress={() => void approveNextMosque()}
                style={styles.demoHalf}
              />
              <Button
                label="Demo: declines"
                variant="outline"
                onPress={() => void declineNextMosque()}
                style={styles.demoHalf}
              />
            </View>
          ) : null}

          <SectionHead title="Events seeking vendors" />
          {approvedRequests.length === 0 ? (
            <Text variant="meta" style={styles.capNote}>
              Once a mosque approves you, its events seeking vendors appear here.
            </Text>
          ) : seekingEvents.length === 0 ? (
            <Text variant="meta" style={styles.capNote}>
              No events are looking for vendors right now.
            </Text>
          ) : (
            seekingEvents.map((event) => {
              const interested = interests.some((item) => item.eventId === event.id);
              return (
                <View key={event.id} style={styles.row}>
                  <View style={styles.rowMain}>
                    <Text variant="title" style={styles.rowTitle}>
                      {event.title}
                    </Text>
                    <Text variant="meta">
                      {centreName(event.centreId)} ·{' '}
                      {new Date(event.startsAt).toLocaleDateString('en-US', {
                        day: 'numeric',
                        month: 'short',
                      })}
                    </Text>
                  </View>
                  {interested ? (
                    <Badge label="Interest sent" tone="gold" />
                  ) : (
                    <Pressable
                      onPress={() => void sendEventInterest(event.id)}
                      disabled={eventCapReached}
                      accessibilityRole="button"
                      accessibilityLabel={`I'm interested in ${event.title}`}
                      style={({ pressed }) => [
                        styles.requestBtn,
                        eventCapReached && styles.requestBtnDisabled,
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        variant="chip"
                        color={eventCapReached ? colors.muted : colors.goldText}
                      >
                        I’m interested
                      </Text>
                    </Pressable>
                  )}
                </View>
              );
            })
          )}
          <Text variant="meta" style={styles.capNote}>
            {activeInterests} of {VENDOR_LIMITS.maxActiveEventInterests} active event
            interests.
          </Text>
        </>
      ) : (
        <Text variant="meta" style={styles.capNote}>
          Your mosque is live. Members can now find and join it.
        </Text>
      )}

      <Button
        label="Back to start"
        variant="ghost"
        onPress={() => router.replace('/(auth)/welcome')}
        style={styles.doneButton}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: space.lg },
  cardHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  name: { fontSize: 18, marginBottom: 3 },
  detailList: { marginTop: space.md, gap: 3 },
  approvedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: space.md,
    paddingTop: space.md,
    borderTopWidth: hairline,
    borderTopColor: colors.cardMuted,
  },
  demoButton: { marginTop: space.lg },
  demoNote: { marginTop: space.sm, textAlign: 'center', fontStyle: 'italic' },
  capLine: { marginBottom: space.sm },
  capNote: { marginTop: space.sm },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
    marginBottom: space.sm + 2,
  },
  rowMain: { flex: 1 },
  rowTitle: { fontSize: 14.5 },
  requestBtn: {
    borderWidth: hairline,
    borderColor: colors.goldLine,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 6,
  },
  requestBtnDisabled: { borderColor: colors.border },
  pressed: { opacity: 0.7 },
  cooldown: { fontStyle: 'italic' },
  demoRow: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  demoHalf: { flex: 1 },
  doneButton: { marginTop: space.xxl },
});
