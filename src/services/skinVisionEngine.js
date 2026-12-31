/**
 * Real Image Quality, Regional Skin Appearance & Personal Colour Engine
 *
 * Strictly image-processing & computer-vision calculations on HTML5 Canvas pixels.
 * ZERO random numbers or fabricated results.
 *
 * IMPORTANT BOUNDARIES:
 * - Does NOT diagnose skin diseases or medical conditions.
 * - Does NOT measure actual oil production, hydration, or skin temperature.
 * - Colour/undertone classification is tentative and explicitly gated by lighting quality.
 */

import { intensityToHeatmapRGB } from './imageAnalysis.js';

// Standard MediaPipe FaceMesh landmark indices defining the 5 skin analysis regions
export const SKIN_REGION_LANDMARKS = {
  forehead: {
    label: 'Forehead',
    indices: [10, 67, 109, 103, 104, 105, 9, 336, 334, 333, 332, 297, 338],
  },
  left_cheek: {
    label: 'Left Cheek',
    indices: [50, 101, 118, 119, 120, 47, 126, 209, 205, 207, 187, 123],
  },
  right_cheek: {
    label: 'Right Cheek',
    indices: [280, 330, 347, 348, 349, 277, 355, 429, 425, 427, 411, 352],
  },
  nose: {
    label: 'Nose Bridge & Tip',
    indices: [168, 197, 195, 5, 4, 1, 98, 327, 129, 358],
  },
  chin: {
    label: 'Chin',
    indices: [175, 199, 200, 18, 313, 406, 335, 273, 152, 148, 176, 149, 150],
  },
};

