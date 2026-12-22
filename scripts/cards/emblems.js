/**
 * Built-in emblem assets. Put each image in card_parts/emblems and add its
 * filename here to make it available in the emblem picker.
 */
const EmblemModule = (() => {
  const ASSET_DIR = 'card_parts/emblems/';
  const DEFAULT_VARIANT = 'fashion';
  const VARIANTS = [
    {
      id: 'fashion',
      label: 'FASHION',
      image: 'front_emblem_fashion.png',
      image23: 'front_emblem_fashion_2,3star.png'
    },
    {
      id: 'dance',
      label: 'DANCE',
      image: 'front_pink_emblem.png'
    }
  ];

  const getVariants = (rarity) => ['2', '3'].includes(rarity)
    ? VARIANTS.filter((variant) => Boolean(variant.image23))
    : VARIANTS;

  const getVariantId = (variantId) => {
    const variant = VARIANTS.find((item) =>
      item.id === variantId || item.image === variantId || item.image23 === variantId
    );
    return variant ? variant.id : DEFAULT_VARIANT;
  };

  const getAssetPath = (variantId, rarity) => {
    const variant = VARIANTS.find((item) => item.id === getVariantId(variantId));
    const imageName = ['2', '3'].includes(rarity)
      ? variant.image23 || variant.image
      : variant.image;
    return `${ASSET_DIR}${imageName}`;
  };

  const getLabel = (variantId) => {
    const variant = VARIANTS.find((item) => item.id === getVariantId(variantId));
    return variant.label;
  };

  return { DEFAULT_VARIANT, VARIANTS, getVariants, getVariantId, getLabel, getAssetPath };
})();
