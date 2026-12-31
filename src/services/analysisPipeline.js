/**
 * Unified Single-Photo Analysis Pipeline
 *
 * Accepts ONE photograph (uploaded or captured from webcam) and executes ALL
 * 8 supported analysis stages sequentially with real progress reporting.
 * Never asks for separate photos for each feature, and never fabricates data.
 */

import { detectImageLandmarks } from './mediaPipeService';
import { computeGeometryMetrics, extractHeadRotation } from './geometryMath';
import {
  validateImageQuality,
  analyzeSkinAppearance,
  buildHeatmapDataUrl,
  analyzePersonalColour,
} from './skinVisionEngine';
import { classifyFaceShape } from './faceShapeEngine';
import { generateStyleRecommendations } from './styleEngine';
import { generateSkincareGuidance } from './skincareEngine';
import { analyzeImagePixels } from './imageAnalysis';

export const PIPELINE_STAGES = [
  { id: 'validate', label: 'Image validation' },
  { id: 'detect', label: 'Face detection' },
  { id: 'landmarks', label: 'Facial landmark extraction' },
  { id: 'skin', label: 'Skin appearance analysis' },
  { id: 'colour', label: 'Colour analysis' },
  { id: 'geometry', label: 'Face geometry analysis' },
  { id: 'style', label: 'Style recommendation generation' },
  { id: 'report', label: 'Final report generation' },
];

function loadImageElement(dataUrl) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the supplied image file.'));
    img.src = dataUrl;
  });
}

function rasterizeImage(img, maxDim = 640) {
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
  const width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
  const height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(img, 0, 0, width, height);

  return {
    width,
    height,
    imageData: ctx.getImageData(0, 0, width, height),
  };
}

const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs the entire single-photo FaceSense AI pipeline.
 *
 * @param {string} dataUrl - Temporary in-memory data URL (never stored in DB)
 * @param {object} preferences - Optional style/budget preferences
 * @param {function} onProgress - Callback({ stageId, index, status, detail })
 */