function rgbToHex(r, g, b) {
  const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    [clamp(r), clamp(g), clamp(b)]
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

/**
 * Converts sRGB [0..255] to approximate CIELAB [L*, a*, b*].
 * Used for perceptual lightness, redness (a*), and warmth/yellowness (b*).
 */
export function rgbToLab(r, g, b) {
  const toLinear = (v) => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  const rl = toLinear(r);
  const gl = toLinear(g);
  const bl = toLinear(b);

  const x = (rl * 0.4124564 + gl * 0.3575761 + bl * 0.1804375) / 0.95047;
  const y = rl * 0.2126729 + gl * 0.7151522 + bl * 0.072175;
  const z = (rl * 0.0193339 + gl * 0.119192 + bl * 0.9503041) / 1.08883;

  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
  const fx = f(x);
  const fy = f(y);
  const fz = f(z);

  return {
    L: 116 * fy - 16,
    a: 500 * (fx - fy),
    b: 200 * (fy - fz),
  };
}

/**
 * Step 1: Real Image Quality Validation (resolution, exposure, contrast, sharpness).
 */
export function validateImageQuality(imageData, naturalWidth, naturalHeight) {
  const { data, width, height } = imageData;
  const total = width * height;
  const luma = new Float32Array(total);

  let sumL = 0;
  let sumLSq = 0;
  let clippedDark = 0;
  let clippedBright = 0;

  for (let i = 0; i < total; i++) {
    const p = i * 4;
    const l = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
    luma[i] = l;
    sumL += l;
    sumLSq += l * l;
    if (l < 15) clippedDark += 1;
    if (l > 242) clippedBright += 1;
  }

  const meanBrightness = sumL / total;
  const contrastStd = Math.sqrt(Math.max(0, sumLSq / total - meanBrightness * meanBrightness));

  // Laplacian-like variance proxy for sharpness/blur
  let lapSum = 0;
  let lapSq = 0;
  let lapCount = 0;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const lap =
        luma[idx - 1] + luma[idx + 1] + luma[idx - width] + luma[idx + width] - 4 * luma[idx];
      lapSum += lap;
      lapSq += lap * lap;
      lapCount += 1;
    }
  }
  const lapMean = lapCount > 0 ? lapSum / lapCount : 0;
  const sharpnessVariance = lapCount > 0 ? lapSq / lapCount - lapMean * lapMean : 0;

  const darkPct = (clippedDark / total) * 100;
  const brightPct = (clippedBright / total) * 100;

  const issues = [];
  const checks = [];

  // Resolution check
  const minSide = Math.min(naturalWidth, naturalHeight);
  if (minSide >= 640) {
    checks.push({ label: 'Resolution', status: 'pass', detail: `${naturalWidth} × ${naturalHeight} px` });
  } else if (minSide >= 320) {
    checks.push({ label: 'Resolution', status: 'warn', detail: `${naturalWidth} × ${naturalHeight} px (moderate)` });
    issues.push('Image resolution is moderate; fine texture and visible pore estimates may be limited.');
  } else {
    checks.push({ label: 'Resolution', status: 'fail', detail: `${naturalWidth} × ${naturalHeight} px (low)` });
    issues.push('Image resolution is low (< 320px). Upload a clearer photo for reliable region stats.');
  }

  // Lighting / exposure check
  if (meanBrightness >= 75 && meanBrightness <= 195 && brightPct < 20 && darkPct < 25) {
    checks.push({ label: 'Lighting & Exposure', status: 'pass', detail: `Mean luma ${meanBrightness.toFixed(0)} / 255` });
  } else if (meanBrightness < 60) {
    checks.push({ label: 'Lighting & Exposure', status: 'warn', detail: `Underexposed (${meanBrightness.toFixed(0)} / 255)` });
    issues.push('Photo appears dim. Colour undertone and dark-spot estimates have reduced confidence.');
  } else if (meanBrightness > 205 || brightPct >= 20) {
    checks.push({ label: 'Lighting & Exposure', status: 'warn', detail: `Overexposed (${meanBrightness.toFixed(0)} / 255)` });
    issues.push('Strong highlights or overexposure detected. Undertone and texture confidence reduced.');
  } else {
    checks.push({ label: 'Lighting & Exposure', status: 'warn', detail: `Uneven lighting (${meanBrightness.toFixed(0)} / 255)` });
    issues.push('High contrast shadows or bright background detected.');
  }

  // Sharpness check
  if (sharpnessVariance >= 140) {
    checks.push({ label: 'Sharpness', status: 'pass', detail: `Variance ${sharpnessVariance.toFixed(0)}` });
  } else if (sharpnessVariance >= 45) {
    checks.push({ label: 'Sharpness', status: 'warn', detail: `Soft focus (${sharpnessVariance.toFixed(0)})` });
    issues.push('Photo is slightly soft; surface texture estimates are approximate.');
  } else {
    checks.push({ label: 'Sharpness', status: 'warn', detail: `Low sharpness (${sharpnessVariance.toFixed(0)})` });
    issues.push('Low sharpness or motion blur detected.');
  }

  // Contrast check
  if (contrastStd >= 35) {
    checks.push({ label: 'Dynamic Range', status: 'pass', detail: `Std dev ${contrastStd.toFixed(1)}` });
  } else {
    checks.push({ label: 'Dynamic Range', status: 'warn', detail: `Flat contrast (${contrastStd.toFixed(1)})` });
    issues.push('Low contrast reduces visual differentiation between facial regions.');
  }

  const passCount = checks.filter((c) => c.status === 'pass').length;
  const failCount = checks.filter((c) => c.status === 'fail').length;
  const qualityLevel =
    failCount > 0 ? 'Low' : passCount === checks.length ? 'High' : passCount >= 2 ? 'Moderate' : 'Low';

  return {
    naturalWidth,
    naturalHeight,
    meanBrightness: Number(meanBrightness.toFixed(1)),
    contrastStd: Number(contrastStd.toFixed(1)),
    sharpnessVariance: Number(sharpnessVariance.toFixed(1)),
    clippedDarkPct: Number(darkPct.toFixed(1)),
    clippedBrightPct: Number(brightPct.toFixed(1)),
    checks,
    issues,
    qualityLevel,
    lightingSuitableForColour: meanBrightness >= 70 && meanBrightness <= 200 && brightPct < 22,
    resolutionSuitableForPores: minSide >= 720 && sharpnessVariance >= 120,
  };
}

/**
 * Samples pixel coordinates inside the bounding box of a landmark subset,
 * skipping extreme dark/specular highlight outliers.
 */
