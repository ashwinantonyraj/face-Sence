import { useEffect, useRef } from 'react';
import { drawFaceOverlay } from '../../services/mediaPipeService';

/**
 * Interactive single-photo Canvas rendering the user's photo (in memory only)
 * with optional MediaPipe 478-landmark mesh & bounding box overlay.
 */
export default function PhotoMeshCanvas({
  imageSrc,
  landmarks,
  showMesh = true,
  showBoundingBox = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!imageSrc || !canvasRef.current) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const maxDim = 560;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      canvas.width = w;
      canvas.height = h;

      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);

      if (landmarks && landmarks.length > 0 && (showMesh || showBoundingBox)) {
        const overlay = document.createElement('canvas');
        overlay.width = w;
        overlay.height = h;
        drawFaceOverlay(overlay.getContext('2d'), landmarks, w, h, {
          showMesh,
          showBoundingBox,
          mirrored: false,
        });
        ctx.drawImage(overlay, 0, 0);
      }
    };
    img.src = imageSrc;
  }, [imageSrc, landmarks, showMesh, showBoundingBox]);

  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 bg-[#F8FAFC] flex items-center justify-center min-h-[260px]">
      <canvas
        ref={canvasRef}
        className="max-w-full max-h-[420px] w-auto h-auto block"
      />
    </div>
  );
}
