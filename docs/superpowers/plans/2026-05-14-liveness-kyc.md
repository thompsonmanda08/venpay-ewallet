# Liveness Check + KYC Document Upload Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add liveness check (3-pose face capture) and ID document upload screens between personal info and password steps in the registration flow, uploading all KYC images to `/api/v1/files/kyc_documents` before registering the user.

**Architecture:** Split the existing 2-step `register.tsx` into 4 route files. A new Zustand `registrationStore` holds data across screens. The final `register-password.tsx` screen uploads all images in parallel then calls the existing `authStore.register()`.

**Tech Stack:** Expo Router, react-native-vision-camera v5, react-native-vision-camera-face-detector, react-native-reanimated v4, react-native-svg, react-native-image-picker, Zustand, NativeWind/Tailwind, lucide-react-native.

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `types/index.ts` | modify | Add `FileRecord`, `KycDocumentType`, `LivenessCaptures`, `KycDocuments` |
| `stores/registrationStore.ts` | create | Cross-screen registration state |
| `services/file-services.ts` | create | `uploadKycDocument()` multipart POST |
| `components/liveness/LivenessThumbnail.tsx` | create | Single thumbnail slot (empty/filled) |
| `components/liveness/OvalFrame.tsx` | create | SVG oval ring + animated scan line |
| `components/liveness/DirectionalArrow.tsx` | create | Pulsing left/right arrow |
| `hooks/useLivenessDetection.ts` | create | Frame processor + pose hold detection |
| `app/(auth)/liveness-check.tsx` | create | Full-screen 3-pose liveness capture |
| `components/kyc/UploadField.tsx` | create | Camera/gallery upload with validation |
| `app/(auth)/id-document.tsx` | create | NRC/passport document upload screen |
| `app/(auth)/register-password.tsx` | create | Password form + parallel upload + register |
| `app/(auth)/register.tsx` | modify | Strip step 2, navigate to liveness |

---

## Task 1: Install dependency + add KYC types

**Files:**
- Install: `react-native-image-picker`
- Modify: `types/index.ts`

- [ ] **Step 1: Install react-native-image-picker**

```bash
bun add react-native-image-picker
```

Expected output: package added to `package.json` and `bun.lock`.

> **Note:** This requires a native rebuild. Run `npx expo prebuild --platform android` (or iOS) and rebuild the dev client before testing screens that use image picker.

- [ ] **Step 2: Add KYC types to types/index.ts**

Append to the end of `types/index.ts` (after the last type definition):

```typescript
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
```

- [ ] **Step 3: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 4: Commit**

```bash
git add types/index.ts package.json bun.lock
git commit -m "feat(kyc): add KYC types + react-native-image-picker dep"
```

---

## Task 2: Create registrationStore

**Files:**
- Create: `stores/registrationStore.ts`

- [ ] **Step 1: Create stores/registrationStore.ts**

```typescript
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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add stores/registrationStore.ts
git commit -m "feat(kyc): add registrationStore for multi-step registration state"
```

---

## Task 3: Create file-services.ts

**Files:**
- Create: `services/file-services.ts`

- [ ] **Step 1: Create services/file-services.ts**

```typescript
import { apiClient } from './api-config';
import { FileRecord } from '@/types';

const MIME_MAP: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  heic: 'image/heic',
};

export async function uploadKycDocument(fileUri: string): Promise<FileRecord> {
  const filename = fileUri.split('/').pop() ?? 'image.jpg';
  const ext = filename.split('.').pop()?.toLowerCase() ?? 'jpg';
  const mime = MIME_MAP[ext] ?? 'image/jpeg';

  const form = new FormData();
  form.append('file', {
    uri: fileUri,
    name: filename,
    type: mime,
  } as unknown as Blob);

  const response = await apiClient.post<{ message: string; data: FileRecord }>(
    '/files/kyc_documents',
    form,
    { headers: { 'Content-Type': 'multipart/form-data' } },
  );

  return response.data.data;
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add services/file-services.ts
git commit -m "feat(kyc): add uploadKycDocument service for kyc_documents collection"
```

