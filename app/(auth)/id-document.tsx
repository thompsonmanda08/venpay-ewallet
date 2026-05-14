import { router } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { UploadField } from '@/components/kyc/UploadField';
import { Button } from '@/components/ui/button';
import { useRegistrationStore } from '@/stores/registrationStore';
import { KycDocumentType } from '@/types';

const DOC_TYPES: { id: KycDocumentType; label: string; icon: string; hint: string }[] = [
  { id: 'national_id', label: 'National ID', icon: '🪪', hint: 'Front + Back' },
  { id: 'passport', label: 'Passport', icon: '📘', hint: 'Photo page only' },
];

const TIPS = [
  'Use the original document, not a photocopy',
  'All 4 corners must be visible',
  'Avoid glare, blur, and shadows',
];

export default function IdDocumentScreen() {
  const { setKycDocuments } = useRegistrationStore();

  const [docType, setDocType] = useState<KycDocumentType>('national_id');
  const [frontImage, setFrontImage] = useState<string | null>(null);
  const [backImage, setBackImage] = useState<string | null>(null);
  const [tipsExpanded, setTipsExpanded] = useState(false);

  const isValid =
    frontImage !== null &&
    (docType === 'passport' || backImage !== null);

  function handleContinue() {
    if (!frontImage) return;
    setKycDocuments({ type: docType, frontImage, backImage });
    router.push('/(auth)/register-password' as any);
  }

  function handleDocTypeChange(type: KycDocumentType) {
    setDocType(type);
    setFrontImage(null);
    setBackImage(null);
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <ChevronLeft size={20} color="#1F1611" />
        </Pressable>
        <Text style={styles.headerTitle}>Upload your ID</Text>
        <View style={styles.stepDots}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={[styles.dot, i === 1 ? styles.dotActive : styles.dotInactive]}
            />
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.sectionLabel}>Document type</Text>
        <View style={styles.docTypeRow}>
          {DOC_TYPES.map((dt) => (
            <Pressable
              key={dt.id}
              style={[
                styles.docTypeCard,
                docType === dt.id && styles.docTypeCardSelected,
              ]}
              onPress={() => handleDocTypeChange(dt.id)}
            >
              <Text style={styles.docTypeIcon}>{dt.icon}</Text>
              <Text
                style={[
                  styles.docTypeLabel,
                  docType === dt.id && styles.docTypeLabelSelected,
                ]}
              >
                {dt.label}
              </Text>
              <Text style={styles.docTypeHint}>{dt.hint}</Text>
            </Pressable>
          ))}
        </View>

        <View style={styles.uploadSection}>
          <UploadField
            label={docType === 'passport' ? 'Passport photo page' : 'Front of ID'}
            value={frontImage}
            onChange={setFrontImage}
            onClear={() => setFrontImage(null)}
          />
          {docType === 'national_id' && (
            <UploadField
              label="Back of ID"
              value={backImage}
              onChange={setBackImage}
              onClear={() => setBackImage(null)}
            />
          )}
        </View>

        <Pressable
          style={styles.tipsHeader}
          onPress={() => setTipsExpanded((v) => !v)}
        >
          <Text style={styles.tipsHeaderText}>
            {tipsExpanded ? '▾' : '▸'} ⓘ Document tips
          </Text>
        </Pressable>
        {tipsExpanded && (
          <View style={styles.tipsList}>
            {TIPS.map((tip) => (
              <Text key={tip} style={styles.tipItem}>
                • {tip}
              </Text>
            ))}
          </View>
        )}

        <Button
          variant="primary"
          size="lg"
          className="mt-6"
          onPress={handleContinue}
          disabled={!isValid}
        >
          Continue
        </Button>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF6F0' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E5D9C7',
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E5D9C7',
    backgroundColor: '#ffffff',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
    color: '#1F1611',
    marginLeft: 12,
  },
  stepDots: { flexDirection: 'row', gap: 5 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  dotActive: { backgroundColor: '#E7625D' },
  dotInactive: { backgroundColor: '#E5D9C7' },
  scroll: { padding: 20, paddingBottom: 48 },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#776A5E',
    marginBottom: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  docTypeRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  docTypeCard: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#E5D9C7',
    backgroundColor: '#ffffff',
    padding: 16,
    alignItems: 'center',
    gap: 4,
  },
  docTypeCardSelected: {
    borderColor: '#E7625D',
    backgroundColor: 'rgba(231,98,93,0.06)',
  },
  docTypeIcon: { fontSize: 28 },
  docTypeLabel: { fontSize: 14, fontWeight: '700', color: '#1F1611' },
  docTypeLabelSelected: { color: '#E7625D' },
  docTypeHint: { fontSize: 11, color: '#776A5E', textAlign: 'center' },
  uploadSection: { marginBottom: 8 },
  tipsHeader: { paddingVertical: 12 },
  tipsHeaderText: { fontSize: 14, fontWeight: '600', color: '#776A5E' },
  tipsList: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    padding: 16,
    gap: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E5D9C7',
  },
  tipItem: { fontSize: 13, color: '#776A5E', lineHeight: 20 },
});
