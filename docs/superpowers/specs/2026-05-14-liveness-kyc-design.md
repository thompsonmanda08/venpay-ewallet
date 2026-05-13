# Liveness Check + KYC Document Upload — Design Spec

**Date:** 2026-05-14  
**Project:** VenPay / Zampost Wallet  
**Status:** Approved

---

## Overview

Insert two new screens between the personal info step and the password step in the registration flow:

1. **LivenessCheckScreen** — 3-pose face detection with automatic capture
2. **IdDocumentScreen** — NRC (front + back) or passport photo upload

KYC images are uploaded to `POST /api/v1/files/kyc_documents` in parallel on the final (password) screen before `register()` is called. Registration API payload is unchanged (JSON, no images).

---

## Route Structure

```
app/(auth)/register.tsx           ← MODIFIED: step 1 only (personal info)
app/(auth)/liveness-check.tsx     ← NEW
app/(auth)/id-document.tsx        ← NEW
app/(auth)/register-password.tsx  ← NEW: step 2 extracted + final submit
```

Navigation chain:
```
register → liveness-check → id-document → register-password → login
```

All screens use Expo Router `router.push` / `router.replace`. No params passed between screens — all state lives in `registrationStore`.

---

## Architecture

### registrationStore (new Zustand store)

```typescript
// stores/registrationStore.ts

type PersonalInfo = {
  first_name: string;
  last_name: string;
  email?: string;
  phone: string;
  identification_no: string;
};

type LivenessCaptures = {
  straight: string; // file URI
  left: string;
  right: string;
};

type KycDocumentType = 'national_id' | 'passport';

type KycDocuments = {
  type: KycDocumentType;
  frontImage: string;  // file URI
  backImage: string | null; // null for passport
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
```

### file-services.ts (new service)

```typescript
// services/file-services.ts

type FileRecord = {
  id: string;
  collection_id: string;
  record_id: string;
  filename: string;
  mime_type: string;
  size_bytes: number;
  url: string;
  created_at: string;
};

async function uploadKycDocument(fileUri: string): Promise<FileRecord>
// POST /api/v1/files/kyc_documents
// multipart/form-data with single 'file' field
// throws on 400 (missing file) or 415 (unsupported MIME)
```

### types/index.ts additions

```typescript
type FileRecord = { id; collection_id; record_id; filename; mime_type; size_bytes; url; created_at };
type KycDocumentType = 'national_id' | 'passport';
type LivenessCaptures = { straight: string; left: string; right: string };
type KycDocuments = { type: KycDocumentType; frontImage: string; backImage: string | null };
```

---

## Section A — Liveness Check Screen

**File:** `app/(auth)/liveness-check.tsx`

### Layout (full-screen, `#0a0a0a` background, no header)

```
┌─────────────────────────────────────┐
│ ✕           ● ○ ○                   │  ← back button + 3-dot step indicator
│                                     │
│  Verify your identity               │  ← title
│  Follow the on-screen instructions  │  ← subtitle
│                                     │
│         [  OvalFrame  ]             │  ← SVG oval with scan line + ring
│       ←                →            │  ← DirectionalArrow (hidden for straight)
│                                     │
│  ● Scanning…                        │  ← status dot + text
│                                     │
│   [slot]   [slot]   [slot]          │  ← LivenessThumbnail row
│                                     │
│  ┌─────────────────────────────┐    │
│  │ 💡 Look straight ahead      │    │  ← tip card
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘
```

### Pose sequence

| # | Pose      | Ring colour | Arrow |
|---|-----------|-------------|-------|
| 1 | straight  | `#ffffff`   | none  |
| 2 | left      | `#a78bfa`   | ←     |
| 3 | right     | `#34d399`   | →     |

### Detection thresholds

```typescript
const STRAIGHT_THRESHOLD = 10;  // |angle| < 10  → straight
const LEFT_THRESHOLD     = -28; // angle < -28   → left
const RIGHT_THRESHOLD    = 28;  // angle > 28    → right
const HOLD_FRAMES        = 12;  // consecutive frames before capture
```

Reads `face.yawAngle ?? face.headEulerAngleY` — handles both plugin field names.

### Capture flow (automatic)

1. Scanning state: animated white line sweeps oval top-to-bottom on repeat
2. Pose matched + held 12 frames: ring snaps to pose colour
3. White overlay flash (opacity 0→1→0, 150ms)
4. `camera.current.takePhoto()` → URI saved to `registrationStore`
5. Thumbnail slot fills
6. 600ms pause → next pose
7. Manual "Capture" button appears after 30s with no capture (fallback)

### After all 3 poses

Green ✓ full-screen overlay "Liveness confirmed" → 1200ms → `router.push('/(auth)/id-document')`

### Camera permissions

```typescript
// On mount
const permission = await Camera.requestCameraPermission();
if (permission === 'denied') → show blocked state:
  [Camera icon]
  "Camera access required"
  "We need camera access to verify your identity."
  [Open Settings → Linking.openSettings()]
```

Camera component only renders when `useIsFocused()` is true.

### useLivenessDetection hook

```typescript
// hooks/useLivenessDetection.ts
type Pose = 'straight' | 'left' | 'right';

interface UseLivenessDetectionProps {
  targetPose: Pose;
  onPoseHeld: () => void;  // fires exactly once per mount
  holdFrames?: number;     // default: 12
}

interface UseLivenessDetectionReturn {
  frameProcessor: FrameProcessor;
  eulerY: SharedValue<number>;
  faceVisible: SharedValue<boolean>;
}
```

- Uses `useFaceDetector` from `react-native-vision-camera-face-detector`
- `fired` ref prevents `onPoseHeld` from firing more than once
- `holdCount` resets to 0 on any frame where pose does not match