---

## Task 4: Create LivenessThumbnail component

**Files:**
- Create: `components/liveness/LivenessThumbnail.tsx`

- [ ] **Step 1: Create components/liveness/LivenessThumbnail.tsx**

```typescript
import React from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

interface LivenessThumbnailProps {
  uri: string | null;
  index: number;
}

export function LivenessThumbnail({ uri, index }: LivenessThumbnailProps) {
  if (uri) {
    return (
      <View style={styles.filled}>
        <Image source={{ uri }} style={styles.image} resizeMode="cover" />
      </View>
    );
  }
  return (
    <View style={styles.empty}>
      <Text style={styles.number}>{index + 1}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    width: 72,
    height: 72,
    borderRadius: 36,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  filled: {
    width: 72,
    height: 72,
    borderRadius: 36,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: '#34d399',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  number: {
    color: 'rgba(255,255,255,0.4)',
    fontSize: 16,
    fontWeight: '600',
  },
});
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/liveness/LivenessThumbnail.tsx
git commit -m "feat(liveness): add LivenessThumbnail component"
```

---

## Task 5: Create OvalFrame component

**Files:**
- Create: `components/liveness/OvalFrame.tsx`

- [ ] **Step 1: Create components/liveness/OvalFrame.tsx**

```typescript
import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { ClipPath, Defs, Ellipse, Rect } from 'react-native-svg';

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const OVAL_W = 240;
const OVAL_H = 320;
const SVG_W = OVAL_W + 8;
const SVG_H = OVAL_H + 8;
const CX = SVG_W / 2;
const CY = SVG_H / 2;

interface OvalFrameProps {
  ringColour: string;
  scanning: boolean;
}

export function OvalFrame({ ringColour, scanning }: OvalFrameProps) {
  const scanY = useSharedValue(CY - OVAL_H / 2);

  useEffect(() => {
    if (scanning) {
      scanY.value = CY - OVAL_H / 2;
      scanY.value = withRepeat(
        withTiming(CY + OVAL_H / 2, {
          duration: 1800,
          easing: Easing.linear,
        }),
        -1,
        false,
      );
    } else {
      cancelAnimation(scanY);
    }
  }, [scanning]);

  const animatedScanProps = useAnimatedProps(() => ({
    y: scanY.value,
  }));

  return (
    <View style={styles.container}>
      <Svg width={SVG_W} height={SVG_H}>
        <Defs>
          <ClipPath id="ovalClip">
            <Ellipse
              cx={CX}
              cy={CY}
              rx={OVAL_W / 2 - 4}
              ry={OVAL_H / 2 - 4}
            />
          </ClipPath>
        </Defs>
        <Ellipse
          cx={CX}
          cy={CY}
          rx={OVAL_W / 2}
          ry={OVAL_H / 2}
          stroke={ringColour}
          strokeWidth={3}
          fill="transparent"
        />
        <AnimatedRect
          x={CX - OVAL_W / 2 + 8}
          width={OVAL_W - 16}
          height={2}
          fill="rgba(255,255,255,0.85)"
          clipPath="url(#ovalClip)"
          animatedProps={animatedScanProps}
          opacity={scanning ? 1 : 0}
        />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: SVG_W,
    height: SVG_H,
  },
});
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/liveness/OvalFrame.tsx
git commit -m "feat(liveness): add OvalFrame SVG component with animated scan line"
```

---

## Task 6: Create DirectionalArrow component

**Files:**
- Create: `components/liveness/DirectionalArrow.tsx`

- [ ] **Step 1: Create components/liveness/DirectionalArrow.tsx**

