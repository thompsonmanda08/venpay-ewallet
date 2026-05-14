// SEE THE PROMPT BELOW AND WE WANT TO ADD A FEATURE LIKE THIS TO OUR APP WE WONT MAKE ANY CHANGES TO THE CURRENT SETUP WE HAVE BUT JUST ADD THIS FEATURE TO IMPROVE THE LIVENESS CHECK AND KYC OF OUR APP.

Not everything in this prompt is like our app and we want to make sure our app is not broken in any way or creatiion of unnecessary files and folders. just create what is needed to make this feature possible.

# Prompt — Liveness Check + SignUp Steps (React Native)

You are a senior React Native engineer. I have an existing app with a SignUp flow. I need you to add the following **3 new steps** between my existing `PersonalInfoScreen` and `PasswordScreen`. Do not touch any existing screens or navigation — only add what is described below.

---

## Context: Leverage the Existing Flow

```
[EXISTING] PersonalInfoScreen
         ↓  ← INSERT HERE
[NEW]    LivenessCheckScreen   (Step A)
[NEW]    IdDocumentScreen      (Step B)
         ↓
[EXISTING] PasswordScreen
```

---

## Step A — Liveness Check Screen

### Dependencies (make sure these are installed)
```bash
bun add react-native-vision-camera
bun add react-native-vision-camera-face-detector
bun  add react-native-reanimated
bun  add react-native-svg
bun  add react-native-permissions
```

### Full-screen camera UI

The screen is full-screen dark (`#0a0a0a` background). No header. A back button (✕) is top-left. A 3-dot step indicator is top-center.

Layout top to bottom:
1. Top bar: ✕ button (left) + 3 step dots (center)
2. Title + subtitle text
3. Animated SVG oval (camera cutout)
4. Status text with a coloured dot
5. Row of 3 thumbnail slots
6. Bottom tip card

### Three-pose capture sequence

| # | Pose | Oval ring colour | Direction cue |
|---|------|-----------------|---------------|
| 1 | Straight ahead | `#ffffff` | None |
| 2 | Turn left | `#a78bfa` | Animated ← arrow (left of oval) |
| 3 | Turn right | `#34d399` | Animated → arrow (right of oval) |

### Detection logic

Use `useFaceDetector` from `react-native-vision-camera-face-detector` inside a `useFrameProcessor`. Read `face.yawAngle` (or `headEulerAngleY` depending on the plugin version — handle both):

```typescript
const STRAIGHT_THRESHOLD = 10;   // |angle| < 10  → straight
const LEFT_THRESHOLD     = -28;  // angle < -28   → turned left
const RIGHT_THRESHOLD    =  28;  // angle > 28    → turned right
const HOLD_FRAMES        = 12;   // hold for 12 consecutive frames before capture
```

Build a `useLivenessDetection` hook:

```typescript
// hooks/useLivenessDetection.ts
type Pose = 'straight' | 'left' | 'right';

interface Props {
  targetPose : Pose;
  onPoseHeld : () => void;   // fires exactly once when pose held for HOLD_FRAMES
  holdFrames ?: number;
}

export function useLivenessDetection({ targetPose, onPoseHeld, holdFrames = 12 }: Props) {
  // Returns: { frameProcessor, eulerY (SharedValue<number>), faceVisible (SharedValue<boolean>) }
  // Use a `fired` ref so onPoseHeld is called exactly once per mount.
  // Reset holdCount to 0 on any frame where pose does not match targetPose.
}
```

### Capture flow (no manual button — fully automatic) - Mannual button can appear 30 seconds later if not image is captured by 30secods

For each pose:
1. Scanning: animated white line sweeps inside the oval top-to-bottom on repeat
2. Pose matched + held: oval ring snaps to pose colour → shutter flash (white overlay opacity 0→1→0 in 150ms) → `camera.current.takePhoto()` → thumbnail fills into the row slot
3. Move to next pose automatically after 600ms

After all 3 captured: show a green ✓ full-screen overlay ("Liveness confirmed") for 1200ms, then `navigation.navigate('IdDocumentScreen')`.