function sampleRegionPixels(imageData, landmarks, indices) {
  const { data, width, height } = imageData;
  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  for (const idx of indices) {
    const pt = landmarks[idx];
    if (!pt) continue;
    const px = pt.x * width;
    const py = pt.y * height;
    if (px < minX) minX = px;
    if (px > maxX) maxX = px;
    if (py < minY) minY = py;
    if (py > maxY) maxY = py;
  }

  const x0 = Math.max(1, Math.floor(minX));
  const x1 = Math.min(width - 2, Math.ceil(maxX));
  const y0 = Math.max(1, Math.floor(minY));
  const y1 = Math.min(height - 2, Math.ceil(maxY));

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumL = 0;
  let sumA = 0;
  let sumBv = 0;
  let sumLSq = 0;
  let gradSum = 0;
  let darkSpotCount = 0;
  let rednessLikeCount = 0;
  let count = 0;
  const lumas = [];

  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const p = (y * width + x) * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      // Exclude blown-out glare or deep shadow pixels from skin metrics
      if (luma < 22 || luma > 246) continue;

      const lab = rgbToLab(r, g, b);
      sumR += r;
      sumG += g;
      sumB += b;
      sumL += lab.L;
      sumA += lab.a;
      sumBv += lab.b;
      sumLSq += lab.L * lab.L;
      lumas.push(lab.L);

      // Local gradient magnitude (surface texture proxy)
      const pRight = (y * width + (x + 1)) * 4;
      const pDown = ((y + 1) * width + x) * 4;
      const lr = 0.299 * data[pRight] + 0.587 * data[pRight + 1] + 0.114 * data[pRight + 2];
      const ld = 0.299 * data[pDown] + 0.587 * data[pDown + 1] + 0.114 * data[pDown + 2];
      gradSum += Math.hypot(lr - luma, ld - luma);
      count += 1;
    }
  }

  if (count === 0) return null;

  const meanL = sumL / count;
  const meanA = sumA / count;
  const meanB = sumBv / count;
  const meanR = sumR / count;
  const meanG = sumG / count;
  const meanBlue = sumB / count;
  const stdL = Math.sqrt(Math.max(0, sumLSq / count - meanL * meanL));
  const textureGradient = gradSum / count;

  // Count dark-spot/pigmentation-like outlier pixels & redness-like outlier pixels
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      const p = (y * width + x) * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;
      if (luma < 22 || luma > 246) continue;

      const lab = rgbToLab(r, g, b);
      if (lab.L < meanL - Math.max(9, stdL * 1.45)) darkSpotCount += 1;
      if (lab.a > meanA + 5.5) rednessLikeCount += 1;
    }
  }

  return {
    bounds: { x: x0, y: y0, w: Math.max(1, x1 - x0), h: Math.max(1, y1 - y0) },
    pixelCount: count,
    meanRGB: {
      r: Number(meanR.toFixed(1)),
      g: Number(meanG.toFixed(1)),
      b: Number(meanBlue.toFixed(1)),
    },
    hex: rgbToHex(meanR, meanG, meanBlue),
    lab: {
      L: Number(meanL.toFixed(1)),
      a: Number(meanA.toFixed(1)),
      b: Number(meanB.toFixed(1)),
    },
    toneStdDev: Number(stdL.toFixed(1)),
    textureGradient: Number(textureGradient.toFixed(2)),
    darkSpotPct: Number(((darkSpotCount / count) * 100).toFixed(1)),
    rednessLikePct: Number(((rednessLikeCount / count) * 100).toFixed(1)),
  };
}

/**
 * Step 4: Real Facial Region Skin Appearance Analysis.
 */
