/**
 * Personal Styling Engine: Eyewear, Fashion & Hairstyles
 *
 * Driven transparently by estimated face shape + tentative colour palette
 * + optional user preferences (budget, style focus).
 *
 * IMPORTANT BOUNDARY:
 * - Never infers body size, height, weight, or garment fit from facial photos.
 */

const EYEWEAR_BY_SHAPE = {
  Oval: {
    eyeglasses: [
      { id: 'rectangular', name: 'Soft Rectangular', reason: 'Preserves balanced oval proportions while adding subtle structure.' },
      { id: 'wayfarer', name: 'Classic Wayfarer', reason: 'Complements cheekbones without overwhelming forehead or jaw.' },
      { id: 'round', name: 'Medium Round', reason: 'Echoes natural curves for an understated editorial look.' },
    ],
    sunglasses: [
      { id: 'aviator', name: 'Classic Aviator', reason: 'Follows balanced brow-to-jaw proportions effortlessly.' },
      { id: 'clubmaster', name: 'Browline / Clubmaster', reason: 'Adds clean upper-frame definition.' },
    ],
    widthGuidance: 'Aim for a frame width roughly equal to cheekbone width so temples sit comfortably without pinching.',
  },
  Round: {
    eyeglasses: [
      { id: 'rectangular', name: 'Angular Rectangular', reason: 'Straight lines introduce visual length and crisp contrast.' },
      { id: 'square', name: 'Structured Square', reason: 'Defines mid-face angles to balance softer contours.' },
      { id: 'clubmaster', name: 'Browline Frame', reason: 'Draws attention upward toward the brow line.' },
    ],
    sunglasses: [
      { id: 'wayfarer', name: 'Crisp Wayfarer', reason: 'Slightly angled upper corners add visual definition.' },
      { id: 'rectangular', name: 'Geometric Rectangle', reason: 'Helps elongate shorter length-to-width proportions.' },
    ],
    widthGuidance: 'Choose frames slightly wider than cheekbones with medium-to-thin bridges so frames don’t sit too low.',
  },
  Square: {
    eyeglasses: [
      { id: 'round', name: 'Round Wire / Acetate', reason: 'Curved lenses soften strong jawline and brow angles.' },
      { id: 'oval', name: 'Soft Oval', reason: 'Creates visual harmony against straight mandibular lines.' },
      { id: 'aviator', name: 'Teardrop / Navigator', reason: 'Rounded bottom rims balance a broad lower third.' },
    ],
    sunglasses: [
      { id: 'aviator', name: 'Classic Aviator', reason: 'Thin curved rims contrast sharply with structured jaws.' },
      { id: 'round', name: 'Keyhole Round', reason: 'Offers relaxed symmetry without adding extra bulk.' },
    ],
    widthGuidance: 'Select frames slightly wider than the jawline to keep proportions visually balanced.',
  },
  Diamond: {
    eyeglasses: [
      { id: 'clubmaster', name: 'Browline / Semi-Rimless', reason: 'Highlights the brow area to balance prominent cheekbones.' },
      { id: 'oval', name: 'Soft Oval', reason: 'Gentle edges soften angular cheek-to-jaw transitions.' },
      { id: 'aviator', name: 'Wide Navigator', reason: 'Adds gentle width across the upper facial third.' },
    ],
    sunglasses: [
      { id: 'aviator', name: 'Aviator', reason: 'Top bar adds visual balance to narrower foreheads.' },
      { id: 'clubmaster', name: 'Browline Sunglasses', reason: 'Keeps focus balanced across the eyes and brow.' },
    ],
    widthGuidance: 'Look for frames that match cheekbone width with a wider upper rim rather than ultra-narrow lenses.',
  },
  Heart: {
    eyeglasses: [
      { id: 'round', name: 'Thin-Rim Round', reason: 'Light upper rims keep the forehead from looking wider.' },
      { id: 'aviator', name: 'Light Aviator / Pilot', reason: 'Wider lower lens profile balances a tapered chin.' },
      { id: 'oval', name: 'Bottom-Heavy Oval', reason: 'Distributes visual weight lower down the face.' },
    ],
    sunglasses: [
      { id: 'aviator', name: 'Classic Aviator', reason: 'Mirrors heart tapering while softening upper corners.' },
      { id: 'round', name: 'Light Acetate Round', reason: 'Keeps proportions effortless and minimal.' },
    ],
    widthGuidance: 'Frames slightly wider at the bottom edge than the forehead help equalize upper and lower widths.',
  },
  Oblong: {
    eyeglasses: [
      { id: 'square', name: 'Tall Square', reason: 'Deeper vertical lenses visually break up longer face height.' },
      { id: 'wayfarer', name: 'Bold Wayfarer', reason: 'Horizontal width and thicker rims add balanced proportion.' },
      { id: 'round', name: 'Oversized Round', reason: 'Curved height-and-width balance longer mid-faces.' },
    ],
    sunglasses: [
      { id: 'wayfarer', name: 'Classic Wayfarer', reason: 'Structured brow line and generous lens height balance length.' },
      { id: 'square', name: 'Deep Square', reason: 'Strong horizontal weight shortens perceived vertical span.' },
    ],
    widthGuidance: 'Prefer taller, slightly wider frames with low bridges or decorative temple accents.',
  },
};