### Permissions

On mount call `Camera.requestCameraPermission()`. If denied show a blocked state:
```
[Camera icon]
"Camera access required"
"We need camera access to verify your identity."
[Open Settings button → Linking.openSettings()]
```

### Data to pass forward

Use `navigation.navigate('IdDocumentScreen', { livenessCaptures: { straight, left, right } })` where each value is the photo file URI from `takePhoto()`.

---

## Step B — ID Document Upload Screen

### UI structure

**Header:** Back arrow + title "Upload your ID"

**Document type selector** — two tappable cards side by side:
```
┌──────────────────┐  ┌──────────────────┐
│ 🪪  National ID  │  │ 📘  Passport     │
│  Front + Back    │  │  Photo page only │
└──────────────────┘  └──────────────────┘
```
Selected card: brand accent border + accent background tint. Default: National ID.

**Upload fields** — rendered based on selected type:

*National ID:* two `UploadField` components labelled "Front of ID" and "Back of ID"
*Passport:* one `UploadField` component labelled "Passport photo page"

**`UploadField` component** — build this as a reusable component:
- Empty state: dashed border box, camera icon, label, two buttons: `[📷 Camera]` `[🖼 Gallery]`
- Filled state: image thumbnail preview, small `✕` re-take button top-right, green ✓ badge bottom-right
- Camera source: `react-native-image-picker` with `launchCamera`
- Gallery source: `react-native-image-picker` with `launchImageLibrary`
- Validation: reject if `fileSize < 200_000` or `fileSize > 10_000_000` or type not in `['image/jpeg','image/png','image/heic']` — show inline error text

**Guidelines card** (collapsible, below upload fields):
```
ⓘ Document tips
• Use the original document, not a photocopy
• All 4 corners must be visible
• Avoid glare, blur, and shadows
```

**"Continue" button** — disabled until all required fields have a valid image.

On press: `navigation.navigate('PasswordScreen', { livenessCaptures, kycDocuments: { type, frontImage, backImage } })`

---

## Navigation Wiring

```typescript
// Add to your existing Stack.Navigator — nothing else changes:

<Stack.Screen
  name="LivenessCheckScreen"
  component={LivenessCheckScreen}
  options={{ headerShown: false, gestureEnabled: false }}
/>
<Stack.Screen
  name="IdDocumentScreen"
  component={IdDocumentScreen}
  options={{ headerShown: false }}
/>
```

Update the "Next" button in `PersonalInfoScreen` to navigate to `'LivenessCheckScreen'` instead of `'PasswordScreen'`.

Update `PasswordScreen` to accept the new route params:
```typescript
type PasswordScreenParams = {
  livenessCaptures : { straight: string; left: string; right: string };
  kycDocuments     : { type: 'national_id' | 'passport'; frontImage: string; backImage: string | null };
};
```

---

## File Structure (only new files)
see our file structure and put components where they feel to be appropriate
```
src/
├── screens/
│   ├── LivenessCheckScreen.tsx
│   └── IdDocumentScreen.tsx
│
├── components/
│   ├── liveness/
│   │   ├── OvalFrame.tsx          # animated SVG oval + scan line + ring colour
│   │   ├── DirectionalArrow.tsx   # left/right arrow with Reanimated pulse
│   │   └── LivenessThumbnail.tsx  # single thumbnail slot (empty | filled)
│   └── kyc/
│       └── UploadField.tsx        # reusable camera+gallery upload field
│
└── hooks/
    └── useLivenessDetection.ts
```

---

## Hard Rules

- No `any` types
- `OvalFrame` must use `react-native-svg` — not an image asset
- Gate the `<Camera>` render with `useIsFocused()` so it stops when the screen is not active
- The `useLivenessDetection` `onPoseHeld` callback must fire **exactly once** per pose — use a `fired` ref
- Do not use `expo-camera`
- All new components use nativeWind as P1 and then `StyleSheet.create`  if nativeWind is not supported — no inline style objects
- Produce complete, runnable code — no `// TODO` placeholders