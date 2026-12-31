/**
 * Facial Geometry & Region Mapping Utilities
 *
 * Provides pure math helpers to calculate normalized distances, bounding
 * boxes, left-right symmetry comparisons, and head rotation angles from
 * real MediaPipe 468/478 landmarks & transformation matrices.
 */

export const FACIAL_REGIONS = [
  {
    id: 'forehead',
    name: 'Forehead',
    landmarkRange: 'Landmarks 10, 67, 109, 297, 338',
    description: 'Upper facial plane spanning from brow ridge to hairline boundary.',
    color: '#2563EB',
  },
  {
    id: 'left_cheek',
    name: 'Left Cheek',
    landmarkRange: 'Landmarks 50, 101, 118, 205, 207',
    description: 'Subject-left zygomatic and mid-cheek contour region.',
    color: '#0EA5E9',
  },
  {
    id: 'right_cheek',
    name: 'Right Cheek',
    landmarkRange: 'Landmarks 280, 330, 347, 425, 427',
    description: 'Subject-right zygomatic and mid-cheek contour region.',
    color: '#6366F1',
  },
  {
    id: 'nose',
    name: 'Nose Bridge & Tip',
    landmarkRange: 'Landmarks 1, 4, 6, 168, 195, 197',
    description: 'Central vertical midline reference used for symmetry alignment.',
    color: '#7C3AED',
  },
  {
    id: 'eyes',
    name: 'Eyes & Periocular',
    landmarkRange: 'Left: 33–133 · Right: 263–362',
    description: 'Eye width, opening aperture ratio, and inter-ocular spacing.',
    color: '#10B981',
  },
  {
    id: 'lips',
    name: 'Lips & Mouth',
    landmarkRange: 'Landmarks 0, 13, 14, 17, 61, 291',
    description: 'Mouth corner span, vertical opening, and upper/lower vermilion contour.',
    color: '#F59E0B',
  },
  {
    id: 'chin',
    name: 'Chin',
    landmarkRange: 'Landmarks 152, 175, 199, 200',
    description: 'Inferior facial point (menton) used for total face height.',
    color: '#EF4444',
  },
  {
    id: 'jawline',
    name: 'Jawline',
    landmarkRange: 'Landmarks 234, 132, 152, 361, 454',
    description: 'Outer mandibular contour defining lower facial width and taper.',
    color: '#475569',
  },
];

export function distance2D(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

/**
 * Computes normalized bounding box in pixel coordinates from MediaPipe landmarks.
 */
export function computeBoundingBox(landmarks, width, height) {
  if (!landmarks || landmarks.length === 0) return null;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const pt of landmarks) {
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }

  return {
    x: minX * width,
    y: minY * height,
    w: (maxX - minX) * width,
    h: (maxY - minY) * height,
  };
}

/**
 * Computes geometric measurements from real MediaPipe 468/478 landmarks.
 * Returns null if landmarks are unavailable — never fabricates numbers.
 */
export function computeGeometryMetrics(landmarks, width = 1, height = 1) {
  if (!landmarks || landmarks.length < 468) return null;

  const scalePt = (p) => ({ x: p.x * width, y: p.y * height });
  const top = scalePt(landmarks[10]);      // Forehead top
  const chin = scalePt(landmarks[152]);    // Chin bottom
  const leftEdge = scalePt(landmarks[234]);
  const rightEdge = scalePt(landmarks[454]);
  const jawLeft = scalePt(landmarks[172]);
  const jawRight = scalePt(landmarks[397]);
  const noseTip = scalePt(landmarks[1]);
  const leftEyeOuter = scalePt(landmarks[33]);
  const leftEyeInner = scalePt(landmarks[133]);
  const rightEyeInner = scalePt(landmarks[362]);
  const rightEyeOuter = scalePt(landmarks[263]);
  const mouthLeft = scalePt(landmarks[61]);
  const mouthRight = scalePt(landmarks[291]);
  const noseLeft = scalePt(landmarks[129]);
  const noseRight = scalePt(landmarks[358]);

  const faceWidth = distance2D(leftEdge, rightEdge);
  const faceHeight = distance2D(top, chin);
  const jawWidth = distance2D(jawLeft, jawRight);
  const leftHalf = distance2D(noseTip, leftEdge);
  const rightHalf = distance2D(noseTip, rightEdge);
  const leftEyeWidth = distance2D(leftEyeOuter, leftEyeInner);
  const rightEyeWidth = distance2D(rightEyeInner, rightEyeOuter);
  const mouthWidth = distance2D(mouthLeft, mouthRight);
  const noseWidth = distance2D(noseLeft, noseRight);
  const interOcular = distance2D(leftEyeInner, rightEyeInner);

  const symmetryRatio =
    Math.max(leftHalf, rightHalf) > 0
      ? Math.min(leftHalf, rightHalf) / Math.max(leftHalf, rightHalf)
      : 0;

  return {
    faceWidthPx: Number(faceWidth.toFixed(1)),
    faceHeightPx: Number(faceHeight.toFixed(1)),
    widthToHeightRatio: faceHeight > 0 ? Number((faceWidth / faceHeight).toFixed(3)) : 0,
    leftHalfWidthPx: Number(leftHalf.toFixed(1)),
    rightHalfWidthPx: Number(rightHalf.toFixed(1)),
    symmetryPct: Number((symmetryRatio * 100).toFixed(1)),
    leftEyeWidthPx: Number(leftEyeWidth.toFixed(1)),
    rightEyeWidthPx: Number(rightEyeWidth.toFixed(1)),
    interOcularPx: Number(interOcular.toFixed(1)),
    interOcularRatio: faceWidth > 0 ? Number((interOcular / faceWidth).toFixed(3)) : 0,
    jawlineRatio: faceWidth > 0 ? Number((jawWidth / faceWidth).toFixed(3)) : 0,
    noseWidthPx: Number(noseWidth.toFixed(1)),
    mouthWidthPx: Number(mouthWidth.toFixed(1)),
  };
}

/**
 * Extracts approximate Pitch, Yaw, and Roll (in degrees) from MediaPipe's
 * 4x4 column-major facialTransformationMatrixes[0].data array.
 */
export function extractHeadRotation(matrixData) {
  if (!matrixData || matrixData.length < 16) return null;

  // Column-major 3x3 rotation block
  const r00 = matrixData[0];
  const r10 = matrixData[1];
  const r20 = matrixData[2];
  const r21 = matrixData[6];
  const r22 = matrixData[10];

  const sy = Math.sqrt(r00 * r00 + r10 * r10);
  const singular = sy < 1e-6;

  let pitchRad;
  let yawRad;
  let rollRad;

  if (!singular) {
    pitchRad = Math.atan2(r21, r22);
    yawRad = Math.atan2(-r20, sy);
    rollRad = Math.atan2(r10, r00);
  } else {
    pitchRad = Math.atan2(-matrixData[9], matrixData[5]);
    yawRad = Math.atan2(-r20, sy);
    rollRad = 0;
  }

  const toDeg = (rad) => Number(((rad * 180) / Math.PI).toFixed(1));
  return {
    pitch: toDeg(pitchRad),
    yaw: toDeg(yawRad),
    roll: toDeg(rollRad),
  };
}