const HAIRSTYLES_BY_SHAPE = {
  Oval: [
    { category: 'Short', style: 'Classic Taper / Crew Cut', reason: 'Highlights balanced bone structure cleanly with minimal effort.' },
    { category: 'Medium', style: 'Brushed-Back Layers', reason: 'Maintains even proportions while adding subtle crown lift.' },
    { category: 'Long', style: 'Shoulder-Length Layered Flow', reason: 'Framing layers complement naturally symmetrical thirds.' },
    { category: 'Fade', style: 'Low Skin or Taper Fade', reason: 'Clean side transition keeps the jawline sharp without elongation.' },
    { category: 'Textured', style: 'Textured Crop', reason: 'Soft matte texture adds modern dimension across the forehead.' },
    { category: 'Side-part', style: 'Soft Side Part', reason: 'Creates timeless asymmetry that flatters balanced oval geometry.' },
  ],
  Round: [
    { category: 'Short', style: 'Short Quiff with Volume', reason: 'Vertical lift adds visual height to balance shorter proportions.' },
    { category: 'Medium', style: 'Angular Pompadour / Swept Top', reason: 'Extra top volume and height help elongate the silhouette.' },
    { category: 'Long', style: 'Long Layers Below Chin', reason: 'Vertical side lines create gentle length beside cheekbones.' },
    { category: 'Fade', style: 'High or Mid Taper Fade', reason: 'Tighter sides minimize horizontal width around the cheeks.' },
    { category: 'Textured', style: 'Spiky / Textured Top', reason: 'Structured edges contrast nicely against softer facial curves.' },
    { category: 'Side-part', style: 'Deep Side Part with Lift', reason: 'Diagonal sweep introduces crisp angles and height.' },
  ],
  Square: [
    { category: 'Short', style: 'Neat Buzz or Classic Short Back & Sides', reason: 'Showcases a strong jawline cleanly without extra width.' },
    { category: 'Medium', style: 'Loose Wavy Mid-Length', reason: 'Softer movement tempers sharp jaw and forehead angles.' },
    { category: 'Long', style: 'Natural Layered Mid-Long', reason: 'Flowing texture softens boxy lower-third geometry.' },
    { category: 'Fade', style: 'Low Taper Fade', reason: 'Smooth blend preserves balance rather than exaggerating square corners.' },
    { category: 'Textured', style: 'Messy Textured Fringe / Crop', reason: 'Natural organic edges add relaxed contrast.' },
    { category: 'Side-part', style: 'Classic Contoured Side Part', reason: 'Neat vertical volume refines sharp symmetry.' },
  ],
  Diamond: [
    { category: 'Short', style: 'Textured Fringe', reason: 'Adds visual fullness across the narrower forehead region.' },
    { category: 'Medium', style: 'Swept Medium Waves', reason: 'Balanced forehead and jaw volume offsets wide cheekbones.' },
    { category: 'Long', style: 'Chin-to-Shoulder Layers', reason: 'Fullness around the lower jaw balances tapered thirds.' },
    { category: 'Fade', style: 'Low / Scissor Taper (avoid high tight)', reason: 'Leaves subtle side fullness so cheekbones do not look sharper.' },
    { category: 'Textured', style: 'Tousled Angular Crop', reason: 'Light fringe width equalizes the upper third.' },
    { category: 'Side-part', style: 'Side Part with Forehead Coverage', reason: 'Softly broadens the brow zone.' },
  ],
  Heart: [
    { category: 'Short', style: 'Soft Short Sweep', reason: 'Avoids overly wide upper sides that accentuate forehead width.' },
    { category: 'Medium', style: 'Side-Swept Medium Length', reason: 'Draws attention gently across the brow while softening taper.' },
    { category: 'Long', style: 'Jaw-Level Textured Layers', reason: 'Extra lower movement adds visual fullness near the chin.' },
    { category: 'Fade', style: 'Gentle Low Taper', reason: 'Retains balanced temple weight without exposing wide upper corners.' },
    { category: 'Textured', style: 'Piecey Textured Fringe', reason: 'Breaks up forehead width softly and effortlessly.' },
    { category: 'Side-part', style: 'Relaxed Off-Center Part', reason: 'Balances upper corners while framing the mid-face.' },
  ],
  Oblong: [
    { category: 'Short', style: 'Short Crop with Light Fringe', reason: 'Fringe shortens perceived forehead height cleanly.' },
    { category: 'Medium', style: 'Curtain / Layered Mid-Length', reason: 'Horizontal cheek-level volume balances longer length-to-width.' },
    { category: 'Long', style: 'Wavy Layered Volume at Sides', reason: 'Soft side width reduces excessive vertical emphasis.' },
    { category: 'Fade', style: 'Low Taper (Keep Side Length)', reason: 'Avoids ultra-high fades that stretch the face vertically.' },
    { category: 'Textured', style: 'Forward Textured Fringe', reason: 'Breaks vertical continuity for better proportion.' },
    { category: 'Side-part', style: 'Flat / Natural Side Part', reason: 'Adds subtle side fullness without extra crown height.' },
  ],
};

