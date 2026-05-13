import { create } from 'zustand';

import { KycDocuments, LivenessCaptures } from '@/types';

type PersonalInfo = {
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  identification_no: string;
};

type RegistrationState = {
  personalInfo: PersonalInfo | null;
  livenessCaptures: LivenessCaptures | null;
  kycDocuments: KycDocuments | null;
  setPersonalInfo: (data: PersonalInfo) => void;
  setLivenessCaptures: (data: LivenessCaptures) => void;
  setKycDocuments: (data: KycDocuments) => void;
  reset: () => void;
};

export const useRegistrationStore = create<RegistrationState>((set) => ({
  personalInfo: null,
  livenessCaptures: null,
  kycDocuments: null,
  setPersonalInfo: (data) => set({ personalInfo: data }),
  setLivenessCaptures: (data) => set({ livenessCaptures: data }),
  setKycDocuments: (data) => set({ kycDocuments: data }),
  reset: () =>
    set({ personalInfo: null, livenessCaptures: null, kycDocuments: null }),
}));
