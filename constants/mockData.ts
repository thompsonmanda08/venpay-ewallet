import { Biller, Transaction, Beneficiary, OnboardingStep } from '@/types';

export const mockOnboardingSteps: OnboardingStep[] = [
  {
    id: 1,
    title: 'Welcome to ZeWallet',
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
    id: '1',
    type: 'receive',
    amount: 500.0,
    currency: 'ZMW',
    description: 'Money received from John Mwanza',
    sender: 'John Mwanza',
    status: 'completed',
    date: '2024-01-15T10:30:00Z',
    reference: 'TXN001',
    category: 'Transfer',
  },
  {
    id: '2',
    type: 'bill_payment',
    amount: -150.0,
    currency: 'ZMW',
    description: 'ZESCO Bill Payment',
    status: 'completed',
    date: '2024-01-14T14:20:00Z',
    reference: 'TXN002',
    category: 'Utilities',
  },
  {
    id: '3',
    type: 'send',
    amount: -200.0,
    currency: 'ZMW',
    description: 'Money sent to Mary Banda',
    recipient: 'Mary Banda',
    status: 'completed',
    date: '2024-01-13T09:15:00Z',
    reference: 'TXN003',
    category: 'Transfer',
  },
  {
    id: '4',
    type: 'deposit',
    amount: 1000.0,
    currency: 'ZMW',
    description: 'Wallet top-up via bank transfer',
    status: 'completed',
    date: '2024-01-12T16:45:00Z',
    reference: 'TXN004',
    category: 'Deposit',
  },
  {
    id: '5',
    type: 'bill_payment',
    amount: -89.99,
    currency: 'ZMW',
    description: 'DSTV Subscription',
    status: 'pending',
    date: '2024-01-11T11:30:00Z',
    reference: 'TXN005',
    category: 'Entertainment',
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
