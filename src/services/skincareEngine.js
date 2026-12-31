/**
 * General Skincare Guidance & Category-Level Product Engine
 *
 * STRICT SAFETY & HONESTY RULES:
 * - NO medical diagnoses or disease treatment claims.
 * - NO fabricated brand names, fake prices, or fake store availability.
 * - Recommends verified general skincare CATEGORIES & common cosmetic ingredients
 *   with plain-language explanations, usage tips, and irritation warnings.
 */

export function generateSkincareGuidance(skinResult) {
  const obs = skinResult?.observations || [];
  const findObs = (key) => obs.find((o) => o.key === key);

  const darkSpots = findObs('dark_spots');
  const redness = findObs('redness');
  const texture = findObs('texture');

  const notableSpots = darkSpots && !darkSpots.level.startsWith('Minimal');
  const notableRedness = redness && !redness.level.startsWith('Even');
  const notableTexture = texture && texture.level !== 'Smooth appearance';

  const morningRoutine = [
    {
      step: '1. Gentle Cleanse',
      purpose: 'Removes overnight sweat and surface residue without stripping the skin barrier.',
      tip: 'Use lukewarm (not hot) water and pat dry with a clean towel.',
    },
    {
      step: '2. Optional Hydrating Serum',
      purpose: notableSpots
        ? 'Lightweight antioxidant support (such as Vitamin C derivatives or niacinamide) helps address uneven visual tone.'
        : 'Humectants (like hyaluronic acid or glycerin) help keep the surface feeling comfortable.',
      tip: 'Apply to slightly damp skin and patch-test any new active ingredient first.',
    },
    {
      step: '3. Lightweight Moisturiser',
      purpose: 'Locks in surface comfort and supports a healthy skin barrier throughout the day.',
      tip: 'Choose a fragrance-free gel-cream or lotion suited to how your skin actually feels (since photos cannot measure oil/hydration).',
    },
    {
      step: '4. Broad-Spectrum Sunscreen (SPF 30+)',
      purpose: 'Protects skin from UV exposure — the most impactful step for preventing future uneven tone.',
      tip: 'Apply as the final morning step and reapply every 2 hours when outdoors.',
    },
  ];

  const nightRoutine = [
    {
      step: '1. Thorough Cleanse',
      purpose: 'Removes sunscreen, dust, and environmental buildup from the day.',
      tip: 'If wearing water-resistant sunscreen, gently massage a cleanser for 30–60 seconds.',
    },
    {
      step: '2. Optional Targeted Serum',
      purpose: notableRedness
        ? 'Soothing ingredients like centella asiatica, panthenol, or low-strength niacinamide support calmer-looking skin.'
        : notableTexture
        ? 'Mild, infrequent exfoliating acids (e.g., PHA/lactic acid) or gentle retinoid alternatives may support smoother-feeling texture.'
        : 'A barrier-supporting hydrating serum keeps the routine simple and low-irritation.',
      tip: 'Introduce only ONE new active at a time, 1–2 nights per week, and pause if stinging occurs.',
    },
    {
      step: '3. Barrier Moisturiser',
      purpose: 'Supports overnight moisture retention with ceramides, glycerin, or squalane.',
      tip: 'If your skin feels tight or flaky, apply a slightly richer cream over damp skin.',
    },
  ];

  const ingredients = [
    {
      name: 'Niacinamide (Vitamin B3)',
      role: 'Supports balanced tone, barrier comfort, and smoother visual texture.',
      note: 'Generally well tolerated at 2–5%; higher strengths (10%+) can occasionally tingle.',
    },
    {
      name: 'Ceramides & Glycerin',
      role: 'Core barrier-supporting lipids and humectants suitable for almost every routine.',
      note: 'Low irritation potential; ideal base in cleansers and moisturisers.',
    },
    {
      name: 'UV Filters (Mineral or Chemical SPF)',
      role: 'Shields against UVA/UVB exposure that contributes to dark spots and redness.',
      note: 'Mineral (zinc oxide) filters are often gentler on reactive skin.',
    },
    {
      name: 'Panthenol / Centella Asiatica',
      role: 'Soothing cosmetic ingredients commonly used where redness-like contrast is noticeable.',
      note: 'Mild and calming; still patch-test if sensitive to botanical extracts.',
    },
  ];

  const productCategories = [
    {
      category: 'Cleanser',
      productType: 'pH-Balanced Gentle Gel or Cream Cleanser',
      ingredients: 'Glycerin, mild non-sulfate surfactants, ceramides',
      purpose: 'Daily cleansing without disrupting the surface barrier.',
      relevance: 'Foundational step regardless of image-based skin observations.',
      usage: 'Morning and evening for 30–60 seconds with lukewarm water.',
      warning: 'Avoid harsh scrubs or strongly fragranced foaming washes if skin feels tight after rinsing.',
    },
    {
      category: 'Moisturiser',
      productType: 'Fragrance-Free Barrier Gel-Cream or Lotion',
      ingredients: 'Ceramides, hyaluronic acid, squalane, glycerin',
      purpose: 'Maintains comfortable surface feel and reduces dryness.',
      relevance: 'Photos cannot detect oiliness vs dryness — adjust weight based on how your skin feels.',
      usage: 'Apply a pea-to-nickel-sized amount after cleansing AM and PM.',
      warning: 'Heavy occlusive balms may feel greasy if you personally experience oiliness.',
    },
    {
      category: 'Sunscreen',
      productType: 'Broad-Spectrum SPF 30–50 Daily Sunscreen',
      ingredients: 'Zinc oxide / titanium dioxide or approved UV filters',
      purpose: 'Daily UVA/UVB defense to minimize future dark spots and uneven tone.',
      relevance: notableSpots
        ? 'Especially relevant because localized contrast/dark-spot-like variation was noticed.'
        : 'Essential daily protective step for every skin tone.',
      usage: 'Apply two finger-lengths evenly over face & neck every morning.',
      warning: 'Some chemical filters can sting around the eyes; consider mineral formulas near eyelids.',
    },
    {
      category: 'Serums',
      productType: notableRedness
        ? 'Soothing Barrier Serum (Low-Irritation)'
        : 'Tone & Texture Support Serum',
      ingredients: notableRedness
        ? 'Panthenol (Vitamin B5), centella asiatica, low-strength niacinamide (2–5%)'
        : 'Niacinamide (2–5%), Vitamin C derivative, or hyaluronic acid',
      purpose: notableRedness
        ? 'Helps calm and hydrate areas with mild redness-like variation.'
        : 'Supports more even-looking visual tone and surface smoothness.',
      relevance:
        notableSpots || notableRedness || notableTexture
          ? 'Aligned with the image-based regional contrast observed in your photo.'
          : 'Optional maintenance step to keep tone balanced.',
      usage: '2–3 drops on clean skin once daily before moisturiser.',
      warning: 'High-strength acids or Vitamin C can cause stinging or redness — always patch-test first.',
    },
    {
      category: 'Optional Targeted Care',
      productType: 'Gentle Exfoliating Toner (PHA / Low-% Lactic Acid)',
      ingredients: 'Gluconolactone (PHA) or 5% lactic acid',
      purpose: 'Optional smoothing step for rough-looking surface texture.',
      relevance: notableTexture
        ? 'May help soften surface appearance when used sparingly.'
        : 'Not required if skin already looks and feels smooth.',
      usage: 'At most 1–2 nights per week; skip if using retinoids.',
      warning: 'Over-exfoliation weakens the skin barrier and increases sun sensitivity. Never apply on broken skin.',
    },
  ];

  return {
    morningRoutine,
    nightRoutine,
    ingredients,
    productCategories,
    medicalDisclaimer:
      'These are general cosmetic skincare observations — not medical diagnoses or treatment plans. For persistent acne, rashes, moles, eczema, or pigmentation concerns, consult a qualified dermatologist. Product brands, prices, and availability are intentionally omitted until verified integrations are connected.',
  };
}
