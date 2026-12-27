/**
 * Add each emblem's filename stem to EMBLEM_NAMES.
 * Its paired files are card_parts/emblems/2,3star_<name>.png and 4star_<name>.png.
 */
const EmblemModule = (() => {
  const ASSET_DIR = 'card_parts/emblems/';
  const DEFAULT_VARIANT = 'fashion';
  const EMBLEM_NAMES = ['fashion', 'song', 'space', 'jewel', 'dance', 'neon'];
  const GROUP_23_RARITIES = new Set(['2', '3', 'SP']);
  const EMBLEM_NO_RECOLOR = new Set(['space', 'jewel', 'neon']);

  const VARIANTS = EMBLEM_NAMES.map((name) => ({
    id: name,
    label: name.toUpperCase(),
    image23: `2,3star_${name}.png`,
    image4: `4star_${name}.png`
  }));

  const getVariantId = (variantId) => VARIANTS.some((variant) => variant.id === variantId)
    ? variantId
    : DEFAULT_VARIANT;

  const getAssetPath = (variantId, rarity) => {
    const variant = VARIANTS.find((item) => item.id === getVariantId(variantId));
    if (!variant) return null;
    const imageName = GROUP_23_RARITIES.has(rarity) ? variant.image23 : variant.image4;
    return `${ASSET_DIR}${imageName}`;
  };

  const getVariants = () => VARIANTS;

  const getLabel = (variantId) => {
    const variant = VARIANTS.find((item) => item.id === getVariantId(variantId));
    return variant ? variant.label : DEFAULT_VARIANT;
  };

  const shouldRecolor = (variantId) => !EMBLEM_NO_RECOLOR.has(getVariantId(variantId));

  return { DEFAULT_VARIANT, getVariants, getVariantId, getLabel, getAssetPath, shouldRecolor };
})();