```typescript
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

interface DirectionalArrowProps {
  direction: 'left' | 'right' | 'none';
}

export function DirectionalArrow({ direction }: DirectionalArrowProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (direction !== 'none') {
      opacity.value = withTiming(1, { duration: 200 });
      scale.value = withRepeat(
        withSequence(
          withTiming(1.15, { duration: 500 }),
          withTiming(1.0, { duration: 500 }),
        ),
        -1,
        true,
      );
    } else {
      opacity.value = withTiming(0, { duration: 200 });
      cancelAnimation(scale);
      scale.value = 1;
    }
  }, [direction]);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const positionStyle =
    direction === 'right' ? styles.right : styles.left;

  return (
    <Animated.View style={[styles.arrow, positionStyle, animStyle]}>
      {direction === 'right' ? (
        <ChevronRight size={32} color="#ffffff" />
      ) : (
        <ChevronLeft size={32} color="#ffffff" />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  arrow: {
    position: 'absolute',
    top: '50%' as unknown as number,
    marginTop: -16,
  },
  left: { left: -48 },
  right: { right: -48 },
});
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/liveness/DirectionalArrow.tsx
git commit -m "feat(liveness): add DirectionalArrow component with Reanimated pulse"
```

---

## Task 7: Create useLivenessDetection hook

**Files:**
- Create: `hooks/useLivenessDetection.ts`

- [ ] **Step 1: Create hooks/useLivenessDetection.ts**

```typescript
import { useEffect } from 'react';
import { runOnJS, useSharedValue } from 'react-native-reanimated';
import { useFrameProcessor } from 'react-native-vision-camera';
import { useFaceDetector } from 'react-native-vision-camera-face-detector';

type Pose = 'straight' | 'left' | 'right';

interface UseLivenessDetectionProps {
  targetPose: Pose;
  onPoseHeld: () => void;
  holdFrames?: number;
}

interface UseLivenessDetectionReturn {
  frameProcessor: ReturnType<typeof useFrameProcessor>;
  eulerY: ReturnType<typeof useSharedValue<number>>;
  faceVisible: ReturnType<typeof useSharedValue<boolean>>;
}

const STRAIGHT_THRESHOLD = 10;
const LEFT_THRESHOLD = -28;
const RIGHT_THRESHOLD = 28;

export function useLivenessDetection({
  targetPose,
  onPoseHeld,
  holdFrames = 12,
}: UseLivenessDetectionProps): UseLivenessDetectionReturn {
  const { detectFaces } = useFaceDetector({ performanceMode: 'fast' });

  const eulerY = useSharedValue<number>(0);
  const faceVisible = useSharedValue<boolean>(false);
  const holdCount = useSharedValue<number>(0);
  const hasFired = useSharedValue<boolean>(false);

  // Reset state when targetPose changes (new pose started)
  useEffect(() => {
    holdCount.value = 0;
    hasFired.value = false;
  }, [targetPose]);

  const frameProcessor = useFrameProcessor(
    (frame) => {
      'worklet';
      const faces = detectFaces(frame);

      if (faces.length === 0) {
        faceVisible.value = false;
        holdCount.value = 0;
        return;
      }

      faceVisible.value = true;
      const face = faces[0];

      // Handle both field names used by different plugin versions
      const angle: number =
        (face as Record<string, unknown>).yawAngle as number ??
        (face as Record<string, unknown>).headEulerAngleY as number ??
        0;

      eulerY.value = angle;

      // Detect current pose
      let detectedPose: Pose | null = null;
      if (Math.abs(angle) < STRAIGHT_THRESHOLD) detectedPose = 'straight';
      else if (angle < LEFT_THRESHOLD) detectedPose = 'left';
      else if (angle > RIGHT_THRESHOLD) detectedPose = 'right';

      if (detectedPose === targetPose) {
        holdCount.value += 1;
        if (holdCount.value >= holdFrames && !hasFired.value) {
          hasFired.value = true;
          runOnJS(onPoseHeld)();
        }
      } else {
        holdCount.value = 0;
      }
    },
    [targetPose, holdFrames, onPoseHeld],
  );

  return { frameProcessor, eulerY, faceVisible };
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add hooks/useLivenessDetection.ts
git commit -m "feat(liveness): add useLivenessDetection hook with pose hold detection"
```