function budgetGuidance(budget) {
  switch (budget) {
    case 'budget':
      return 'Focus on versatile cotton, poplin, and twill basics that mix and match easily across outfits.';
    case 'premium':
      return 'Prioritize natural long-staple cotton, merino wool, linen blends, and tailored unstructured layering.';
    default:
      return 'Balance durable mid-range cotton/linen staples with one versatile structured outer layer.';
  }
}

export function generateStyleRecommendations(faceShapeResult, colourResult, preferences = {}) {
  const shape = faceShapeResult?.available ? faceShapeResult.shape : 'Oval';
  const palette = colourResult?.palette;
  const budget = preferences.budget || 'mid';
  const preferredStyles = preferences.preferredStyles || [];

  const eyewearBase = EYEWEAR_BY_SHAPE[shape] || EYEWEAR_BY_SHAPE.Oval;
  const frameColors = palette?.accessories?.map((c) => `${c.name} (${c.hex})`) || [
    'Matte Charcoal (#334155)',
    'Dark Tortoiseshell (#5C3A21)',
    'Brushed Silver (#94A3B8)',
  ];

  const core0 = palette?.core?.[0] || { name: 'Navy', hex: '#1E3A5F' };
  const core1 = palette?.core?.[1] || { name: 'Slate', hex: '#4A6FA5' };
  const shirt0 = palette?.shirts?.[0] || { name: 'Soft White', hex: '#F8FAFC' };
  const trouser0 = palette?.trousers?.[0] || { name: 'Dark Indigo', hex: '#22334D' };
  const trouser1 = palette?.trousers?.[1] || { name: 'Charcoal', hex: '#374151' };
  const acc0 = palette?.accessories?.[0] || { name: 'Brushed Metal', hex: '#94A3B8' };

  const allOutfits = [
    {
      category: 'Casual',
      occasion: 'Weekend coffee, errands, relaxed outings',
      top: `Heavyweight crew-neck T-shirt (${core1.name})`,
      bottom: `Straight-leg jeans (${trouser0.name})`,
      layer: `Unlined overshirt or denim jacket (${core0.name})`,
      collar: 'Classic ribbed crew neck',
      pattern: 'Solid or subtle micro-stripe',
      fabric: 'Breathable 100% cotton jersey & mid-weight twill',
      colors: [core1, trouser0, acc0],
    },
    {
      category: 'Smart casual',
      occasion: 'Dinners, informal client meets, events',
      top: `Button-down Oxford shirt (${shirt0.name})`,
      bottom: `Clean flat-front chinos (${trouser1.name})`,
      layer: `Soft knit cardigan or lightweight blazer (${core0.name})`,
      collar: 'Button-down or soft spread collar',
      pattern: 'Fine texture weave or mini houndstooth',
      fabric: 'Oxford cotton, cotton-linen blend',
      colors: [shirt0, trouser1, core0],
    },
    {
      category: 'Business casual',
      occasion: 'Office weekdays, presentations, interviews',
      top: `Crisp poplin shirt (${shirt0.name})`,
      bottom: `Tailored wool-blend trousers (${trouser1.name})`,
      layer: `Unstructured single-breasted blazer (${core0.name})`,
      collar: 'Semi-spread collar (holds shape with or without tie)',
      pattern: 'Solid, micro-check, or subtle twill',
      fabric: 'Poplin cotton, merino wool, breathable stretch twill',
      colors: [shirt0, core0, trouser1],
    },
    {
      category: 'Formal',
      occasion: 'Ceremonies, formal dinners, evening events',
      top: `Tailored dress shirt (${shirt0.name})`,
      bottom: `Matching pressed dress trousers (${core0.name})`,
      layer: `Structured suit jacket (${core0.name})`,
      collar: 'Classic spread collar',
      pattern: 'Smooth solid weave with minimal sheen',
      fabric: 'Fine cotton poplin & lightweight worsted wool',
      colors: [shirt0, core0, acc0],
    },
    {
      category: 'Streetwear',
      occasion: 'Creative spaces, travel, city evenings',
      top: `Boxy heavyweight tee (${core0.name})`,
      bottom: `Relaxed cargo or wide-leg cotton trousers (${trouser0.name})`,
      layer: `Cropped zip bomber or utility jacket (${core1.name})`,
      collar: 'Slightly higher mock/thick crew rib',
      pattern: 'Minimal colour-block or tonal layering',
      fabric: 'Brushed loopback cotton fleece & technical nylon',
      colors: [core0, core1, trouser0],
    },
  ];

  // Prioritize any user-selected style preferences at the top (never deleting others)
  const outfits = [...allOutfits].sort((a, b) => {
    const aFav = preferredStyles.includes(a.category) ? 0 : 1;
    const bFav = preferredStyles.includes(b.category) ? 0 : 1;
    return aFav - bFav;
  });

  return {
    estimatedShapeUsed: shape,
    budgetNote: budgetGuidance(budget),
    fitDisclaimer:
      'Clothing fit and body size are never inferred from facial photographs. Use garment size charts directly.',
    eyewear: {
      ...eyewearBase,
      frameColors,
    },
    fashion: outfits,
    hairstyles: HAIRSTYLES_BY_SHAPE[shape] || HAIRSTYLES_BY_SHAPE.Oval,
  };
}