export function analyzeSkinAppearance(imageData, landmarks, quality) {
  if (!landmarks || landmarks.length < 468) {
    return { available: false, reason: 'Facial landmarks are required for region-based skin analysis.' };
  }

  const regions = {};
  const validRegions = [];

  for (const [id, spec] of Object.entries(SKIN_REGION_LANDMARKS)) {
    const metrics = sampleRegionPixels(imageData, landmarks, spec.indices);
    if (metrics) {
      regions[id] = { id, label: spec.label, ...metrics };
      validRegions.push(regions[id]);
    }
  }

  if (validRegions.length === 0) {
    return { available: false, reason: 'Unable to sample valid skin pixels inside detected regions.' };
  }

  const avg = (arr) => arr.reduce((s, v) => s + v, 0) / arr.length;
  const meanL = avg(validRegions.map((r) => r.lab.L));
  const meanA = avg(validRegions.map((r) => r.lab.a));
  const meanB = avg(validRegions.map((r) => r.lab.b));
  const meanTexture = avg(validRegions.map((r) => r.textureGradient));
  const meanDarkSpotPct = avg(validRegions.map((r) => r.darkSpotPct));
  const meanRednessPct = avg(validRegions.map((r) => r.rednessLikePct));

  // Cross-region tone spread (real indicator of uneven tone vs lighting gradient)
  const lSpread = Math.sqrt(
    avg(validRegions.map((r) => Math.pow(r.lab.L - meanL, 2)))
  );
  const aSpread = Math.sqrt(
    avg(validRegions.map((r) => Math.pow(r.lab.a - meanA, 2)))
  );

  // Build objective, non-medical observations strictly from real pixel stats
  const observations = [];

  observations.push({
    key: 'tone_evenness',
    title: 'Skin Tone Evenness (Visual)',
    level: lSpread < 5.5 ? 'Relatively even' : lSpread < 10 ? 'Mild regional variation' : 'Notable variation',
    metric: `L* spread: ${lSpread.toFixed(1)}`,
    confidence: quality.qualityLevel,
    detail:
      lSpread < 5.5
        ? 'Measured luminance across forehead, cheeks, nose, and chin is fairly consistent.'
        : 'Light/shadow differences or visible tone variation detected between facial regions. Confirm under even daylight.',
  });

  observations.push({
    key: 'dark_spots',
    title: 'Dark Spots / Pigmentation-Like Contrast',
    level: meanDarkSpotPct < 5 ? 'Minimal visible contrast' : meanDarkSpotPct < 11 ? 'Moderate localized contrast' : 'Higher localized contrast',
    metric: `${meanDarkSpotPct.toFixed(1)}% outlier pixels`,
    confidence: quality.lightingSuitableForColour ? 'Moderate' : 'Low',
    detail:
      'Measures pixels significantly darker than each region’s local average. Facial hair, freckles, or shadows can raise this percentage.',
  });

  observations.push({
    key: 'redness',
    title: 'Redness-Like Distribution',
    level: meanRednessPct < 5 && aSpread < 3.5 ? 'Even a* balance' : meanRednessPct < 12 ? 'Mild localized redness-like tone' : 'Notable localized redness-like tone',
    metric: `${meanRednessPct.toFixed(1)}% higher-a* pixels`,
    confidence: quality.lightingSuitableForColour ? 'Moderate' : 'Low',
    detail:
      'Derived from CIELAB a* shifts relative to each region’s baseline. Warm room lighting or camera auto-white-balance can affect this metric.',
  });

  observations.push({
    key: 'texture',
    title: 'Surface Texture Variance',
    level: meanTexture < 6.5 ? 'Smooth appearance' : meanTexture < 12 ? 'Moderate texture detail' : 'Higher surface variation',
    metric: `Gradient ${meanTexture.toFixed(2)}`,
    confidence: quality.resolutionSuitableForPores ? 'Moderate' : 'Low',
    detail:
      'Mean pixel-to-pixel luminance gradient across sampled regions. Camera sharpening, compression, or fine facial hair also influence this value.',
  });

  observations.push({
    key: 'pores',
    title: 'Visible Pore Detail',
    level: quality.resolutionSuitableForPores
      ? 'Estimated via high-frequency texture'
      : 'Insufficient resolution',
    metric: quality.resolutionSuitableForPores
      ? `Check cheek texture (${(regions.left_cheek?.textureGradient ?? meanTexture).toFixed(2)})`
      : 'Requires sharper close-up',
    confidence: quality.resolutionSuitableForPores ? 'Low–Moderate' : 'Unavailable',
    detail: quality.resolutionSuitableForPores
      ? 'High-resolution image allows rough surface texture inspection, but ordinary photos cannot definitively measure pore size or sebum.'
      : 'Photo resolution or sharpness is below the threshold needed for reliable visible pore observations.',
  });

  return {
    available: true,
    regions,
    summary: {
      meanL: Number(meanL.toFixed(1)),
      meanA: Number(meanA.toFixed(1)),
      meanB: Number(meanB.toFixed(1)),
      toneSpreadL: Number(lSpread.toFixed(1)),
      rednessSpreadA: Number(aSpread.toFixed(1)),
      meanTexture: Number(meanTexture.toFixed(2)),
      meanDarkSpotPct: Number(meanDarkSpotPct.toFixed(1)),
      meanRednessPct: Number(meanRednessPct.toFixed(1)),
      representativeHex: rgbToHex(
        avg(validRegions.map((r) => r.meanRGB.r)),
        avg(validRegions.map((r) => r.meanRGB.g)),
        avg(validRegions.map((r) => r.meanRGB.b))
      ),
    },
    observations,
  };
}

