import { useEffect } from 'react';
import { runOnJS, useSharedValue } from 'react-native-reanimated';
import { useFrameOutput } from 'react-native-vision-camera';
import type { CameraFrameOutput } from 'react-native-vision-camera';
import { useFaceDetector } from 'react-native-vision-camera-face-detector';

type Pose = 'straight' | 'left' | 'right';

interface UseLivenessDetectionProps {
  targetPose: Pose;
  onPoseHeld: () => void;
  holdFrames?: number;
}

interface UseLivenessDetectionReturn {
  frameProcessor: CameraFrameOutput;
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
  const faceDetector = useFaceDetector({ performanceMode: 'fast' });

  const eulerY = useSharedValue<number>(0);
  const faceVisible = useSharedValue<boolean>(false);
  const holdCount = useSharedValue<number>(0);
  const hasFired = useSharedValue<boolean>(false);

  // Reset state when targetPose changes (new pose started)
  useEffect(() => {
    holdCount.value = 0;
    hasFired.value = false;
  }, [targetPose]);

  const frameProcessor = useFrameOutput({
    onFrame: (frame) => {
      'worklet';
      const faces = faceDetector.detectFaces(frame);

      if (faces.length === 0) {
        faceVisible.value = false;
        holdCount.value = 0;
        frame.dispose();
        return;
      }

      faceVisible.value = true;
      const face = faces[0];

      // Handle both field names used by different plugin versions
      const angle: number =
        (face as unknown as Record<string, number>).yawAngle ??
        (face as unknown as Record<string, number>).headEulerAngleY ??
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

      frame.dispose();
    },
  });

  return { frameProcessor, eulerY, faceVisible };
}
