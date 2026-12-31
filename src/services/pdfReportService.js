import { jsPDF } from 'jspdf';

/**
 * Generates a professional multi-page light-theme PDF report using jsPDF.
 * Supports BOTH comprehensive single-photo Personal Reports (v2.0) and
 * simpler Live / Heatmap / Sample session reports.
 */
export function generateFaceSensePDF(report) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 42;
  const contentW = pageW - margin * 2;
  let y = 44;

  const ensureSpace = (needed = 80) => {
    if (y + needed > pageH - 52) {
      doc.addPage();
      y = 48;
    }
  };

  const sectionTitle = (title) => {
    ensureSpace(46);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(23, 32, 51);
    doc.text(title, margin, y);
    y += 6;
    doc.setDrawColor(37, 99, 235);
    doc.setLineWidth(1.6);
    doc.line(margin, y, margin + 40, y);
    doc.setDrawColor(226, 232, 240);
    doc.setLineWidth(0.75);
    doc.line(margin + 40, y, pageW - margin, y);
    y += 16;
  };

  const kvRow = (label, value) => {
    ensureSpace(18);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(82, 96, 122);
    doc.text(label, margin, y);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(23, 32, 51);
    doc.text(String(value ?? '—'), pageW - margin, y, { align: 'right' });
    y += 15;
  };

  const wrappedText = (text, size = 8.8, color = [82, 96, 122]) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(size);
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, contentW);
    ensureSpace(lines.length * (size + 4) + 6);
    doc.text(lines, margin, y);
    y += lines.length * (size + 3.5) + 4;
  };

  // Header bar
  doc.setFillColor(248, 250, 252);
  doc.rect(0, 0, pageW, 88, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.line(0, 88, pageW, 88);

  doc.setFillColor(37, 99, 235);
  doc.roundedRect(margin, 24, 36, 36, 8, 8, 'F');
  doc.setDrawColor(255, 255, 255);
  doc.setLineWidth(2);
  doc.circle(margin + 18, 42, 10, 'S');
  doc.setFillColor(255, 255, 255);
  doc.circle(margin + 14.5, 39.5, 1.5, 'F');
  doc.circle(margin + 21.5, 39.5, 1.5, 'F');

  doc.setTextColor(23, 32, 51);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(19);
  doc.text('FaceSense AI', margin + 46, 42);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(82, 96, 122);
  doc.text('Personal Beauty, Fashion & Skin Appearance Report', margin + 46, 56);

  const badgeText = report.isSample
    ? 'SAMPLE PREVIEW DATA'
    : report.storageMode === 'supabase'
    ? 'USER SESSION (SUPABASE)'
    : 'USER SESSION (LOCAL)';

  doc.setFillColor(report.isSample ? 243 : 239, report.isSample ? 232 : 246, 255);
  doc.roundedRect(pageW - margin - 148, 32, 148, 22, 6, 6, 'F');
  doc.setTextColor(report.isSample ? 124 : 37, report.isSample ? 58 : 99, report.isSample ? 237 : 235);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text(badgeText, pageW - margin - 74, 46, { align: 'center' });

  y = 114;

  // 1. Overall Analysis Summary
  const p = report.reportPayload || null;
  sectionTitle('1. Overall Analysis Summary');
  kvRow('Session ID', report.id);
  kvRow('Title', report.title);
  kvRow('Analysis Date', report.date);
  kvRow('Duration', report.duration);
  kvRow('Face Detected', report.faceDetected ? 'Yes' : 'No');
  kvRow('Landmarks Tracked', report.landmarkCount ?? 0);
  if (p?.faceShape?.available) kvRow('Estimated Face Shape', `${p.faceShape.shape} (${p.faceShape.confidence})`);
  if (p?.colourAnalysis?.available) kvRow('Tentative Undertone', `${p.colourAnalysis.undertone} (${p.colourAnalysis.confidence})`);
  if (p?.imageQuality) kvRow('Image Quality', p.imageQuality.qualityLevel);
  y += 8;

  // 2. Facial Geometry
  const g = report.geometry || p?.geometry || {};
  sectionTitle('2. Facial Geometry Measurements');
  kvRow('Face Width (px)', g.faceWidthPx ?? '—');
  kvRow('Face Height (px)', g.faceHeightPx ?? '—');
  kvRow('Width / Height Ratio', g.widthToHeightRatio ?? '—');
  kvRow('Horizontal Symmetry', g.symmetryPct != null ? `${g.symmetryPct}%` : '—');
  kvRow('Nose Width (px)', g.noseWidthPx ?? '—');
  kvRow('Mouth Width (px)', g.mouthWidthPx ?? '—');
  y += 8;

  // 3. Skin Appearance Observations
  if (p?.skinAnalysis?.available) {
    sectionTitle('3. Skin Appearance Observations (Non-Medical)');
    for (const obs of p.skinAnalysis.observations) {
      wrappedText(`${obs.title}: ${obs.level} (${obs.metric} · Confidence: ${obs.confidence}) — ${obs.detail}`);
    }
    y += 4;
  }

  // 4. Optional Heatmap snapshot (only if currently in browser memory)
  const hmUrl = p?.transientVisuals?.heatmapPreviewUrl;
  if (hmUrl) {
    ensureSpace(190);
    sectionTitle('4. Facial Region Heatmap (Pixel Intensity Only)');
    try {
      doc.addImage(hmUrl, 'PNG', margin, y, 180, 135);
      doc.setFontSize(8);
      doc.setTextColor(82, 96, 122);
      doc.text('Blue = Lower · Green = Medium · Yellow = Med-High · Red = Higher measured intensity', margin + 194, y + 20);
      doc.text('Note: Represents image pixel measurements — NOT temperature or medical findings.', margin + 194, y + 34);
      y += 150;
    } catch {
      wrappedText('Heatmap image could not be embedded in this PDF.');
    }
  }

  // 5. Personal Colour Palette & Clothing Colours
  if (p?.colourAnalysis?.available) {
    sectionTitle('5. Personal Colour Palette & Clothing Swatches');
    wrappedText(`Undertone: ${p.colourAnalysis.undertone} · Confidence: ${p.colourAnalysis.confidence}`);
    const swatchRow = (label, list) => {
      if (!list?.length) return;
      ensureSpace(44);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8.5);
      doc.setTextColor(23, 32, 51);
      doc.text(label, margin, y);
      y += 6;
      const boxW = Math.min(82, (contentW - (list.length - 1) * 6) / list.length);
      list.forEach((sw, i) => {
        const hex = sw.hex.replace('#', '');
        const r = parseInt(hex.slice(0, 2), 16);
        const gr = parseInt(hex.slice(2, 4), 16);
        const b = parseInt(hex.slice(4, 6), 16);
        const x = margin + i * (boxW + 6);
        doc.setFillColor(r, gr, b);
        doc.roundedRect(x, y, boxW, 14, 3, 3, 'F');
        doc.setDrawColor(203, 213, 225);
        doc.roundedRect(x, y, boxW, 14, 3, 3, 'S');
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(6.8);
        doc.setTextColor(23, 32, 51);
        doc.text(`${sw.name}`, x, y + 23);
        doc.setTextColor(100, 116, 139);
        doc.text(sw.hex, x, y + 31);
      });
      y += 40;
    };

    swatchRow('Core Palette', p.colourAnalysis.palette.core);
    swatchRow('Recommended Shirts', p.colourAnalysis.palette.shirts);
    swatchRow('Recommended T-Shirts', p.colourAnalysis.palette.tshirts);
    swatchRow('Recommended Trousers', p.colourAnalysis.palette.trousers);
    swatchRow('Accessories', p.colourAnalysis.palette.accessories);
  }

  // 6. Eyewear, Hairstyles & Fashion Outfits
  if (p?.styleRecommendations) {
    const st = p.styleRecommendations;
    sectionTitle('6. Eyewear & Hairstyle Recommendations');
    wrappedText(`Eyeglass shapes: ${st.eyewear.eyeglasses.map((e) => e.name).join(', ')}`);
    wrappedText(`Sunglass shapes: ${st.eyewear.sunglasses.map((e) => e.name).join(', ')}`);
    wrappedText(`Frame width guidance: ${st.eyewear.widthGuidance}`);
    wrappedText(`Hairstyles: ${st.hairstyles.map((h) => `${h.category}: ${h.style}`).join(' · ')}`);
    y += 6;

    sectionTitle('7. Fashion & Outfit Suggestions');
    for (const o of st.fashion) {
      wrappedText(`${o.category} — Top: ${o.top}; Bottom: ${o.bottom}; Layer: ${o.layer}; Fabric: ${o.fabric}.`);
    }
    wrappedText(st.fitDisclaimer, 7.8);
  }

  // 8. Skincare Routine & Product Categories
  if (p?.skincareGuidance) {
    const sk = p.skincareGuidance;
    sectionTitle('8. General Skincare Routine (AM / PM)');
    wrappedText('Morning: ' + sk.morningRoutine.map((s) => `${s.step} (${s.purpose})`).join(' | '));
    wrappedText('Night: ' + sk.nightRoutine.map((s) => `${s.step} (${s.purpose})`).join(' | '));
    sectionTitle('9. Recommended Skincare Product Categories');
    for (const cat of sk.productCategories) {
      wrappedText(`${cat.category} — ${cat.productType}. Ingredients: ${cat.ingredients}. Usage: ${cat.usage} Caution: ${cat.warning}`);
    }
  }

  // Final Disclaimer Box
  ensureSpace(92);
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentW, 74, 8, 8, 'FD');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(23, 32, 51);
  doc.text('Limitations, Privacy & Non-Medical Disclaimers', margin + 12, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.8);
  doc.setTextColor(82, 96, 122);
  const disclaimer =
    'FaceSense AI does NOT store uploaded face images by default. Heatmap colours measure image pixel intensity/LAB colour variation — NOT temperature, oil production, hydration, or medical conditions. Personal colour classification is tentative and depends on lighting calibration. No body size or garment fit is inferred from facial photos. No brand names or prices are fabricated.';
  doc.text(doc.splitTextToSize(disclaimer, contentW - 24), margin + 12, y + 34);

  // Page numbers footer
  const totalPages = doc.internal.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `Generated by FaceSense AI on ${new Date().toLocaleString()} · Page ${i} of ${totalPages}`,
      margin,
      pageH - 22
    );
  }

  doc.save(`FaceSense-Personal-Report-${report.id}.pdf`);
}
