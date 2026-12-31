/**
 * Geometric Face Shape Estimation Engine
 *
 * Uses real MediaPipe 478-landmark proportions only — never fabricates ratios.
 * Categories: Oval, Round, Square, Diamond, Heart, Oblong.
 */

export function classifyFaceShape(landmarks, width = 1, height = 1, geometry = null) {
  if (!landmarks || landmarks.length < 468 || !geometry) {
    return {
      available: false,
      reason: 'Facial landmarks are required to estimate face shape proportions.',
    };
  }

  const dist = (i, j) => {
    const dx = (landmarks[i].x - landmarks[j].x) * width;
    const dy = (landmarks[i].y - landmarks[j].y) * height;
    return Math.hypot(dx, dy);
  };

  const foreheadWidth = dist(103, 332);
  const cheekWidth = geometry.faceWidthPx || dist(234, 454);
  const jawWidth = dist(172, 397);
  const faceHeight = geometry.faceHeightPx || dist(10, 152);

  if (cheekWidth <= 0 || faceHeight <= 0) {
    return { available: false, reason: 'Invalid landmark scale.' };
  }

  const lengthToWidth = faceHeight / cheekWidth;
  const foreheadToCheek = foreheadWidth / cheekWidth;
  const jawToCheek = jawWidth / cheekWidth;
  const foreheadToJaw = jawWidth > 0 ? foreheadWidth / jawWidth : 1;

  // Transparent deterministic scoring rules (not random!)
  let shape = 'Oval';
  let explanation =
    'Balanced face length-to-width proportion with gently tapered forehead and jawline.';

  if (lengthToWidth >= 1.48) {
    shape = 'Oblong';
    explanation =
      'Face height is noticeably greater than cheekbone width with relatively even horizontal width across regions.';
  } else if (foreheadToCheek <= 0.88 && jawToCheek <= 0.82) {
    shape = 'Diamond';
    explanation =
      'Cheekbones measure wider than both the forehead and jawline, creating tapered upper and lower thirds.';
  } else if (foreheadToJaw >= 1.15 && jawToCheek <= 0.84) {
    shape = 'Heart';
    explanation =
      'Forehead measures noticeably wider than the jawline, tapering smoothly toward the chin.';
  } else if (lengthToWidth <= 1.24 && jawToCheek >= 0.85) {
    shape = 'Square';
    explanation =
      'Face length and width are close in proportion with a strong, relatively broad jawline.';
  } else if (lengthToWidth <= 1.26 && jawToCheek < 0.85) {
    shape = 'Round';
    explanation =
      'Shorter length-to-width ratio with softer, narrower taper from cheekbones down to the jaw.';
  } else {
    shape = 'Oval';
    explanation =
      'Length exceeds width moderately while forehead and jawline remain balanced relative to cheekbones.';
  }

  return {
    available: true,
    shape,
    explanation,
    confidence: 'Moderate (front-facing photo works best)',
    ratios: {
      lengthToWidth: Number(lengthToWidth.toFixed(2)),
      foreheadToCheek: Number(foreheadToCheek.toFixed(2)),
      jawToCheek: Number(jawToCheek.toFixed(2)),
      foreheadWidthPx: Number(foreheadWidth.toFixed(1)),
      jawWidthPx: Number(jawWidth.toFixed(1)),
    },
    caveat:
      'Head tilt, camera lens distortion (close selfies), and hairstyle can shift apparent face shape.',
  };
}