/**
 * Generates a real data-URL heatmap focusing on measured pixel intensity / redness /
 * texture inside the detected facial bounding area.
 */
export function buildHeatmapDataUrl(imageData, landmarks, mode = 'luminance') {
  const { data, width, height } = imageData;
  const out = new Uint8ClampedArray(data.length);

  const luma = new Float32Array(width * height);
  for (let i = 0; i < width * height; i++) {
    const p = i * 4;
    luma[i] = 0.299 * data[p] + 0.587 * data[p + 1] + 0.114 * data[p + 2];
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];

      let norm = luma[idx] / 255;
      if (mode === 'redness') {
        const lab = rgbToLab(r, g, b);
        norm = Math.max(0, Math.min(1, (lab.a + 5) / 35));
      } else if (mode === 'texture') {
        let grad = 0;
        if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
          grad = Math.hypot(
            luma[idx + 1] - luma[idx - 1],
            luma[idx + width] - luma[idx - width]
          );
        }
        norm = Math.min(1, grad / 75);
      }

      const [hr, hg, hb] = intensityToHeatmapRGB(norm);
      out[p] = hr;
      out[p + 1] = hg;
      out[p + 2] = hb;
      out[p + 3] = 255;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.putImageData(new ImageData(out, width, height), 0, 0);

  // Subtle dashed labels on the 5 analyzed facial regions
  if (landmarks && landmarks.length >= 468) {
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.fillStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 3]);
    ctx.font = '600 10px Inter, sans-serif';
    ctx.textAlign = 'center';

    for (const spec of Object.values(SKIN_REGION_LANDMARKS)) {
      let minX = width;
      let maxX = 0;
      let minY = height;
      let maxY = 0;
      for (const idx of spec.indices) {
        const pt = landmarks[idx];
        if (!pt) continue;
        minX = Math.min(minX, pt.x * width);
        maxX = Math.max(maxX, pt.x * width);
        minY = Math.min(minY, pt.y * height);
        maxY = Math.max(maxY, pt.y * height);
      }
      if (maxX > minX && maxY > minY) {
        ctx.strokeRect(minX, minY, maxX - minX, maxY - minY);
        ctx.fillText(spec.label.split(' ')[0], (minX + maxX) / 2, minY - 4);
      }
    }
    ctx.setLineDash([]);
  }

  return canvas.toDataURL('image/png');
}

/**
 * Step 5: Tentative Personal Colour & Undertone Analysis (CIELAB-based).
 * Always surfaces lighting limitations when exposure/white balance is uncertain.
 */
