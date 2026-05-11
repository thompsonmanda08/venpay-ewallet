import { Biller, Transaction, Beneficiary, OnboardingStep } from '@/types';

export const mockOnboardingSteps: OnboardingStep[] = [
  {
    id: 1,
    title: 'Welcome to VenPay',
    description:
      'Your secure digital wallet for all financial transactions in Zambia',
    image:
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop',
  },
  {
    id: 2,
    title: 'Send & Receive Money',
    description:
      'Transfer money instantly to friends, family, and businesses across Zambia',
    image:
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?w=400&h=300&fit=crop',
  },
  {
    id: 3,
    title: 'Pay Bills Easily',
    description:
      'Pay your ZESCO, DSTV, water bills and more with just a few taps',
    image:
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=400&h=300&fit=crop',
  },
];

export const mockBillers: Biller[] = [
  {
    id: '1',
    name: 'ZESCO',
    category: 'Utilities',
    description: 'Electricity bill payments',
    logo: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=100&h=100&fit=crop',
    isActive: true,
    fields: [
      {
        name: 'accountNumber',
        label: 'Account Number',
        type: 'text',
        required: true,
        placeholder: 'Enter your ZESCO account number',
      },
      {
        name: 'amount',
        label: 'Amount (ZMW)',
        type: 'number',
        required: true,
        placeholder: '0.00',
      },
    ],
  },
  {
    id: '2',
    name: 'DSTV',
    category: 'Entertainment',
    description: 'Satellite TV subscriptions',
    logo: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=100&h=100&fit=crop',
    isActive: true,
    fields: [
      {
        name: 'smartcardNumber',
        label: 'Smartcard Number',
        type: 'text',
        required: true,
        placeholder: 'Enter your DSTV smartcard number',
      },
      {
        name: 'package',
        label: 'Package',
        type: 'select',
        required: true,
        options: [
          'DStv Premium',
          'DStv Compact Plus',
          'DStv Compact',
          'DStv Family',
          'DStv Access',
        ],
      },
    ],
  },
  {
    id: '3',
    name: 'Water Board',
    category: 'Utilities',
    description: 'Water and sewerage services',
    logo: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=100&h=100&fit=crop',
    isActive: true,
    fields: [
      {
        name: 'accountNumber',
        label: 'Account Number',
        type: 'text',
        required: true,
        placeholder: 'Enter your water account number',
      },
      {
        name: 'amount',
        label: 'Amount (ZMW)',
        type: 'number',
        required: true,
        placeholder: '0.00',
      },
    ],
  },
];

export const mockTransactions: Transaction[] = [
  {
    history_id: '1',
    wallet_id: 'wallet-001',
    transaction_type: 'transfer_in',
    transaction_category: 'credit',
    amount: '500.00',
    balance_before: '0.00',
    balance_after: '500.00',
    description: 'Money received from John Mwanza',
    status: 'completed',
    created_at: '2024-01-15T10:30:00Z',
    processed_at: '2024-01-15T10:30:00Z',
    reference_id: 'TXN001',
  },
  {
    history_id: '2',
    wallet_id: 'wallet-001',
    transaction_type: 'payment',
    transaction_category: 'debit',
    amount: '150.00',
    balance_before: '500.00',
    balance_after: '350.00',
    description: 'ZESCO Bill Payment',
    status: 'completed',
    created_at: '2024-01-14T14:20:00Z',
    processed_at: '2024-01-14T14:20:00Z',
    reference_id: 'TXN002',
  },
  {
    history_id: '3',
    wallet_id: 'wallet-001',
    transaction_type: 'transfer_out',
    transaction_category: 'debit',
    amount: '200.00',
    balance_before: '350.00',
    balance_after: '150.00',
    description: 'Money sent to Mary Banda',
    status: 'completed',
    created_at: '2024-01-13T09:15:00Z',
    processed_at: '2024-01-13T09:15:00Z',
    reference_id: 'TXN003',
  },
  {
    history_id: '4',
    wallet_id: 'wallet-001',
    transaction_type: 'deposit',
    transaction_category: 'credit',
    amount: '1000.00',
    balance_before: '150.00',
    balance_after: '1150.00',
    description: 'Wallet top-up via bank transfer',
    status: 'completed',
    created_at: '2024-01-12T16:45:00Z',
    processed_at: '2024-01-12T16:45:00Z',
    reference_id: 'TXN004',
  },
  {
    history_id: '5',
    wallet_id: 'wallet-001',
    transaction_type: 'payment',
    transaction_category: 'debit',
    amount: '89.99',
    balance_before: '1150.00',
    balance_after: '1060.01',
    description: 'DSTV Subscription',
    status: 'pending',
    created_at: '2024-01-11T11:30:00Z',
    processed_at: '2024-01-11T11:30:00Z',
    reference_id: 'TXN005',
  },
];

export const mockBeneficiaries: Beneficiary[] = [
  {
    id: '1',
    name: 'John Mwanza',
    accountNumber: '+260977123456',
    type: 'wallet',
    isFrequent: true,
  },
  {
    id: '2',
    name: 'Mary Banda',
    accountNumber: '1234567890',
    bankName: 'Zanaco Bank',
    type: 'bank',
    isFrequent: true,
  },
  {
    id: '3',
    name: 'Peter Phiri',
    accountNumber: '+260966987654',
    type: 'wallet',
    isFrequent: false,
  },
];
