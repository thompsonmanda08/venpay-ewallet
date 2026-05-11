import { Redirect, router } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { Pressable, ScrollView, Share, Text, View } from 'react-native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppBar from '@/components/ui/appbar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Eyebrow, Money } from '@/components/ui/typography';
import { useTheme } from '@/components/providers/theme-provider';
import { useWalletStore } from '@/stores/walletStore';

const INFLOW = new Set(['deposit', 'transfer_in', 'top_up', 'refund']);

const TYPE_LABEL: Record<string, string> = {
  deposit: 'Amount deposited',
  withdrawal: 'Amount withdrawn',
  transfer_in: 'Amount received',
  transfer_out: 'Amount sent',
  payment: 'Amount paid',
  refund: 'Amount refunded',
  top_up: 'Top up',
  fees: 'Fees charged',
};

export default function TransactionDetailScreen() {
  const { selectedTransaction, setSelectedTransaction } = useWalletStore();
  const { palette } = useTheme();

  useEffect(() => {
    return () => setSelectedTransaction(null);
  }, []);

  if (!selectedTransaction) {
    return <Redirect href="/(tabs)/history" />;
  }

  const isInflow = INFLOW.has(selectedTransaction.transaction_type);
  const signedAmount = isInflow
    ? Math.abs(parseFloat(selectedTransaction.amount))
    : -Math.abs(parseFloat(selectedTransaction.amount));

  const handleShare = async () => {
    try {
      await Share.share({
        message: `VenPay Receipt\n\nAmount: ZMW ${Math.abs(parseFloat(selectedTransaction.amount)).toFixed(2)}\n${selectedTransaction.description}\nRef: ${selectedTransaction.reference_id}\nDate: ${new Date(selectedTransaction.processed_at).toLocaleString()}`,
      });
    } catch (error) {
      console.error('Share error', error);
    }
  };

  const formatLongDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background" edges={['top']}>
      <AppBar
        showBack
        title="Receipt"
        eyebrow="Transaction · Detail"
        rightIcon={Share2}
        onRightIconPress={handleShare}
      />

      <ScrollView
        contentContainerStyle={{ padding: 24, paddingBottom: 80 }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View entering={FadeInUp.duration(450)}>
          <Card
            variant="elevated"
            className="items-center border border-border py-8 dark:border-dark-border"
          >
            <Eyebrow>
              {TYPE_LABEL[selectedTransaction.transaction_type] ?? 'Amount'}
            </Eyebrow>
            <View className="mt-4">
              <Money value={signedAmount} size="hero" showSign />
            </View>
            <View className="mt-4">
              <Badge text={selectedTransaction.status} />
            </View>
          </Card>
        </Animated.View>

        <Animated.View
          entering={FadeInUp.delay(120).duration(450)}
          className="mt-4"
        >
          <Card variant="elevated" className="border border-border dark:border-dark-border">
            <Eyebrow>Details</Eyebrow>
            <View className="mt-4 gap-4">
              <Field label="Description" value={selectedTransaction.description} />
              <Field
                label="Reference"
                value={selectedTransaction.reference_id}
                mono
              />
              <Field
                label="Wallet"
                value={selectedTransaction.wallet_id}
                mono
              />
              <Field
                label="Balance after"
                value={`ZMW ${parseFloat(selectedTransaction.balance_after).toFixed(2)}`}
              />
              <Field
                label="Processed"
                value={formatLongDate(
                  selectedTransaction.processed_at || selectedTransaction.created_at,
                )}
              />
            </View>
          </Card>
        </Animated.View>

        <View className="mt-6 gap-3">
          <Button
            variant="primary"
            size="lg"
            leftIcon={<Share2 size={16} color={palette.background} />}
            onPress={handleShare}
          >
            Share receipt
          </Button>
          <Button variant="outline" onPress={() => router.back()}>
            Done
          </Button>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const Field = ({
  label,
  value,
  mono,
}: {
  label: string;
  value?: string;
  mono?: boolean;
}) => (
  <View>
    <Text
      style={{ fontFamily: 'PlusJakartaSans_500Medium' }}
      className="text-[11px] uppercase tracking-widest text-muted-foreground dark:text-dark-muted-foreground"
    >
      {label}
    </Text>
    <Text
      style={{
        fontFamily: mono ? 'JetBrainsMono_500Medium' : 'PlusJakartaSans_500Medium',
      }}
      className="mt-1 text-sm text-foreground dark:text-dark-foreground"
    >
      {value || '—'}
    </Text>
  </View>
);