export async function runFullPhotoAnalysis(dataUrl, preferences = {}, onProgress = () => {}) {
  const startedAt = new Date().toISOString();
  const startedMs = performance.now();

  // Stage 1: Image Validation
  onProgress({ stageId: 'validate', index: 0, status: 'running', detail: 'Checking resolution, exposure, and sharpness...' });
  const img = await loadImageElement(dataUrl);
  const { width, height, imageData } = rasterizeImage(img, 640);
  const imageQuality = validateImageQuality(imageData, img.naturalWidth || img.width, img.naturalHeight || img.height);
  const overallPixelAnalysis = analyzeImagePixels(imageData, 'luminance');
  onProgress({ stageId: 'validate', index: 0, status: 'done', detail: `Quality: ${imageQuality.qualityLevel} (${imageQuality.naturalWidth}×${imageQuality.naturalHeight})` });
  await pause(60);

  // Stage 2: Face Detection (MediaPipe IMAGE mode)
  onProgress({ stageId: 'detect', index: 1, status: 'running', detail: 'Loading MediaPipe Face Landmarker & detecting face...' });
  let mpResult = null;
  let detectError = null;
  try {
    mpResult = await detectImageLandmarks(img);
  } catch (err) {
    detectError = err?.message || 'MediaPipe model could not load (check internet connection).';
  }
  const landmarks = mpResult?.faceLandmarks?.[0] || null;
  const faceDetected = Boolean(landmarks && landmarks.length >= 468);

  if (!faceDetected) {
    onProgress({
      stageId: 'detect',
      index: 1,
      status: 'warn',
      detail: detectError || 'No front-facing face detected in this photo.',
    });
  } else {
    onProgress({
      stageId: 'detect',
      index: 1,
      status: 'done',
      detail: `Detected 1 face (${landmarks.length} landmarks available).`,
    });
  }

  // Stage 3: Facial Landmark Extraction
  onProgress({ stageId: 'landmarks', index: 2, status: 'running', detail: 'Extracting 478 normalized coordinates...' });
  const headRotation = mpResult?.facialTransformationMatrixes?.[0]?.data
    ? extractHeadRotation(mpResult.facialTransformationMatrixes[0].data)
    : null;

  onProgress({
    stageId: 'landmarks',
    index: 2,
    status: faceDetected ? 'done' : 'warn',
    detail: faceDetected ? `${landmarks.length} landmarks extracted.` : 'Skipped (no face detected).',
  });

  // Stage 4: Skin Appearance Analysis + Regional Heatmap
  onProgress({ stageId: 'skin', index: 3, status: 'running', detail: 'Analyzing forehead, cheeks, nose & chin pixels...' });
  const skinAnalysis = faceDetected
    ? analyzeSkinAppearance(imageData, landmarks, imageQuality)
    : { available: false, reason: detectError || 'No face detected — unable to locate skin regions.' };

  const heatmapPreviewUrl = buildHeatmapDataUrl(imageData, landmarks, 'luminance');
  const rednessHeatmapUrl = faceDetected ? buildHeatmapDataUrl(imageData, landmarks, 'redness') : null;
  const textureHeatmapUrl = faceDetected ? buildHeatmapDataUrl(imageData, landmarks, 'texture') : null;

  onProgress({
    stageId: 'skin',
    index: 3,
    status: skinAnalysis.available ? 'done' : 'warn',
    detail: skinAnalysis.available
      ? `Analyzed ${Object.keys(skinAnalysis.regions).length} facial regions.`
      : skinAnalysis.reason,
  });

  // Stage 5: Personal Colour Analysis
  onProgress({ stageId: 'colour', index: 4, status: 'running', detail: 'Computing CIELAB colour balance & undertone estimate...' });
  const colourAnalysis = analyzePersonalColour(skinAnalysis, imageQuality);
  onProgress({
    stageId: 'colour',
    index: 4,
    status: colourAnalysis.available ? 'done' : 'warn',
    detail: colourAnalysis.available
      ? `${colourAnalysis.undertone} (${colourAnalysis.confidence} confidence)`
      : colourAnalysis.reason,
  });

  // Stage 6: Face Geometry & Face Shape
  onProgress({ stageId: 'geometry', index: 5, status: 'running', detail: 'Measuring proportions, symmetry & face shape...' });
  const geometry = faceDetected ? computeGeometryMetrics(landmarks, width, height) : null;
  const faceShape = faceDetected
    ? classifyFaceShape(landmarks, width, height, geometry)
    : { available: false, reason: 'No face detected — geometry and face shape unavailable.' };

  onProgress({
    stageId: 'geometry',
    index: 5,
    status: faceShape.available ? 'done' : 'warn',
    detail: faceShape.available ? `Estimated shape: ${faceShape.shape}` : faceShape.reason,
  });

  // Stage 7: Style, Eyewear, Hairstyle & Skincare Recommendations
  onProgress({ stageId: 'style', index: 6, status: 'running', detail: 'Generating eyewear, outfit, hairstyle & skincare guidance...' });
  const styleRecommendations = generateStyleRecommendations(faceShape, colourAnalysis, preferences);
  const skincareGuidance = generateSkincareGuidance(skinAnalysis);
  onProgress({ stageId: 'style', index: 6, status: 'done', detail: 'Recommendations assembled.' });

  // Stage 8: Final Unified Report
  onProgress({ stageId: 'report', index: 7, status: 'running', detail: 'Building your complete 12-section personal report...' });
  const completedAt = new Date().toISOString();
  const durationSeconds = Math.max(1, Math.round((performance.now() - startedMs) / 1000));

  const reportPayload = {
    version: '2.0',
    faceDetected,
    detectError,
    landmarkCount: landmarks?.length || 0,
    imageQuality,
    geometry,
    headRotation,
    faceShape,
    skinAnalysis,
    colourAnalysis,
    styleRecommendations,
    skincareGuidance,
    overallPixelStats: overallPixelAnalysis.stats,
    pixelHistogram: overallPixelAnalysis.histogram,
    preferencesSnapshot: {
      budget: preferences.budget || 'mid',
      preferredStyles: preferences.preferredStyles || [],
    },
    // NOTE: Raw photo & generated heatmap URLs are kept IN MEMORY ONLY during
    // the current browser session — never written to Supabase or localStorage.
    transientVisuals: {
      sourcePreviewUrl: dataUrl,
      heatmapPreviewUrl,
      rednessHeatmapUrl,
      textureHeatmapUrl,
      landmarks,
      rasterWidth: width,
      rasterHeight: height,
    },
  };

  onProgress({ stageId: 'report', index: 7, status: 'done', detail: 'Complete personal report ready.' });

  return {
    startedAt,
    completedAt,
    durationSeconds,
    reportPayload,
  };
}