### Sub-components

**OvalFrame.tsx**
- SVG oval (react-native-svg), no image assets
- Props: `ringColour: string`, `scanning: boolean`
- Animated scan line: white horizontal line, sweeps top→bottom, `repeat(-1)` via Reanimated
- Ring colour animates with `withTiming` when pose is held

**DirectionalArrow.tsx**
- Props: `direction: 'left' | 'right' | 'none'`
- Reanimated pulse (scale 1→1.15→1, repeat) when visible
- Positioned absolutely left/right of oval

**LivenessThumbnail.tsx**
- Props: `uri: string | null`, `index: number`
- Empty: circular slot with dashed border + number
- Filled: `Image` with the captured URI

---

## Section B — ID Document Screen

**File:** `app/(auth)/id-document.tsx`

### Layout

```
┌─────────────────────────────────────┐
│ ←  Upload your ID         ● ● ○    │  ← header + step indicator (dot 2 active)
│                                     │
│  ┌──────────────┐ ┌──────────────┐  │
│  │ 🪪 National  │ │ 📘 Passport  │  │  ← type selector cards
│  │    ID        │ │              │  │
│  └──────────────┘ └──────────────┘  │
│                                     │
│  [UploadField: Front of ID]         │
│  [UploadField: Back of ID]          │  ← hidden for passport
│                                     │
│  ▶ Document tips (collapsible)      │
│                                     │
│  [Continue]  ← disabled until valid │
└─────────────────────────────────────┘
```

### Document type cards

Selected card: primary coral border (`border-primary`) + `bg-primary/10` tint.  
Default: National ID.

### UploadField component

**File:** `components/kyc/UploadField.tsx`

**Props:**
```typescript
interface UploadFieldProps {
  label: string;
  value: string | null;
  onChange: (uri: string) => void;
  onClear: () => void;
  error?: string;
}
```

**Empty state:**
- Dashed border box, camera icon, label text
- Two buttons: `[📷 Camera]` `[🖼 Gallery]`
- Camera → `launchCamera` (react-native-image-picker)
- Gallery → `launchImageLibrary` (react-native-image-picker)

**Filled state:**
- Image thumbnail preview
- ✕ retake button (top-right)
- Green ✓ badge (bottom-right)

**Validation (inline, on pick):**
```typescript
if (fileSize < 200_000)          → "File too small — use original document"
if (fileSize > 10_000_000)       → "File too large (max 10MB)"
if (!ALLOWED_TYPES.includes(mime))→ "Use JPEG, PNG, or HEIC"
// ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/heic']
```

### Continue button

Disabled until:
- National ID: both `frontImage` and `backImage` are valid
- Passport: `frontImage` is valid

On press:
```typescript
registrationStore.setKycDocuments({ type, frontImage, backImage })
router.push('/(auth)/register-password')
```

---

## Section C — Password Screen (Extracted + Enhanced)

**File:** `app/(auth)/register-password.tsx`

Step indicator: dot 3 active.

Same validation as existing `step2Schema` in `register.tsx` (PIN + password + confirm). UI unchanged from current step 2.

### Submit sequence

```typescript
async function handleSubmit(formData) {
  // 1. Collect all URIs from registrationStore
  const { personalInfo, livenessCaptures, kycDocuments } = useRegistrationStore()

  // 2. Build upload list
  const uploads = [
    livenessCaptures.straight,
    livenessCaptures.left,
    livenessCaptures.right,
    kycDocuments.frontImage,
    ...(kycDocuments.backImage ? [kycDocuments.backImage] : []),
  ]

  // 3. Upload in parallel
  const results = await Promise.all(uploads.map(uploadKycDocument))
  // If any throws → toast error, return early

  // 4. Register
  const res = await authStore.register({ ...personalInfo, password: formData.password })
  if (!res.success) return // authStore already shows error toast

  // 5. Cleanup + navigate
  registrationStore.reset()
  router.replace('/(auth)/login')
}
```

---

## Changes to Existing Files

### app/(auth)/register.tsx
- Remove: `step2Schema`, step 2 form JSX, step 2 state
- Remove: `currentStep` state (only one step now)
- Change: "Next" button → `registrationStore.setPersonalInfo(data)` + `router.push('/(auth)/liveness-check')`
- Keep: all step 1 fields, validation, NRC formatter, progress bar (simplified to 1 bar or 4-step indicator)

### types/index.ts
- Add: `FileRecord`, `KycDocumentType`, `LivenessCaptures`, `KycDocuments`

### No other existing files touched.

---

## Dependencies

Already installed — no new installs needed except:

```bash
bun add react-native-image-picker
```

All others (`react-native-vision-camera`, `react-native-vision-camera-face-detector`, `react-native-reanimated`, `react-native-svg`, `react-native-permissions`) are already in `package.json`.

`react-native-image-picker` requires native rebuild (`npx expo prebuild` or dev client rebuild).

---

## File Checklist

| File | Status |
|------|--------|
| `stores/registrationStore.ts` | new |
| `services/file-services.ts` | new |
| `hooks/useLivenessDetection.ts` | new |
| `components/liveness/OvalFrame.tsx` | new |
| `components/liveness/DirectionalArrow.tsx` | new |
| `components/liveness/LivenessThumbnail.tsx` | new |
| `components/kyc/UploadField.tsx` | new |
| `app/(auth)/liveness-check.tsx` | new |
| `app/(auth)/id-document.tsx` | new |
| `app/(auth)/register-password.tsx` | new |
| `app/(auth)/register.tsx` | modified (step 1 only) |
| `types/index.ts` | modified (add KYC types) |
