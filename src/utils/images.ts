// Image URLs on ImageKit. The data files carry only image keys.
// VITE_IMAGEKIT_URL is public (it ends up in the bundle) and optional.
const IMAGEKIT_URL = (
  import.meta.env.VITE_IMAGEKIT_URL || 'https://ik.imagekit.io/gearoptimizer'
).replace(/\/$/, '');

const url = (folder: string, key: string | null | undefined, ext: string) =>
  key ? `${IMAGEKIT_URL}/images/${folder}/${encodeURIComponent(key)}.${ext}` : '';

export const itemIconUrl = (imgId: string) => url('icons', imgId, 'jpg');
/** Instance and season art share a folder. */
export const instanceImageUrl = (imageKey: string | null | undefined) =>
  url('instance-img', imageKey, 'webp');
export const expansionImageUrl = (imageKey: string | null | undefined) =>
  url('expansion-img', imageKey, 'webp');