---

## Task 8: Create LivenessCheckScreen

**Files:**
- Create: `app/(auth)/liveness-check.tsx`

- [ ] **Step 1: Create app/(auth)/liveness-check.tsx**

```typescript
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
import { Camera, useCameraDevice } from 'react-native-vision-camera';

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
  {
    name: 'straight',
    ringColour: '#ffffff',
    arrow: 'none',
    tip: 'Look straight ahead',
  },
  {
    name: 'left',
    ringColour: '#a78bfa',
    arrow: 'left',
    tip: 'Turn your head to the left',
  },
  {
    name: 'right',
    ringColour: '#34d399',
    arrow: 'right',
    tip: 'Turn your head to the right',
  },
];

type CaptureState = { straight: string | null; left: string | null; right: string | null };

export default function LivenessCheckScreen() {
  const isFocused = useIsFocused();
  const device = useCameraDevice('front');
  const cameraRef = useRef<Camera>(null);
  const { setLivenessCaptures } = useRegistrationStore();

  const [permission, setPermission] = useState<'granted' | 'denied' | 'checking'>('checking');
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
    Camera.requestCameraPermission().then((status) => {
      setPermission(status === 'granted' ? 'granted' : 'denied');
    });
  }, []);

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

    // Shutter flash
    flashOpacity.value = withSequence(
      withTiming(1, { duration: 75 }),
      withTiming(0, { duration: 75 }),
    );

    try {
      const photo = await cameraRef.current?.takePhoto({ flash: 'off' });
      if (!photo) {
        isCapturingRef.current = false;
        setIsCapturing(false);
        return;
      }

      const uri = `file://${photo.path}`;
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
  }, []);

  const { frameProcessor } = useLivenessDetection({
    targetPose: currentPose.name,
    onPoseHeld: doCapture,
    holdFrames: 12,
  });

  // ── Render: permission checking ──
  if (permission === 'checking') {
    return <View style={styles.screen} />;
  }

  // ── Render: permission denied ──
  if (permission === 'denied') {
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

  // ── Render: no front camera ──
  if (!device) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.blockedContainer}>
          <Text style={styles.blockedSubtitle}>No front camera found.</Text>
        </View>
      </SafeAreaView>
    );
  }

  // ── Render: main liveness UI ──
  return (
    <View style={styles.screen}>
      {isFocused && (
        <Camera
          ref={cameraRef}
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isFocused && !allCaptured}
          frameProcessor={frameProcessor}
          photo
        />
      )}

      {/* Semi-transparent dark overlay */}
      <View style={styles.overlay} />

      {/* Shutter flash overlay */}
      <Animated.View
        style={[StyleSheet.absoluteFill, styles.flashOverlay, flashStyle]}
        pointerEvents="none"
      />

      {/* Success overlay */}
      {allCaptured && (
        <View style={styles.successOverlay}>
          <Text style={styles.successCheck}>✓</Text>
          <Text style={styles.successText}>Liveness confirmed</Text>
        </View>
      )}

      <SafeAreaView style={styles.safeArea} pointerEvents="box-none">
        {/* Top bar */}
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
          {/* Right spacer to balance the close button */}
          <View style={styles.closeBtn} />
        </View>

        {/* Title */}
        <Text style={styles.title}>Verify your identity</Text>
        <Text style={styles.subtitle}>Follow the on-screen instructions</Text>

        {/* Oval + directional arrow */}
        <View style={styles.ovalContainer}>
          <OvalFrame
            ringColour={currentPose.ringColour}
            scanning={!isCapturing && !allCaptured}
          />
          <DirectionalArrow direction={currentPose.arrow} />
        </View>

        {/* Status row */}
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

        {/* Thumbnail row */}
        <View style={styles.thumbnailRow}>
          {POSES.map((pose, i) => (
            <LivenessThumbnail key={pose.name} uri={captures[pose.name]} index={i} />
          ))}
        </View>

        {/* Manual fallback button */}
        {showManualButton && !isCapturing && !allCaptured && (
          <Pressable style={styles.manualBtn} onPress={doCapture}>
            <Text style={styles.manualBtnText}>Capture manually</Text>
          </Pressable>
        )}

        {/* Tip card */}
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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(auth\)/liveness-check.tsx
git commit -m "feat(liveness): add LivenessCheckScreen with 3-pose auto capture"
```

---

## Task 9: Create UploadField component

**Files:**
- Create: `components/kyc/UploadField.tsx`

- [ ] **Step 1: Create components/kyc/UploadField.tsx**

```typescript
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
const PICKER_OPTIONS = { mediaType: 'photo' as MediaType, quality: 0.85 as const };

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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add components/kyc/UploadField.tsx
git commit -m "feat(kyc): add UploadField component with camera/gallery and validation"
```

---

## Task 10: Create IdDocumentScreen

**Files:**
- Create: `app/(auth)/id-document.tsx`

- [ ] **Step 1: Create app/(auth)/id-document.tsx**

```typescript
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
    router.push('/(auth)/register-password');
  }

  function handleDocTypeChange(type: KycDocumentType) {
    setDocType(type);
    setFrontImage(null);
    setBackImage(null);
  }

  return (
    <SafeAreaView style={styles.screen}>
      {/* Header */}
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
        {/* Document type selector */}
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

        {/* Upload fields */}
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

        {/* Collapsible tips */}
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

        {/* Continue button */}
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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(auth\)/id-document.tsx
git commit -m "feat(kyc): add IdDocumentScreen with NRC/passport upload"
```

---

## Task 11: Create register-password.tsx

**Files:**
- Create: `app/(auth)/register-password.tsx`

- [ ] **Step 1: Create app/(auth)/register-password.tsx**

This screen is the step 2 form extracted from `register.tsx`, plus the parallel upload + register submit logic.

```typescript
import { zodResolver } from '@hookform/resolvers/zod';
import { router } from 'expo-router';
import { ChevronLeft, Eye, EyeOff, Lock } from 'lucide-react-native';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow } from '@/components/ui/typography';
import { MAX_PIN_LENGTH, normalizePhone } from '@/constants';
import images from '@/constants/images';
import { uploadKycDocument } from '@/services/file-services';
import { useAuthStore } from '@/stores/authStore';
import { useRegistrationStore } from '@/stores/registrationStore';

