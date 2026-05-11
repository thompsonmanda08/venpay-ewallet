import { router } from 'expo-router';
import { ChevronRight, Search, Zap } from 'lucide-react-native';
import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTheme } from '@/components/providers/theme-provider';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { Eyebrow } from '@/components/ui/typography';
import { resolveBillerLogo } from '@/constants/images';
import { useBillers } from '@/services/biller-services';
import { cn } from '@/lib/utils';

export default function BillsScreen() {
  const { palette } = useTheme();
  const { data: billers, isLoading } = useBillers();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('all');

  const categories = useMemo(() => {
    const set = new Set<string>(['all']);
    billers?.forEach((b) => set.add(b.category));
    return Array.from(set);
  }, [billers]);

  const filtered = useMemo(() => {
    return (billers || []).filter((b) => {
      const matchesCategory = category === 'all' || b.category === category;
      const matchesSearch = b.name.toLowerCase().includes(query.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [billers, category, query]);

  return (
    <SafeAreaView
      className="flex-1 bg-background dark:bg-dark-background"
      edges={['top']}
    >
      <ScrollView
        contentContainerStyle={{ paddingBottom: 140 }}
        showsVerticalScrollIndicator={false}
      >
        <View className="px-6 pt-2 pb-4">
          <Eyebrow>Services</Eyebrow>
          <Text
            style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -0.5 }}
            className="mt-1 text-3xl text-foreground dark:text-dark-foreground"
          >
            Pay a bill.
          </Text>
          <Text
            style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
            className="mt-2 max-w-[280px] text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground"
          >
            Settle utilities, subscriptions, and tuition directly from your
            wallet.
          </Text>
        </View>

        <Animated.View
          entering={FadeInUp.duration(450)}
          className="px-6"
        >
          <Input
            leftIcon={<Search size={18} color={palette.mutedForeground} />}
            placeholder="Search for a biller…"
            value={query}
            onChangeText={setQuery}
          />
        </Animated.View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{
            paddingHorizontal: 24,
            paddingBottom: 12,
            gap: 8,
          }}
        >
          {categories.map((c) => {
            const active = category === c;
            return (
              <Pressable
                key={c}
                onPress={() => setCategory(c)}
                className={cn(
                  'rounded-full border px-4 py-2',
                  active
                    ? 'border-foreground bg-foreground dark:border-dark-foreground dark:bg-dark-foreground'
                    : 'border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated',
                )}
              >
                <Text
                  style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                  className={cn(
                    'text-xs capitalize',
                    active
                      ? 'text-background dark:text-dark-background'
                      : 'text-foreground/80 dark:text-dark-foreground/80',
                  )}
                >
                  {c === 'all' ? 'All' : c}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View className="px-6">
          {isLoading ? (
            <Spinner
              size={32}
              tone="muted"
              loadingText="Loading billers"
              classNames={{ base: 'py-16' }}
            />
          ) : filtered.length === 0 ? (
            <View className="rounded-3xl border border-border bg-elevated px-5 py-10 items-center dark:border-dark-border dark:bg-dark-elevated">
              <View className="mb-3 h-12 w-12 items-center justify-center rounded-full bg-surface dark:bg-dark-surface">
                <Zap size={20} color={palette.mutedForeground} />
              </View>
              <Text
                style={{ fontFamily: 'Fraunces_500Medium' }}
                className="text-lg text-foreground dark:text-dark-foreground"
              >
                Nothing matches
              </Text>
              <Text className="mt-1 text-sm text-muted-foreground dark:text-dark-muted-foreground">
                Try a different keyword or category.
              </Text>
            </View>
          ) : (
            <View>
              {filtered.map((biller, idx) => (
                <Animated.View
                  key={biller.id}
                  entering={FadeInUp.delay(idx * 40).duration(400)}
                >
                  <Pressable
                    onPress={() => router.push(`/bills/${biller.id}` as any)}
                    className={cn(
                      'flex-row items-center px-1 py-4',
                      idx !== filtered.length - 1
                        ? 'border-b border-hairline dark:border-dark-hairline'
                        : '',
                    )}
                  >
                    <View className="mr-4 h-12 w-12 items-center justify-center overflow-hidden rounded-2xl bg-surface dark:bg-dark-surface">
                      {(() => {
                        const localLogo = resolveBillerLogo(
                          biller.name,
                          biller.category,
                        );
                        if (localLogo) {
                          return (
                            <Image
                              source={localLogo}
                              style={{ width: 48, height: 48 }}
                              resizeMode="contain"
                            />
                          );
                        }
                        if (biller.logo) {
                          return (
                            <Image
                              source={{ uri: biller.logo }}
                              style={{ width: 48, height: 48 }}
                              resizeMode="cover"
                            />
                          );
                        }
                        return <Zap size={20} color={palette.primary} />;
                      })()}
                    </View>
                    <View className="flex-1">
                      <Text
                        style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                        className="text-base text-foreground dark:text-dark-foreground"
                      >
                        {biller.name}
                      </Text>
                      <Text
                        style={{ fontFamily: 'PlusJakartaSans_400Regular' }}
                        className="mt-0.5 text-xs text-muted-foreground dark:text-dark-muted-foreground"
                      >
                        {biller.category} · {biller.description}
                      </Text>
                    </View>
                    <ChevronRight size={18} color={palette.mutedForeground} />
                  </Pressable>
                </Animated.View>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