export function analyzePersonalColour(skinResult, quality) {
  if (!skinResult?.available) {
    return {
      available: false,
      reason: 'Colour analysis requires valid facial skin region sampling.',
    };
  }

  const { meanL, meanA, meanB, representativeHex } = skinResult.summary;
  // Individual Typology Angle (ITA°-like warmth/depth estimate using CIELAB)
  const itaAngle = Number(((Math.atan2(meanL - 50, meanB) * 180) / Math.PI).toFixed(1));
  const warmthDiff = meanB - meanA;

  let undertone = 'Neutral-leaning';
  let confidence = quality.lightingSuitableForColour ? 'Moderate' : 'Low';
  const limitations = [
    'Phone/webcam white balance and room lighting strongly shift perceived warmth or coolness.',
    'Seasonal colour typing cannot be reliably confirmed from a single uncalibrated photograph.',
  ];

  if (!quality.lightingSuitableForColour) {
    undertone = 'Uncertain (lighting limited)';
    confidence = 'Low';
    limitations.unshift('Image exposure is outside the balanced range; showing a versatile neutral palette as fallback.');
  } else if (warmthDiff >= 6.5 && meanB >= 14) {
    undertone = 'Warm-leaning';
  } else if (warmthDiff <= 1.2 || meanA >= meanB + 1.5) {
    undertone = 'Cool-leaning';
  } else {
    undertone = 'Neutral-leaning';
  }

  const palettes = {
    'Warm-leaning': {
      core: [
        { name: 'Warm Navy', hex: '#1E3A5F' },
        { name: 'Olive Green', hex: '#556B2F' },
        { name: 'Terracotta', hex: '#C05A3C' },
        { name: 'Camel', hex: '#C19A6B' },
        { name: 'Cream Ivory', hex: '#F5EFE0' },
        { name: 'Rust Amber', hex: '#9A4423' },
      ],
      shirts: [
        { name: 'Off-White Oxford', hex: '#F7F3E8' },
        { name: 'Sage Chambray', hex: '#7D9178' },
        { name: 'Warm Sky Blue', hex: '#6088AD' },
      ],
      tshirts: [
        { name: 'Forest Olive', hex: '#4F5D3A' },
        { name: 'Warm Charcoal', hex: '#3A3834' },
        { name: 'Rust Clay', hex: '#A94F35' },
      ],
      trousers: [
        { name: 'Khaki Sand', hex: '#B8A081' },
        { name: 'Espresso Brown', hex: '#4B3A2F' },
        { name: 'Dark Indigo', hex: '#22334D' },
      ],
      accessories: [
        { name: 'Brushed Gold', hex: '#C5A059' },
        { name: 'Cognac Leather', hex: '#8B4F2B' },
        { name: 'Tortoiseshell', hex: '#5C3A21' },
      ],
    },
    'Cool-leaning': {
      core: [
        { name: 'True Navy', hex: '#1B2D52' },
        { name: 'Slate Blue', hex: '#4A6FA5' },
        { name: 'Burgundy', hex: '#6E2236' },
        { name: 'Crisp White', hex: '#F8FAFC' },
        { name: 'Cool Grey', hex: '#64748B' },
        { name: 'Emerald Teal', hex: '#0F6B66' },
      ],
      shirts: [
        { name: 'Crisp Optic White', hex: '#F8FAFC' },
        { name: 'Ice Blue', hex: '#BCD4EC' },
        { name: 'Soft Lavender', hex: '#C7C1E0' },
      ],
      tshirts: [
        { name: 'Charcoal Slate', hex: '#334155' },
        { name: 'Pine Teal', hex: '#1B5E5A' },
        { name: 'Deep Plum', hex: '#51355A' },
      ],
      trousers: [
        { name: 'Graphite Grey', hex: '#3F4754' },
        { name: 'Midnight Navy', hex: '#172033' },
        { name: 'Stone Grey', hex: '#CBD5E1' },
      ],
      accessories: [
        { name: 'Brushed Silver', hex: '#94A3B8' },
        { name: 'Black Leather', hex: '#1F2937' },
        { name: 'Cool Gunmetal', hex: '#475569' },
      ],
    },
    'Neutral-leaning': {
      core: [
        { name: 'Midnight Blue', hex: '#1E3250' },
        { name: 'Soft Teal', hex: '#3C7A89' },
        { name: 'Muted Rose', hex: '#9D6B73' },
        { name: 'Warm Stone', hex: '#A8A29E' },
        { name: 'Soft White', hex: '#F4F4F1' },
        { name: 'Deep Forest', hex: '#2D4F43' },
      ],
      shirts: [
        { name: 'Soft White', hex: '#F4F4F1' },
        { name: 'Powder Blue', hex: '#93B4D1' },
        { name: 'Muted Sage', hex: '#889B8B' },
      ],
      tshirts: [
        { name: 'Slate Navy', hex: '#2C3E57' },
        { name: 'Heather Taupe', hex: '#8A817C' },
        { name: 'Deep Burgundy', hex: '#632B3A' },
      ],
      trousers: [
        { name: 'Taupe Chino', hex: '#9A8F82' },
        { name: 'Slate Charcoal', hex: '#374151' },
        { name: 'Classic Indigo', hex: '#283852' },
      ],
      accessories: [
        { name: 'Satin Steel', hex: '#7C8794' },
        { name: 'Dark Chestnut', hex: '#5A3D2E' },
        { name: 'Matte Gold / Silver', hex: '#A39782' },
      ],
    },
  };

  const chosenKey = palettes[undertone] ? undertone : 'Neutral-leaning';

  return {
    available: true,
    undertone,
    confidence,
    sampledSkinHex: representativeHex,
    metrics: {
      meanL,
      meanA,
      meanB,
      warmthDiff: Number(warmthDiff.toFixed(1)),
      itaAngle,
    },
    palette: palettes[chosenKey],
    limitations,
  };
}