const step2Schema = z
  .object({
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
        'Password must contain uppercase, lowercase, and number',
      ),
    confirmPassword: z.string(),
    PIN1: z.string().min(MAX_PIN_LENGTH).max(MAX_PIN_LENGTH),
    PIN2: z.string().min(MAX_PIN_LENGTH).max(MAX_PIN_LENGTH),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  })
  .refine((data) => data.PIN1 === data.PIN2, {
    message: "PINs don't match",
    path: ['PIN2'],
  });

type Step2Data = z.infer<typeof step2Schema>;

export default function RegisterPasswordScreen() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { register } = useAuthStore();
  const { personalInfo, livenessCaptures, kycDocuments, reset } =
    useRegistrationStore();
  const { palette } = useTheme();

  const form = useForm<Step2Data>({
    resolver: zodResolver(step2Schema),
    defaultValues: { password: '', confirmPassword: '', PIN1: '', PIN2: '' },
  });

  const onSubmit = async (data: Step2Data) => {
    if (!personalInfo || !livenessCaptures || !kycDocuments) {
      Alert.alert('Missing information', 'Please complete all previous steps.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Build list of URIs to upload
      const urisToUpload = [
        livenessCaptures.straight,
        livenessCaptures.left,
        livenessCaptures.right,
        kycDocuments.frontImage,
        ...(kycDocuments.backImage ? [kycDocuments.backImage] : []),
      ];

      // Upload all in parallel
      await Promise.all(urisToUpload.map((uri) => uploadKycDocument(uri)));

      // Register user
      const response = await register({
        ...personalInfo,
        phone: normalizePhone(personalInfo.phone),
        password: data.password,
        confirmPassword: data.confirmPassword,
      });

      if (response.success) {
        reset();
        router.replace('/(auth)/login');
      }
    } catch {
      Alert.alert('Upload failed', 'Could not upload your documents. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <View className="flex-row items-center justify-between px-6 pt-2 pb-3">
        <View className="flex-row items-center">
          <Pressable
            onPress={() => router.back()}
            className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
          >
            <ChevronLeft size={18} color={palette.foreground} />
          </Pressable>
          <Image
            source={images.wordmark}
            style={{ width: 100, height: 28, marginLeft: 12 }}
            resizeMode="contain"
          />
        </View>
        {/* Step dots — dot 3 active */}
        <View className="flex-row items-center gap-2">
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                width: 32,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === 2 ? palette.foreground : '#E5D9C7',
              }}
            />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 48 : 0}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, paddingTop: 12, paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(450)}>
            <Eyebrow>Step 4 of 4</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -1 }}
              className="mt-2 text-[40px] leading-[56px] text-foreground dark:text-dark-foreground"
            >
              Secure{'\n'}your account.
            </Text>
            <Text className="mt-3 mb-8 text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground">
              Choose a strong password and a 5-digit PIN. The PIN authorises
              payments.
            </Text>

            <View className="mt-2 mb-3">
              <Eyebrow>Transaction PIN</Eyebrow>
            </View>

            <View className="flex-row gap-3 mb-4">
              <Controller
                control={form.control}
                name="PIN1"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Create PIN"
                    placeholder="5 digits"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.PIN1?.message}
                    secureTextEntry
                    keyboardType="number-pad"
                    maxLength={5}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="PIN2"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Confirm PIN"
                    placeholder="5 digits"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.PIN2?.message}
                    secureTextEntry
                    keyboardType="number-pad"
                    maxLength={5}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
            </View>

            <View className="flex-col gap-2 mb-4">
              <Controller
                control={form.control}
                name="password"
                render={({ field }) => (
                  <Input
                    label="Account Password"
                    placeholder="Min. 8 characters"
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={form.formState.errors.password?.message}
                    secureTextEntry={!showPassword}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    textContentType="none"
                    leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                    rightIcon={
                      <Pressable onPress={() => setShowPassword((v) => !v)} hitSlop={8}>
                        {showPassword ? (
                          <EyeOff size={18} color={palette.mutedForeground} />
                        ) : (
                          <Eye size={18} color={palette.mutedForeground} />
                        )}
                      </Pressable>
                    }
                  />
                )}
              />
              <Controller
                control={form.control}
                name="confirmPassword"
                render={({ field }) => (
                  <Input
                    label="Confirm password"
                    placeholder="Repeat password"
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    error={form.formState.errors.confirmPassword?.message}
                    secureTextEntry={!showConfirm}
                    autoCapitalize="none"
                    autoCorrect={false}
                    autoComplete="off"
                    importantForAutofill="no"
                    textContentType="none"
                    leftIcon={<Lock size={18} color={palette.mutedForeground} />}
                    rightIcon={
                      <Pressable onPress={() => setShowConfirm((v) => !v)} hitSlop={8}>
                        {showConfirm ? (
                          <EyeOff size={18} color={palette.mutedForeground} />
                        ) : (
                          <Eye size={18} color={palette.mutedForeground} />
                        )}
                      </Pressable>
                    }
                  />
                )}
              />
            </View>

            <Button
              variant="primary"
              size="lg"
              className="mt-4"
              onPress={form.handleSubmit(onSubmit)}
              isLoading={isSubmitting}
              loadingText="Creating account"
            >
              Create account
            </Button>
          </Animated.View>

          <View className="mt-8 flex-row items-center justify-center">
            <Text className="text-sm text-muted-foreground dark:text-dark-muted-foreground">
              Already with VenPay?{' '}
            </Text>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="text-sm text-foreground underline dark:text-dark-foreground"
              >
                Sign in
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(auth\)/register-password.tsx
git commit -m "feat(kyc): add register-password screen with parallel KYC upload + register"
```

---

## Task 12: Modify register.tsx (step 1 only)

**Files:**
- Modify: `app/(auth)/register.tsx`

- [ ] **Step 1: Replace the full contents of app/(auth)/register.tsx**

The new version keeps all step 1 fields and validation, removes step 2, and navigates to liveness-check on submit.

```typescript
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigation } from '@react-navigation/native';
import { router } from 'expo-router';
import {
  ChevronLeft,
  IdCard,
  Mail,
  Phone,
  User,
} from 'lucide-react-native';
import React from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  View,
} from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { z } from 'zod';

