import { docUrl, pageSlug } from './pages';

export interface LinkContext {
  board: string;
  repo: string;
  ref: string;
}

const ABSOLUTE = /^(?:[a-z][a-z\d+.-]*:|\/\/|#|\/)/i;

/** Resolve a path written inside docs/ to a repo path, e.g. "../firmware/" -> "firmware/". */
function repoPath(target: string): string {
  const url = new URL(target, 'https://repo.invalid/docs/');
  return decodeURIComponent(url.pathname.slice(1));
}

/** Where a relative link or image in a doc page should point on the site. */
export function rewriteTarget(target: string, ctx: LinkContext, isImage: boolean): string {
  if (ABSOLUTE.test(target)) return target;
  const [pathPart = '', hash = ''] = target.split(/(?=#)/);
  const path = repoPath(pathPart);
  if (isImage) {
    return `https://raw.githubusercontent.com/${ctx.repo}/${ctx.ref}/${path}`;
  }
  const docPage = /^docs\/([^/]+\.md)$/i.exec(path);
  if (docPage?.[1]) {
    return docUrl(ctx.board, pageSlug(docPage[1])) + hash;
  }
  const kind = path === '' || path.endsWith('/') ? 'tree' : 'blob';
  return `https://github.com/${ctx.repo}/${kind}/${ctx.ref}/${path.replace(/\/$/, '')}${hash}`;
}

const MD_LINK = /(!?)\[([^\]]*)\]\(\s*<?([^)\s>]+)>?((?:\s+"[^"]*")?)\s*\)/g;
const HTML_ATTR = /<(img|a)\b([^>]*?)\b(src|href)="([^"]+)"/gi;

/** Rewrite relative links and image paths in a doc page's Markdown body. */
export function rewriteDocLinks(markdown: string, ctx: LinkContext): string {
  return markdown
    .replace(MD_LINK, (_m, bang: string, text: string, target: string, title: string) => {
      return `${bang}[${text}](${rewriteTarget(target, ctx, bang === '!')}${title})`;
    })
    .replace(HTML_ATTR, (_m, tag: string, before: string, attr: string, target: string) => {
      const isImage = tag.toLowerCase() === 'img' && attr.toLowerCase() === 'src';
      return `<${tag}${before}${attr}="${rewriteTarget(target, ctx, isImage)}"`;
    });
}
