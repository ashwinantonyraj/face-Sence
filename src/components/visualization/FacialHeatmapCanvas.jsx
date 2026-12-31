import { useEffect, useRef } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { analyzeImagePixels } from '../../services/imageAnalysis';

/**
 * Real HTML5 Canvas Pixel-Intensity Heatmap Renderer.
 *
 * When `imageSrc` is supplied (via local photo upload or live frame capture),
 * it computes actual RGB / luminance / edge gradient values using getImageData()
 * and paints the blue -> green -> yellow -> red heatmap onto the Canvas.
 */
export default function FacialHeatmapCanvas({
  imageSrc,
  mode = 'luminance',
  opacity = 0.72,
  showOriginal = true,
  onStatsComputed,
}) {
  const originalCanvasRef = useRef(null);
  const heatmapCanvasRef = useRef(null);

  useEffect(() => {
    if (!imageSrc) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      // Scale image down to max 480px wide for snappy real-time browser math
      const maxDim = 480;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const origCanvas = originalCanvasRef.current;
      const heatCanvas = heatmapCanvasRef.current;
      if (!origCanvas || !heatCanvas) return;

      origCanvas.width = w;
      origCanvas.height = h;
      heatCanvas.width = w;
      heatCanvas.height = h;

      const origCtx = origCanvas.getContext('2d', { willReadFrequently: true });
      origCtx.drawImage(img, 0, 0, w, h);

      const imageData = origCtx.getImageData(0, 0, w, h);
      const result = analyzeImagePixels(imageData, mode);

      const heatCtx = heatCanvas.getContext('2d');
      heatCtx.putImageData(result.heatmapImageData, 0, 0);

      if (onStatsComputed) {
        onStatsComputed(result);
      }
    };
    img.src = imageSrc;
  }, [imageSrc, mode, onStatsComputed]);

  if (!imageSrc) {
    return (
      <div className="w-full min-h-[320px] bg-[#F8FAFC] border border-dashed border-slate-300 rounded-2xl flex flex-col items-center justify-center p-8 text-center">
        <div className="h-14 w-14 rounded-2xl bg-white border border-slate-200 shadow-xs flex items-center justify-center text-[#2563EB] mb-4">
          <ImageIcon className="h-7 w-7" strokeWidth={1.7} />
        </div>
        <h3 className="text-base font-semibold text-[#172033]">
          No Image Loaded Yet
        </h3>
        <p className="mt-1.5 max-w-sm text-sm text-[#52607A] leading-relaxed">
          Upload a local photo (processed entirely in your browser — never sent to a server) to
          compute a real pixel-intensity heatmap, RGB distribution, and texture statistics.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {showOriginal && (
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
            Source Image (Local Only)
          </p>
          <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] flex items-center justify-center min-h-[260px]">
            <canvas
              ref={originalCanvasRef}
              className="max-w-full max-h-[380px] w-auto h-auto block"
            />
          </div>
        </div>
      )}

      {!showOriginal && <canvas ref={originalCanvasRef} className="hidden" />}

      <div className={`space-y-2 ${!showOriginal ? 'md:col-span-2' : ''}`}>
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#52607A]">
            Measured Pixel Heatmap ({mode})
          </p>
          <span className="text-xs text-[#52607A]">
            Opacity: {Math.round(opacity * 100)}%
          </span>
        </div>
        <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] flex items-center justify-center min-h-[260px]">
          <canvas
            ref={heatmapCanvasRef}
            style={{ opacity }}
            className="max-w-full max-h-[380px] w-auto h-auto block"
          />
        </div>
      </div>
    </div>
  );
}
