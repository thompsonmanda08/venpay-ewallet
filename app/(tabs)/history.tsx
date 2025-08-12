import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { Search, Download } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { Card } from '@/components/ui/card';
import { TransactionItem } from '@/components/TransactionItem';
import { Spinner } from '@/components/ui/spinner';
import { useTransactions } from '@/services/transaction-services';

export default function HistoryScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const { data: transactions, isLoading } = useTransactions();

  const filters = [
    { key: 'all', label: 'All' },
    { key: 'send', label: 'Sent' },
    { key: 'receive', label: 'Received' },
    { key: 'bill_payment', label: 'Bills' },
    { key: 'deposit', label: 'Deposits' },
  ];

  const filteredTransactions = transactions?.filter((transaction: any) => {
    const matchesSearch = transaction.description
      .toLowerCase()
      .includes(searchQuery.toLowerCase());
    const matchesFilter =
      selectedFilter === 'all' || transaction.type === selectedFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.gray[50] }}>
      {/* Header */}
      <View
        style={{
          backgroundColor: colors.white,
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: colors.gray[200],
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
          }}
        >
          <Text
            style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: colors.gray[900],
            }}
          >
            Transaction History
          </Text>
          <TouchableOpacity
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: colors.gray[100],
            }}
          >
            <Download size={20} color={colors.gray[600]} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.gray[100],
            borderRadius: 8,
            paddingHorizontal: 12,
            marginBottom: 16,
          }}
        >
          <Search size={20} color={colors.gray[500]} />
          <TextInput
            style={{
              flex: 1,
              paddingVertical: 12,
              paddingHorizontal: 8,
              fontSize: 16,
              color: colors.gray[900],
            }}
            placeholder="Search transactions..."
            placeholderTextColor={colors.gray[500]}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>

        {/* Filter Tabs */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8 }}
        >
          {filters.map((filter) => (
            <TouchableOpacity
              key={filter.key}
              onPress={() => setSelectedFilter(filter.key)}
              style={{
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor:
                  selectedFilter === filter.key
                    ? colors.primary[500]
                    : colors.gray[200],
              }}
            >
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '500',
                  color:
                    selectedFilter === filter.key
                      ? colors.white
                      : colors.gray[700],
                }}
              >
                {filter.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 20 }}>
        {isLoading ? (
          <Spinner size={'large'} />
        ) : filteredTransactions && filteredTransactions.length > 0 ? (
          <>
            <Text
              style={{
                fontSize: 14,
                color: colors.gray[600],
                marginBottom: 16,
              }}
            >
              {filteredTransactions.length} transaction
              {filteredTransactions.length !== 1 ? 's' : ''} found
            </Text>
            {filteredTransactions.map((transaction: any) => {
              const transactionId = String(transaction.id);

              return (
                <TransactionItem
                  key={transactionId}
                  transaction={transaction}
                  onPress={() =>
                    router.push({
                      pathname: '/transaction/[id]',
                      params: { id: transactionId },
                    })
                  }
                />
              );
            })}
          </>
        ) : (
          <Card>
            <Text
              style={{
                textAlign: 'center',
                color: colors.gray[500],
                fontSize: 16,
                paddingVertical: 40,
              }}
            >
              {searchQuery || selectedFilter !== 'all'
                ? 'No transactions match your search'
                : 'No transactions yet'}
            </Text>
          </Card>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
