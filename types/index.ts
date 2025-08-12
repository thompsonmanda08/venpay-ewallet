export type APIResponse = {
  success: boolean;
  message: string;
  data: any;
  status: number;
  [x: string]: unknown;
};

export type ErrorState = {
  status: boolean;
  message: string;
  type?: 'error' | 'success' | 'info' | 'warning';
  [x: string]: unknown;
};

export type User = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  phone?: string;
  nrcNumber: string;
  profileImage?: string;
  address?: string;
  dateOfBirth?: string;
  isVerified: boolean;
  createdAt?: string;
};

export type Transaction = {
  id: string;
  type: 'send' | 'receive' | 'deposit' | 'withdraw' | 'bill_payment';
  amount: number;
  currency: string;
  description: string;
  recipient?: string;
  sender?: string;
  status: 'pending' | 'completed' | 'failed';
  date: string;
  reference: string;
  category?: string;
};

export type Beneficiary = {
  id: string;
  name: string;
  accountNumber: string;
  bankName?: string;
  mobileNumber?: string;
  type: 'bank' | 'wallet';
  isFrequent: boolean;
};

export type Biller = {
  id: string;
  name: string;
  category: string;
  description: string;
  logo: string;
  fields: BillerField[];
  isActive: boolean;
};

export type BillerField = {
  name: string;
  label: string;
  type: 'text' | 'number' | 'select';
  required: boolean;
  options?: string[];
  placeholder?: string;
};

export type WalletBalance = {
  actual?: number;
  available: number;
  pending: number;
  currency?: string;
  lastUpdated?: string;
};

export type AuthState = {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  token: string | null;
};

export type OnboardingStep = {
  id: number;
  title: string;
  description: string;
  image: string;
};

export type RegistrationData = {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber: string;
  nrcNumber: string;
  frontAttachment?: string;
  backAttachment?: string;
  password: string;
  confirmPassword: string;
};

export type LoginData = {
  mobileNumber: string;
  password: string;
};

export type OptionItem = {
  id: string | number;
  name: string;
  label?: string;
  value?: string;
  [x: string]: unknown;
};
