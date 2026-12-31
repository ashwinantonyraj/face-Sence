/**
 * Real Image Pixel Analysis & Heatmap Computation
 *
 * IMPORTANT DISCLAIMER:
 * Heatmap colours represent measured image pixel intensity / colour luminance
 * (0-255 scale) from the supplied image or video frame. They do NOT represent
 * body temperature, blood flow, skin health, or medical findings.
 */

/**
 * Maps a normalized value t in [0, 1] to an RGB colour:
 * - 0.00 (Lower measured intensity) -> Blue   (#2563EB)
 * - 0.35 (Medium intensity)         -> Green  (#10B981)
 * - 0.70 (Medium-high intensity)    -> Yellow (#F59E0B)
 * - 1.00 (Higher measured intensity)-> Red    (#EF4444)
 */
export function intensityToHeatmapRGB(t) {
  const value = Math.max(0, Math.min(1, t));

  const stops = [
    { pos: 0.0, r: 37, g: 99, b: 235 },   // Blue
    { pos: 0.35, r: 16, g: 185, b: 129 }, // Green
    { pos: 0.7, r: 245, g: 158, b: 11 },  // Yellow
    { pos: 1.0, r: 239, g: 68, b: 68 },   // Red
  ];

  for (let i = 0; i < stops.length - 1; i++) {
    const start = stops[i];
    const end = stops[i + 1];
    if (value >= start.pos && value <= end.pos) {
      const localT = (value - start.pos) / (end.pos - start.pos);
      return [
        Math.round(start.r + (end.r - start.r) * localT),
        Math.round(start.g + (end.g - start.g) * localT),
        Math.round(start.b + (end.b - start.b) * localT),
      ];
    }
  }
  return [239, 68, 68];
}

/**
 * Computes real pixel intensity, RGB distribution, and simple local
 * gradient (texture) variance from an ImageData object.
 *
 * @param {ImageData} imageData - Raw RGBA pixel buffer from Canvas
 * @param {'luminance'|'red'|'contrast'|'saturation'} mode
 */
export function analyzeImagePixels(imageData, mode = 'luminance') {
  const { data, width, height } = imageData;
  const totalPixels = width * height;
  const heatmapBuffer = new Uint8ClampedArray(data.length);

  let sumR = 0;
  let sumG = 0;
  let sumB = 0;
  let sumLuma = 0;
  let sumLumaSq = 0;
  let minLuma = 255;
  let maxLuma = 0;

  // Histogram buckets (8 bins across 0-255 for clean chart visualization)
  const histogram = Array.from({ length: 8 }, (_, idx) => ({
    range: `${idx * 32}–${idx * 32 + 31}`,
    count: 0,
    red: 0,
    green: 0,
    blue: 0,
  }));

  // First pass: luminance array for contrast/texture gradient calculations
  const lumaArray = new Float32Array(totalPixels);
  for (let i = 0; i < totalPixels; i++) {
    const p = i * 4;
    const r = data[p];
    const g = data[p + 1];
    const b = data[p + 2];
    const luma = 0.299 * r + 0.587 * g + 0.114 * b;
    lumaArray[i] = luma;

    sumR += r;
    sumG += g;
    sumB += b;
    sumLuma += luma;
    sumLumaSq += luma * luma;
    if (luma < minLuma) minLuma = luma;
    if (luma > maxLuma) maxLuma = luma;

    const bin = Math.min(7, Math.floor(luma / 32));
    histogram[bin].count += 1;
    histogram[Math.min(7, Math.floor(r / 32))].red += 1;
    histogram[Math.min(7, Math.floor(g / 32))].green += 1;
    histogram[Math.min(7, Math.floor(b / 32))].blue += 1;
  }

  let gradientSum = 0;
  let gradientCount = 0;

  // Second pass: generate heatmap RGBA pixels
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = y * width + x;
      const p = idx * 4;
      const r = data[p];
      const g = data[p + 1];
      const b = data[p + 2];
      const luma = lumaArray[idx];

      // Simple Sobel-like horizontal + vertical magnitude for texture metric
      let localGrad = 0;
      if (x > 0 && x < width - 1 && y > 0 && y < height - 1) {
        const gx = lumaArray[idx + 1] - lumaArray[idx - 1];
        const gy = lumaArray[idx + width] - lumaArray[idx - width];
        localGrad = Math.sqrt(gx * gx + gy * gy);
        gradientSum += localGrad;
        gradientCount += 1;
      }

      let normalized = luma / 255;
      if (mode === 'red') {
        normalized = r / 255;
      } else if (mode === 'contrast') {
        normalized = Math.min(1, localGrad / 90);
      } else if (mode === 'saturation') {
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        normalized = maxC === 0 ? 0 : (maxC - minC) / maxC;
      }

      const [hr, hg, hb] = intensityToHeatmapRGB(normalized);
      heatmapBuffer[p] = hr;
      heatmapBuffer[p + 1] = hg;
      heatmapBuffer[p + 2] = hb;
      heatmapBuffer[p + 3] = 255;
    }
  }

  const meanLuma = sumLuma / totalPixels;
  const variance = Math.max(0, sumLumaSq / totalPixels - meanLuma * meanLuma);
  const stdDev = Math.sqrt(variance);
  const meanTextureGradient = gradientCount > 0 ? gradientSum / gradientCount : 0;

  return {
    heatmapImageData: new ImageData(heatmapBuffer, width, height),
    stats: {
      width,
      height,
      totalPixels,
      meanRed: Number((sumR / totalPixels).toFixed(1)),
      meanGreen: Number((sumG / totalPixels).toFixed(1)),
      meanBlue: Number((sumB / totalPixels).toFixed(1)),
      meanIntensity: Number(meanLuma.toFixed(1)),
      stdDeviation: Number(stdDev.toFixed(1)),
      minIntensity: Number(minLuma.toFixed(1)),
      maxIntensity: Number(maxLuma.toFixed(1)),
      textureGradient: Number(meanTextureGradient.toFixed(2)),
    },
    histogram: histogram.map((b) => ({
      ...b,
      pct: Number(((b.count / totalPixels) * 100).toFixed(1)),
    })),
  };
}
