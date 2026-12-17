import { useCallback, useEffect, useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, View } from 'react-native';
import {
  getMemberById,
  listIntroRequests,
  listShortlistedIds,
  respondToIntro,
} from '@/data';
import type { IntroRequest } from '@/data/types';
import { colors, hairline, radius, space } from '@/design/tokens';
import {
  Badge,
  EmptyState,
  Screen,
  SkeletonList,
  Text,
  useToast,
} from '@/components/ui';
import { SectionHead } from '@/components/app/SectionHead';
import { StickyHeader } from '@/components/app/StickyHeader';

type Tab = 'sent' | 'received' | 'mutual' | 'shortlist';

const TABS: { id: Tab; label: string }[] = [
  { id: 'sent', label: 'Sent' },
  { id: 'received', label: 'Received' },
  { id: 'mutual', label: 'Mutual' },
  { id: 'shortlist', label: 'Shortlist' },
];

function nameOf(memberId: string): string {
  const member = getMemberById(memberId);
  return member ? `${member.displayName}, ${member.age}` : 'Member';
}

export default function Interests() {
  const toast = useToast();
  const [tab, setTab] = useState<Tab>('received');
  const [requests, setRequests] = useState<IntroRequest[]>([]);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(() => {
    setRequests(listIntroRequests());
    setShortlist(listShortlistedIds());
  }, []);

  useEffect(() => {
    refresh();
    const timer = setTimeout(() => setLoading(false), 260);
    return () => clearTimeout(timer);
  }, [refresh]);

  const respond = async (request: IntroRequest, accept: boolean) => {
    await respondToIntro(request.id, accept);
    refresh();
    toast.show(
      accept
        ? 'Both agreed — your mosque has been notified.'
        : 'Declined. They will not be told who declined.',
    );
  };

  const sent = requests.filter((item) => item.direction === 'sent');
  const received = requests.filter(
    (item) => item.direction === 'received' && item.status === 'awaiting',
  );
  const mutual = requests.filter((item) => item.status === 'mutual');

  return (
    <Screen header={<StickyHeader text="My interests" />}>
      <View style={styles.tabs}>
        {TABS.map((item) => {
          const active = tab === item.id;
          return (
            <Pressable
              key={item.id}
              onPress={() => setTab(item.id)}
              accessibilityRole="tab"
              accessibilityState={{ selected: active }}
              accessibilityLabel={item.label}
              style={[styles.tab, active && styles.tabActive]}
            >
              <Text variant="chip" color={active ? colors.goldText : colors.muted}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {loading ? (
        <SkeletonList rows={2} />
      ) : tab === 'received' ? (
        received.length === 0 ? (
          <EmptyState
            title="No new requests"
            body="When someone would like an introduction, their request appears here."
          />
        ) : (
          <>
            <SectionHead title="Waiting for your answer" />
            {received.map((request) => (
              <View key={request.id} style={styles.card}>
                <Text variant="title" style={styles.name}>
                  {nameOf(request.memberId)}
                </Text>
                <Text variant="body" style={styles.template}>
                  “{request.template}”
                </Text>
                <View style={styles.actionsRow}>
                  <Pressable
                    onPress={() => void respond(request, true)}
                    accessibilityRole="button"
                    accessibilityLabel={`Accept request from ${nameOf(request.memberId)}`}
                    style={[styles.action, styles.actionPrimary]}
                  >
                    <Text variant="chip" color={colors.onPrimary}>
                      Accept
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => void respond(request, false)}
                    accessibilityRole="button"
                    accessibilityLabel={`Decline request from ${nameOf(request.memberId)}`}
                    style={styles.action}
                  >
                    <Text variant="chip" color={colors.muted}>
                      Decline
                    </Text>
                  </Pressable>
                </View>
              </View>
            ))}
          </>
        )
      ) : tab === 'sent' ? (
        sent.length === 0 ? (
          <EmptyState
            title="Nothing sent yet"
            body="Requests you send from the Marriage tab appear here."
          />
        ) : (
          <>
            <SectionHead title="Requests you sent" />
            {sent.map((request) => (
              <View key={request.id} style={styles.card}>
                <View style={styles.rowTop}>
                  <Text variant="title" style={styles.name}>
                    {nameOf(request.memberId)}
                  </Text>
                  <Badge
                    label={
                      request.status === 'mutual'
                        ? 'Mutual'
                        : request.status === 'declined'
                          ? 'Declined'
                          : 'Awaiting'
                    }
                    tone={
                      request.status === 'mutual'
                        ? 'gold'
                        : request.status === 'declined'
                          ? 'muted'
                          : 'pista'
                    }
                  />
                </View>
                <Text variant="meta" style={styles.template}>
                  “{request.template}”
                </Text>
              </View>
            ))}
          </>
        )
      ) : tab === 'mutual' ? (
        mutual.length === 0 ? (
          <EmptyState
            title="No mutual introductions yet"
            body="When both of you agree, the introduction appears here — and your mosque is notified."
          />
        ) : (
          <>
            <SectionHead title="Both agreed" />
            {mutual.map((request) => (
              <View key={request.id} style={styles.card}>
                <View style={styles.rowTop}>
                  <Text variant="title" style={styles.name}>
                    {nameOf(request.memberId)}
                  </Text>
                  <Ionicons name="checkmark-circle" size={16} color={colors.goldText} />
                </View>
                <Text variant="meta">
                  Both agreed — your mosque has been notified. Photos are visible now.
                </Text>
              </View>
            ))}
          </>
        )
      ) : shortlist.length === 0 ? (
        <EmptyState
          title="Shortlist is empty"
          body="Use the bookmark on a profile to save it for later."
        />
      ) : (
        <>
          <SectionHead title="Saved for later" />
          {shortlist.map((memberId) => (
            <View key={memberId} style={styles.card}>
              <Text variant="title" style={styles.name}>
                {nameOf(memberId)}
              </Text>
            </View>
          ))}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  tabs: {
    flexDirection: 'row',
    gap: 6,
    marginTop: space.lg,
    marginBottom: space.sm,
    flexWrap: 'wrap',
  },
  tab: {
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: space.md,
    paddingVertical: 7,
  },
  tabActive: { borderColor: colors.goldMid, backgroundColor: colors.goldWash },
  card: {
    backgroundColor: colors.card,
    borderWidth: hairline,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: space.lg,
    marginBottom: space.sm + 2,
    gap: space.sm,
  },
  rowTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  name: { fontSize: 15 },
  template: { fontStyle: 'italic' },
  actionsRow: { flexDirection: 'row', gap: space.sm, marginTop: space.xs },
  action: {
    borderWidth: hairline,
    borderColor: colors.border,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: space.lg,
    paddingVertical: 7,
  },
  actionPrimary: { backgroundColor: colors.primary, borderColor: colors.primary },
});
