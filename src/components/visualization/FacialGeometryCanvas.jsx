import { useEffect, useRef } from 'react';

/**
 * HTML5 Canvas Geometry & Symmetry Overlay Component.
 *
 * When real MediaPipe landmarks aren't passed yet, it renders a clean,
 * clearly labeled "Reference Proportions Blueprint" on a light white grid
 * so beginners can see how width, height, eye span, and midline comparison work.
 */
export default function FacialGeometryCanvas({
  showMidline = true,
  showBoundingBox = true,
  showDimensions = true,
  showLandmarks = true,
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    ctx.clearRect(0, 0, w, h);

    // Light crisp background grid
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#F1F5F9';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    const cx = w / 2;
    const topY = 58;
    const chinY = 304;
    const leftX = 114;
    const rightX = 286;

    // Subtle schematic head silhouette
    ctx.beginPath();
    ctx.ellipse(cx, (topY + chinY) / 2 - 4, 86, 120, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fill();
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Eyes
    const drawEye = (ex, ey) => {
      ctx.beginPath();
      ctx.ellipse(ex, ey, 20, 9, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.strokeStyle = '#94A3B8';
      ctx.lineWidth = 1.4;
      ctx.stroke();
    };
    drawEye(cx - 38, 152);
    drawEye(cx + 38, 152);

    // Nose & lips blueprint lines
    ctx.strokeStyle = '#94A3B8';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx, 152);
    ctx.lineTo(cx, 206);
    ctx.lineTo(cx + 8, 210);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(cx - 32, 246);
    ctx.quadraticCurveTo(cx, 260, cx + 32, 246);
    ctx.stroke();

    // Bounding box
    if (showBoundingBox) {
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(leftX - 10, topY - 8, rightX - leftX + 20, chinY - topY + 16);
      ctx.setLineDash([]);
    }

    // Midline symmetry axis
    if (showMidline) {
      ctx.strokeStyle = '#7C3AED';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(cx, topY - 22);
      ctx.lineTo(cx, chinY + 22);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = '#7C3AED';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MIDLINE AXIS', cx, topY - 28);
    }

    // Dimension guides
    if (showDimensions) {
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 1.4;
      // Width line across cheekbones
      ctx.beginPath();
      ctx.moveTo(leftX, 188);
      ctx.lineTo(rightX, 188);
      ctx.stroke();
      ctx.fillStyle = '#2563EB';
      ctx.font = '600 10px Inter, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Face Width (234 ↔ 454)', cx, 182);

      // Height bracket on right side
      const bx = rightX + 34;
      ctx.beginPath();
      ctx.moveTo(bx, topY);
      ctx.lineTo(bx, chinY);
      ctx.moveTo(bx - 5, topY);
      ctx.lineTo(bx + 5, topY);
      ctx.moveTo(bx - 5, chinY);
      ctx.lineTo(bx + 5, chinY);
      ctx.stroke();

      ctx.save();
      ctx.translate(bx + 14, (topY + chinY) / 2);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('Face Height (10 ↔ 152)', 0, 0);
      ctx.restore();

      // Inter-ocular span
      ctx.strokeStyle = '#10B981';
      ctx.beginPath();
      ctx.moveTo(cx - 18, 134);
      ctx.lineTo(cx + 18, 134);
      ctx.stroke();
      ctx.fillStyle = '#059669';
      ctx.fillText('Inter-Ocular', cx, 128);
    }

    // Key landmark reference nodes
    if (showLandmarks) {
      const nodes = [
        [cx, topY],
        [cx, chinY],
        [leftX, 188],
        [rightX, 188],
        [cx, 206],
        [cx - 58, 152],
        [cx - 18, 152],
        [cx + 18, 152],
        [cx + 58, 152],
        [cx - 32, 246],
        [cx + 32, 246],
      ];
      nodes.forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#2563EB';
        ctx.fill();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      });
    }
  }, [showMidline, showBoundingBox, showDimensions, showLandmarks]);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
      <div className="px-4 py-2.5 bg-[#F8FAFC] border-b border-slate-200 flex items-center justify-between">
        <span className="text-xs font-semibold text-[#172033]">
          Geometry Reference Blueprint (Canvas)
        </span>
        <span className="text-[11px] font-medium text-[#7C3AED] bg-violet-50 border border-violet-200 px-2 py-0.5 rounded-full">
          Reference Diagram
        </span>
      </div>
      <div className="p-4 flex items-center justify-center bg-white">
        <canvas
          ref={canvasRef}
          width={400}
          height={360}
          className="w-full max-w-[400px] h-auto block"
        />
      </div>
    </div>
  );
}
