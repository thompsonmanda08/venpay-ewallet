import { useIsFocused } from '@react-navigation/native';
import { router } from 'expo-router';
import { CameraOff, X } from 'lucide-react-native';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Camera,
  useCameraDevice,
  useCameraPermission,
  usePhotoOutput,
} from 'react-native-vision-camera';

import { DirectionalArrow } from '@/components/liveness/DirectionalArrow';
import { LivenessThumbnail } from '@/components/liveness/LivenessThumbnail';
import { OvalFrame } from '@/components/liveness/OvalFrame';
import { useLivenessDetection } from '@/hooks/useLivenessDetection';
import { useRegistrationStore } from '@/stores/registrationStore';
import { LivenessCaptures } from '@/types';

type PoseName = 'straight' | 'left' | 'right';

type PoseConfig = {
  name: PoseName;
  ringColour: string;
  arrow: 'left' | 'right' | 'none';
  tip: string;
};

const POSES: PoseConfig[] = [
  { name: 'straight', ringColour: '#ffffff', arrow: 'none', tip: 'Look straight ahead' },
  { name: 'left', ringColour: '#a78bfa', arrow: 'left', tip: 'Turn your head to the left' },
  { name: 'right', ringColour: '#34d399', arrow: 'right', tip: 'Turn your head to the right' },
];

type CaptureState = { straight: string | null; left: string | null; right: string | null };