import { useTheme } from '@/components/providers/theme-provider';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Eyebrow } from '@/components/ui/typography';
import { PHONE_NUMBER_PATTERN } from '@/constants';
import images from '@/constants/images';
import { useRegistrationStore } from '@/stores/registrationStore';

const step1Schema = z.object({
  first_name: z.string().min(2, 'First name must be at least 2 characters'),
  last_name: z.string().min(2, 'Last name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address').optional(),
  phone: z
    .string()
    .min(1, 'Mobile number is required')
    .regex(PHONE_NUMBER_PATTERN, 'Please enter a valid mobile number'),
  identification_no: z
    .string()
    .min(1, 'NRC number is required')
    .regex(
      /^\d{6}\/\d{2}\/[1-3]$/,
      'NRC must be in format 123456/78/1 (last digit 1, 2, or 3)',
    ),
});

type Step1Data = z.infer<typeof step1Schema>;

function formatNRC(input: string) {
  const digits = input.replace(/\D/g, '').slice(0, 9);
  if (digits.length <= 6) return digits;
  if (digits.length <= 8) return `${digits.slice(0, 6)}/${digits.slice(6)}`;
  return `${digits.slice(0, 6)}/${digits.slice(6, 8)}/${digits.slice(8, 9)}`;
}

export default function RegisterScreen() {
  const navigation = useNavigation();
  const { palette } = useTheme();
  const { setPersonalInfo } = useRegistrationStore();

  const form = useForm<Step1Data>({
    resolver: zodResolver(step1Schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      identification_no: '',
    },
  });

  const onSubmit = (data: Step1Data) => {
    setPersonalInfo(data);
    router.push('/(auth)/liveness-check');
  };

  const goBack = () => {
    if (navigation.canGoBack()) router.back();
    else router.replace('/');
  };

  return (
    <SafeAreaView className="flex-1 bg-background dark:bg-dark-background">
      <View className="flex-row items-center justify-between px-6 pt-2 pb-3">
        <View className="flex-row items-center">
          <Pressable
            onPress={goBack}
            className="h-11 w-11 items-center justify-center rounded-full border border-border bg-elevated dark:border-dark-border dark:bg-dark-elevated"
          >
            <ChevronLeft size={18} color={palette.foreground} />
          </Pressable>
          <Image
            source={images.wordmark}
            style={{ width: 100, height: 28, marginLeft: 12 }}
            resizeMode="contain"
          />
        </View>
        {/* Step 1 of 4 progress bar */}
        <View className="flex-row items-center gap-2">
          {[0, 1, 2, 3].map((i) => (
            <View
              key={i}
              style={{
                width: i === 0 ? 20 : 8,
                height: 6,
                borderRadius: 3,
                backgroundColor: i === 0 ? palette.foreground : '#E5D9C7',
              }}
            />
          ))}
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 48 : 0}
      >
        <ScrollView
          contentContainerStyle={{ padding: 24, paddingTop: 12, paddingBottom: 80 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View entering={FadeInDown.duration(450)}>
            <Eyebrow>Step 1 of 4</Eyebrow>
            <Text
              style={{ fontFamily: 'Fraunces_500Medium', letterSpacing: -1 }}
              className="mt-2 text-[40px] leading-[56px] text-foreground dark:text-dark-foreground"
            >
              Tell us{'\n'}about you.
            </Text>
            <Text className="mt-3 mb-8 text-sm leading-6 text-muted-foreground dark:text-dark-muted-foreground">
              Your details stay private. We use them to verify your identity
              with the National Registration office.
            </Text>

            <View className="flex-row gap-3">
              <Controller
                control={form.control}
                name="first_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="First name"
                    placeholder="Mwila"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.first_name?.message}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
              <Controller
                control={form.control}
                name="last_name"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Last name"
                    placeholder="Banda"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    error={form.formState.errors.last_name?.message}
                    classNames={{ wrapper: 'flex-1' }}
                  />
                )}
              />
            </View>

            <Controller
              control={form.control}
              name="email"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Email"
                  placeholder="you@example.com"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={form.formState.errors.email?.message}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  leftIcon={<Mail size={18} color={palette.mutedForeground} />}
                />
              )}
            />

            <Controller
              control={form.control}
              name="phone"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="Mobile number"
                  placeholder="+260 977 123 456"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={form.formState.errors.phone?.message}
                  keyboardType="phone-pad"
                  leftIcon={<Phone size={18} color={palette.mutedForeground} />}
                />
              )}
            />

            <Controller
              control={form.control}
              name="identification_no"
              render={({ field: { onChange, onBlur, value } }) => (
                <Input
                  label="NRC number"
                  placeholder="123456/78/1"
                  value={value}
                  onChangeText={(t) => onChange(formatNRC(t))}
                  onBlur={onBlur}
                  error={form.formState.errors.identification_no?.message}
                  keyboardType="number-pad"
                  maxLength={11}
                  leftIcon={<IdCard size={18} color={palette.mutedForeground} />}
                />
              )}
            />

            <Button
              variant="primary"
              size="lg"
              className="mt-4"
              onPress={form.handleSubmit(onSubmit)}
            >
              Continue
            </Button>
          </Animated.View>

          <View className="mt-8 flex-row items-center justify-center">
            <Text className="text-sm text-muted-foreground dark:text-dark-muted-foreground">
              Already with VenPay?{' '}
            </Text>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text
                style={{ fontFamily: 'PlusJakartaSans_600SemiBold' }}
                className="text-sm text-foreground underline dark:text-dark-foreground"
              >
                Sign in
              </Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/\(auth\)/register.tsx
git commit -m "feat(kyc): strip step 2 from register.tsx, wire to liveness-check"
```

---

## Final Verification

- [ ] **Run full TypeScript check**

```bash
npx tsc --noEmit
```

Expected: zero errors.

- [ ] **Rebuild native project**

```bash
npx expo prebuild --platform android --clean
```

Then rebuild and install the dev client on your device.

- [ ] **Manual flow test checklist**

1. Open app → Get Started → Register
2. Fill personal info → Continue → navigates to liveness-check
3. Grant camera permission
4. Face straight → auto-captured (thumbnail 1 fills)
5. Face left → auto-captured (thumbnail 2 fills)
6. Face right → auto-captured (thumbnail 3 fills)
7. Green overlay appears → navigates to id-document
8. Select National ID → upload front + back via Camera or Gallery
9. Continue → navigates to register-password
10. Fill PIN + password → Create account
11. Documents upload (check network tab / server logs)
12. Register API called → success toast → navigates to login
13. Login with new credentials → enters app
