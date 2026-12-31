/**
 * MediaPipe Face Landmarker Service Wrapper
 *
 * Handles on-demand model initialization, blendshape extraction, and clean
 * HTML5 Canvas rendering of real 478-landmark face meshes & bounding boxes.
 *
 * Notice: No landmarks or movement scores are ever fabricated.
 */

import { FilesetResolver, FaceLandmarker, DrawingUtils } from '@mediapipe/tasks-vision';
import { computeBoundingBox } from './geometryMath';

let landmarkerInstance = null;
let imageLandmarkerInstance = null;

export const MEDIAPIPE_WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm';

export const FACE_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

/**
 * Loads a MediaPipe Face Landmarker in IMAGE mode for single-photo analysis.
 * Kept separate from VIDEO mode so webcam streaming and photo analysis never conflict.
 */
export async function detectImageLandmarks(imageElement) {
  if (!imageLandmarkerInstance) {
    const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_CDN);
    const createImg = (delegate) =>
      FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: FACE_LANDMARKER_MODEL_URL,
          delegate,
        },
        outputFaceBlendshapes: true,
        outputFacialTransformationMatrixes: true,
        runningMode: 'IMAGE',
        numFaces: 1,
      });

    try {
      imageLandmarkerInstance = await createImg('GPU');
    } catch {
      imageLandmarkerInstance = await createImg('CPU');
    }
  }

  return imageLandmarkerInstance.detect(imageElement);
}

/**
 * Loads the MediaPipe Face Landmarker model on demand.
 * Falls back cleanly to CPU delegate if GPU WebGL initialization fails.
 */
export async function initializeFaceLandmarker() {
  if (landmarkerInstance) return landmarkerInstance;

  const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_CDN);

  const create = (delegate) =>
    FaceLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: FACE_LANDMARKER_MODEL_URL,
        delegate,
      },
      outputFaceBlendshapes: true,
      outputFacialTransformationMatrixes: true,
      runningMode: 'VIDEO',
      numFaces: 1,
    });

  try {
    landmarkerInstance = await create('GPU');
  } catch {
    landmarkerInstance = await create('CPU');
  }

  return landmarkerInstance;
}

export function getFaceLandmarkerInstance() {
  return landmarkerInstance;
}

export function disposeFaceLandmarker() {
  if (landmarkerInstance) {
    landmarkerInstance.close();
    landmarkerInstance = null;
  }
}

/**
 * Key blendshape categories tracked on the Expression & Movement page.
 * Notice: These represent measurable facial muscle movements only,
 * NOT emotions, personality traits, or mental states.
 */
export const TRACKED_BLENDSHAPES = [
  { key: 'eyeBlinkLeft', label: 'Eye Blink (Left)', group: 'Eyes' },
  { key: 'eyeBlinkRight', label: 'Eye Blink (Right)', group: 'Eyes' },
  { key: 'eyeWideLeft', label: 'Eye Opening (Left)', group: 'Eyes' },
  { key: 'eyeWideRight', label: 'Eye Opening (Right)', group: 'Eyes' },
  { key: 'browInnerUp', label: 'Inner Brow Lift', group: 'Eyebrows' },
  { key: 'browDownLeft', label: 'Brow Lowering (Left)', group: 'Eyebrows' },
  { key: 'browDownRight', label: 'Brow Lowering (Right)', group: 'Eyebrows' },
  { key: 'jawOpen', label: 'Mouth / Jaw Opening', group: 'Mouth' },
  { key: 'mouthSmileLeft', label: 'Smile-Related Movement (Left)', group: 'Mouth' },
  { key: 'mouthSmileRight', label: 'Smile-Related Movement (Right)', group: 'Mouth' },
  { key: 'mouthPucker', label: 'Mouth Pucker Movement', group: 'Mouth' },
];

/**
 * Converts MediaPipe faceBlendshapes[0].categories array into a plain
 * key -> score (0.00 to 1.00) object containing only tracked movement channels.
 */
export function extractTrackedBlendshapes(faceBlendshapes) {
  const categories = faceBlendshapes?.[0]?.categories;
  if (!categories || categories.length === 0) return null;

  const map = {};
  for (const cat of categories) {
    map[cat.categoryName] = Number(cat.score.toFixed(3));
  }

  const result = {};
  for (const item of TRACKED_BLENDSHAPES) {
    result[item.key] = map[item.key] ?? 0;
  }
  return result;
}

/**
 * Renders the real MediaPipe 478-landmark mesh, facial contours, and
 * bounding box onto a Canvas overlay matching the mirrored selfie video.
 */
export function drawFaceOverlay(ctx, landmarks, width, height, options = {}) {
  const { showMesh = true, showBoundingBox = true, mirrored = true } = options;

  ctx.clearRect(0, 0, width, height);
  if (!landmarks || landmarks.length === 0) return;

  ctx.save();
  if (mirrored) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }

  if (showMesh) {
    const drawingUtils = new DrawingUtils(ctx);
    // Subtle full tessellation mesh
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_TESSELATION, {
      color: 'rgba(37, 99, 235, 0.22)',
      lineWidth: 0.7,
    });
    // Crisp structural contours
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_FACE_OVAL, {
      color: 'rgba(37, 99, 235, 0.85)',
      lineWidth: 1.6,
    });
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYE, {
      color: 'rgba(16, 185, 129, 0.9)',
      lineWidth: 1.4,
    });
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYE, {
      color: 'rgba(16, 185, 129, 0.9)',
      lineWidth: 1.4,
    });
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_RIGHT_EYEBROW, {
      color: 'rgba(124, 58, 237, 0.85)',
      lineWidth: 1.4,
    });
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LEFT_EYEBROW, {
      color: 'rgba(124, 58, 237, 0.85)',
      lineWidth: 1.4,
    });
    drawingUtils.drawConnectors(landmarks, FaceLandmarker.FACE_LANDMARKS_LIPS, {
      color: 'rgba(245, 158, 11, 0.9)',
      lineWidth: 1.4,
    });
  }

  if (showBoundingBox) {
    const box = computeBoundingBox(landmarks, width, height);
    if (box) {
      const pad = 12;
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 5]);
      ctx.strokeRect(box.x - pad, box.y - pad, box.w + pad * 2, box.h + pad * 2);
      ctx.setLineDash([]);
    }
  }

  ctx.restore();
}
