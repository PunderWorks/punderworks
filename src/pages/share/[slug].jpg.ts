/**
 * Each board's link-preview image, drawn at build time from its first image:
 * /share/<slug>.jpg, 1200 × 630. Photos are cropped to fill it; renders and
 * tall photos are shown whole on the site's background (shareFit). Boards
 * with no image use the site card instead (BaseLayout.astro).
 */
import type { APIRoute, GetStaticPaths, ImageMetadata } from 'astro';
import { getCollection } from 'astro:content';
import sharp from 'sharp';
import { SHARE_HEIGHT, SHARE_WIDTH, shareFit } from '../../lib/share';
import type { ImageKind } from '../../lib/boards';

/** The site's light background (--color-bg), behind images shown whole. */
const BACKGROUND = '#fcf9ff';

export const getStaticPaths = (async () => {
  const boards = await getCollection('boards');
  return boards
    .filter((board) => board.data.images.length > 0)
    .map((board) => ({ params: { slug: board.id }, props: { image: board.data.images[0]! } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = async ({ props, params }) => {
  const { src, kind } = props.image as { src: ImageMetadata; kind: ImageKind };
  // Astro sets the source file's path on imported images, though it isn't in the public type.
  const file = (src as ImageMetadata & { fsPath?: string }).fsPath;
  if (!file) throw new Error(`No source file for ${params.slug}'s share image`);

  const fit = shareFit({ kind, width: src.width, height: src.height });
  const jpeg = await sharp(file)
    .rotate()
    .flatten({ background: BACKGROUND })
    .resize(SHARE_WIDTH, SHARE_HEIGHT, { fit, background: BACKGROUND })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { 'Content-Type': 'image/jpeg' } });
};
