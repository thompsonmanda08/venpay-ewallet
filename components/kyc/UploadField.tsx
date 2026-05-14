import { Camera, CheckCircle, Image as ImageIcon, X } from 'lucide-react-native';
import React, { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  ImagePickerResponse,
  launchCamera,
  launchImageLibrary,
  MediaType,
} from 'react-native-image-picker';

const ALLOWED_MIME = ['image/jpeg', 'image/png', 'image/heic'];
const PICKER_OPTIONS = { mediaType: 'photo' as MediaType };

interface UploadFieldProps {
  label: string;
  value: string | null;
  onChange: (uri: string) => void;
  onClear: () => void;
  error?: string;
}

export function UploadField({ label, value, onChange, onClear, error }: UploadFieldProps) {
  const [validationError, setValidationError] = useState<string | undefined>(undefined);

  const displayError = error ?? validationError;

  function handleResponse(response: ImagePickerResponse) {
    if (response.didCancel || response.errorCode) return;
    const asset = response.assets?.[0];
    if (!asset?.uri) return;

    const fileSize = asset.fileSize ?? 0;
    const mime = asset.type ?? '';

    if (fileSize < 200_000) {
      setValidationError('File too small — use original document');
      return;
    }
    if (fileSize > 10_000_000) {
      setValidationError('File too large (max 10MB)');
      return;
    }
    if (!ALLOWED_MIME.includes(mime)) {
      setValidationError('Use JPEG, PNG, or HEIC');
      return;
    }

    setValidationError(undefined);
    onChange(asset.uri);
  }

  if (value) {
    return (
      <View style={styles.filledContainer}>
        <Text style={styles.label}>{label}</Text>
        <View style={styles.previewBox}>
          <Image source={{ uri: value }} style={styles.preview} resizeMode="cover" />
          <Pressable style={styles.clearBtn} onPress={onClear} hitSlop={8}>
            <X size={14} color="#ffffff" />
          </Pressable>
          <View style={styles.checkBadge}>
            <CheckCircle size={18} color="#34d399" fill="#ffffff" />
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.emptyContainer}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.dashedBox, displayError ? styles.dashedBoxError : undefined]}>
        <ImageIcon size={28} color="#9ca3af" />
        <Text style={styles.dashedLabel}>{label}</Text>
        <View style={styles.buttonRow}>
          <Pressable
            style={styles.pickerBtn}
            onPress={() => launchCamera(PICKER_OPTIONS, handleResponse)}
          >
            <Camera size={16} color="#E7625D" />
            <Text style={styles.pickerBtnText}>Camera</Text>
          </Pressable>
          <Pressable
            style={styles.pickerBtn}
            onPress={() => launchImageLibrary(PICKER_OPTIONS, handleResponse)}
          >
            <ImageIcon size={16} color="#E7625D" />
            <Text style={styles.pickerBtnText}>Gallery</Text>
          </Pressable>
        </View>
      </View>
      {displayError ? (
        <Text style={styles.errorText}>{displayError}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  emptyContainer: { marginBottom: 16 },
  filledContainer: { marginBottom: 16 },
  label: { fontSize: 13, fontWeight: '600', color: '#6b7280', marginBottom: 8 },
  dashedBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 24,
    alignItems: 'center',
    gap: 8,
  },
  dashedBoxError: { borderColor: '#ef4444' },
  dashedLabel: { fontSize: 14, color: '#9ca3af' },
  buttonRow: { flexDirection: 'row', gap: 12, marginTop: 8 },
  pickerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E7625D',
  },
  pickerBtnText: { color: '#E7625D', fontSize: 14, fontWeight: '600' },
  previewBox: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    overflow: 'hidden',
    position: 'relative',
  },
  preview: { width: '100%', height: '100%' },
  clearBtn: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkBadge: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: '#ffffff',
    borderRadius: 12,
  },
  errorText: { color: '#ef4444', fontSize: 12, marginTop: 4 },
});