export default function LivenessCheckScreen() {
  const isFocused = useIsFocused();
  const device = useCameraDevice('front');
  const { hasPermission, requestPermission } = useCameraPermission();
  const photoOutput = usePhotoOutput();
  const { setLivenessCaptures } = useRegistrationStore();

  const [permissionChecked, setPermissionChecked] = useState(false);
  const [currentPoseIndex, setCurrentPoseIndex] = useState(0);
  const [captures, setCaptures] = useState<CaptureState>({
    straight: null,
    left: null,
    right: null,
  });
  const [isCapturing, setIsCapturing] = useState(false);
  const [showManualButton, setShowManualButton] = useState(false);
  const [allCaptured, setAllCaptured] = useState(false);

  const flashOpacity = useSharedValue(0);
  const isCapturingRef = useRef(false);
  const currentPoseRef = useRef<PoseName>(POSES[0].name);

  const currentPose = POSES[currentPoseIndex];
  currentPoseRef.current = currentPose.name;

  // Request camera permission on mount
  useEffect(() => {
    if (!hasPermission) {
      requestPermission().finally(() => setPermissionChecked(true));
    } else {
      setPermissionChecked(true);
    }
  }, [hasPermission, requestPermission]);

  // 30s manual fallback per pose
  useEffect(() => {
    if (allCaptured) return undefined;
    setShowManualButton(false);
    const timer = setTimeout(() => setShowManualButton(true), 30_000);
    return () => clearTimeout(timer);
  }, [currentPoseIndex, allCaptured]);

  // Save to store + navigate when all 3 captured
  useEffect(() => {
    if (!allCaptured) return undefined;
    const { straight, left, right } = captures;
    if (!straight || !left || !right) return undefined;

    setLivenessCaptures({ straight, left, right } as LivenessCaptures);

    const timer = setTimeout(() => {
      router.push('/(auth)/id-document');
    }, 1200);
    return () => clearTimeout(timer);
  }, [allCaptured, captures, setLivenessCaptures]);

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
  }));

  const doCapture = useCallback(async () => {
    if (isCapturingRef.current) return;
    isCapturingRef.current = true;
    setIsCapturing(true);

    flashOpacity.value = withSequence(
      withTiming(1, { duration: 75 }),
      withTiming(0, { duration: 75 }),
    );

    try {
      const photo = await photoOutput.capturePhoto({}, {});
      const path = await photo.saveToTemporaryFileAsync();
      photo.dispose();

      const uri = `file://${path}`;
      const poseName = currentPoseRef.current;

      setCaptures((prev) => ({ ...prev, [poseName]: uri }));

      setTimeout(() => {
        setCurrentPoseIndex((prev) => {
          const next = prev + 1;
          if (next >= POSES.length) {
            setAllCaptured(true);
            return prev;
          }
          isCapturingRef.current = false;
          setIsCapturing(false);
          setShowManualButton(false);
          return next;
        });
      }, 600);
    } catch {
      isCapturingRef.current = false;
      setIsCapturing(false);
    }
  }, [photoOutput, flashOpacity]);

  const { frameProcessor } = useLivenessDetection({
    targetPose: currentPose.name,
    onPoseHeld: doCapture,
    holdFrames: 12,
  });

  if (!permissionChecked) {
    return <View style={styles.screen} />;
  }

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.blockedContainer}>
          <CameraOff size={48} color="#ffffff" />
          <Text style={styles.blockedTitle}>Camera access required</Text>
          <Text style={styles.blockedSubtitle}>
            We need camera access to verify your identity.
          </Text>
          <Pressable style={styles.settingsBtn} onPress={() => Linking.openSettings()}>
            <Text style={styles.settingsBtnText}>Open Settings</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.blockedContainer}>
          <Text style={styles.blockedSubtitle}>No front camera found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.screen}>
      {isFocused && (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isFocused && !allCaptured}
          outputs={[photoOutput, frameProcessor]}
          pixelFormat="yuv"
        />
      )}

      <View style={styles.overlay} />

      <Animated.View
        style={[StyleSheet.absoluteFill, styles.flashOverlay, flashStyle]}
        pointerEvents="none"
      />

      {allCaptured && (
        <View style={styles.successOverlay}>
          <Text style={styles.successCheck}>✓</Text>
          <Text style={styles.successText}>Liveness confirmed</Text>
        </View>
      )}

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        <View style={styles.topBar}>
          <Pressable onPress={() => router.back()} style={styles.closeBtn}>
            <X size={20} color="#ffffff" />
          </Pressable>
          <View style={styles.stepDots}>
            {[0, 1, 2].map((i) => (
              <View
                key={i}
                style={[styles.dot, i === 0 ? styles.dotActive : styles.dotInactive]}
              />
            ))}
          </View>
          <View style={styles.closeBtn} />
        </View>

        <Text style={styles.title}>Verify your identity</Text>
        <Text style={styles.subtitle}>Follow the on-screen instructions</Text>

        <View style={styles.ovalContainer}>
          <OvalFrame
            ringColour={currentPose.ringColour}
            scanning={!isCapturing && !allCaptured}
          />
          <DirectionalArrow direction={currentPose.arrow} />
        </View>

        <View style={styles.statusRow}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isCapturing ? currentPose.ringColour : '#ffffff' },
            ]}
          />
          <Text style={styles.statusText}>
            {isCapturing ? 'Capturing…' : 'Scanning…'}
          </Text>
        </View>

        <View style={styles.thumbnailRow}>
          {POSES.map((pose, i) => (
            <LivenessThumbnail key={pose.name} uri={captures[pose.name]} index={i} />
          ))}
        </View>

        {showManualButton && !isCapturing && !allCaptured && (
          <Pressable style={styles.manualBtn} onPress={doCapture}>
            <Text style={styles.manualBtnText}>Capture manually</Text>
          </Pressable>
        )}

        <View style={styles.tipCard}>
          <Text style={styles.tipText}>💡 {currentPose.tip}</Text>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0a0a0a' },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  flashOverlay: {
    backgroundColor: '#ffffff',
    zIndex: 10,
  },
  safeArea: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepDots: { flexDirection: 'row', gap: 6 },
  dot: { width: 8, height: 8, borderRadius: 4 },
  dotActive: { backgroundColor: '#ffffff' },
  dotInactive: { backgroundColor: 'rgba(255,255,255,0.3)' },
  title: {
    color: '#ffffff',
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 20,
  },
  subtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 24,
  },
  ovalContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 20,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },
  statusText: { color: '#ffffff', fontSize: 14 },
  thumbnailRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginTop: 20,
  },
  manualBtn: {
    alignSelf: 'center',
    marginTop: 16,
    paddingHorizontal: 24,
    paddingVertical: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 24,
  },
  manualBtnText: { color: '#ffffff', fontSize: 14 },
  tipCard: {
    marginHorizontal: 24,
    marginTop: 'auto',
    marginBottom: 16,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 12,
    padding: 16,
  },
  tipText: { color: '#ffffff', fontSize: 14, textAlign: 'center' },
  blockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  blockedTitle: {
    color: '#ffffff',
    fontSize: 20,
    fontWeight: '700',
    marginTop: 16,
    textAlign: 'center',
  },
  blockedSubtitle: {
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
    marginTop: 8,
    textAlign: 'center',
    marginBottom: 24,
  },
  settingsBtn: {
    backgroundColor: '#E7625D',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
  },
  settingsBtnText: { color: '#ffffff', fontSize: 16, fontWeight: '600' },
  successOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.8)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 20,
  },
  successCheck: { fontSize: 72, color: '#34d399' },
  successText: { color: '#ffffff', fontSize: 22, fontWeight: '700', marginTop: 16 },
});
