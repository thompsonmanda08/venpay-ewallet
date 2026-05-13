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

let u = {
  account_locked_until: null,
  created_at: '2025-08-12T10:10:20.82499Z',
  email: 'thompsonmanda08+1@gmail.com',
  failed_login_attempts: 0,
  first_name: 'Tommy',
  identification_no: '348653/66/1',
  is_active: false,
  is_email_verified: false,
  is_locked_out: false,
  is_phone_verified: false,
  kyc_status: 'pending',
  last_login: null,
  last_name: 'Manda',
  phone: '0976552560',
  profile_image_url: null,
  updated_at: '2025-08-12T10:10:20.82499Z',
  user_id: '1d27ebed-4656-45dc-95c4-bf3d6a09854f',
};

export type User = {
  // id: string;
  user_id?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  identification_no: string;
  profile_picture?: string;
  isVerified?: boolean;
  is_locked_out?: boolean;
  is_phone_verified?: boolean;
  kyc_status?: string;
  createdAt?: string;
};

export type Transaction = {
  amount: string;
  balance_after: string;
  balance_before: string;
  created_at: string; // ISO 8601 date string
  description: string;
  history_id: string;
  processed_at: string; // ISO 8601 date string
  reference_id: string;
  status: 'completed' | 'pending' | 'failed'; // assuming other possible statuses
  transaction_category: 'credit' | 'debit';
  transaction_type:
    | 'deposit'
    | 'withdrawal'
    | 'transfer_in'
    | 'transfer_out'
    | 'payment'
    | 'refund'
    | 'top_up'
    | 'fees';
  wallet_id: string;
};

export type Beneficiary = {
  id: string;
  name: string;
  accountNumber: string;
  bankName?: string;
  phone?: string;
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
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  identification_no: string;
  frontAttachment?: string;
  backAttachment?: string;
  password: string;
  confirmPassword: string;
};

export type LoginData = {
  phone: string;
  password: string;
};

export type OptionItem = {
  id: string | number;
  name: string;
  label?: string;
  value?: string;
  [x: string]: unknown;
};

export type FileRecord = {
  id: string;
  collection_id: string;
  record_id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  url: string;
  created_at: string;
};

export type KycDocumentType = 'national_id' | 'passport';

export type LivenessCaptures = {
  straight: string;
  left: string;
  right: string;
};

export type KycDocuments = {
  type: KycDocumentType;
  frontImage: string;
  backImage: string | null;
};
