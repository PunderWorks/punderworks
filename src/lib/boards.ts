import { z } from 'astro/zod';
import { PROVIDER_IDS, providerName, type ProviderId } from './providers';

/**
 * `early-access` is like a beta: the board can be ordered, but a built one
 * hasn't been fully tested yet.
 */
export const BOARD_STATUSES = ['available', 'early-access', 'coming-soon', 'retired'] as const;
export type BoardStatus = (typeof BOARD_STATUSES)[number];

/** Whether a board with this status can be ordered (and so must have orders). */
export function isOrderable(status: BoardStatus): boolean {
  return status === 'available' || status === 'early-access';
}

export const ORDER_KINDS = ['assembled', 'bare-pcb'] as const;
export type OrderKind = (typeof ORDER_KINDS)[number];

export const DOCS_LAYOUTS = ['standard', 'custom'] as const;
export type DocsLayout = (typeof DOCS_LAYOUTS)[number];

const REPO_PATTERN = /^[\w.-]+\/[\w.-]+$/;

export const costSchema = z.object({
  amount: z.number().positive(),
  currency: z.string().length(3).default('USD'),
  /** When the price was checked. Fab prices drift, so the page shows this. */
  asOf: z.coerce.date(),
});

/**
 * A bare board's fab files: a zip of gerbers and drill files in the board's
 * repo, pinned to a tag or commit, plus what the fab house's quote form needs.
 */
export const fabFilesSchema = z.object({
  /** Path to the zip in the board's repo. */
  path: z.string().regex(/^[^/].*\.zip$/i, 'Expected a path to a .zip in the repo'),
  /** Git tag or commit, so buyers always get the files for the revision on sale. */
  ref: z.string().min(1),
  /** Board size in mm. */
  width: z.number().positive(),
  height: z.number().positive(),
  /** Copper layers. */
  layers: z.number().int().positive(),
});

export type FabFiles = z.infer<typeof fabFilesSchema>;

/**
 * One way to buy a board: a `url` (such as a PCBWay shared project), or, for
 * a bare PCB, `files` to send to the fab house's quote page.
 */
export const orderSchema = z
  .object({
    kind: z.enum(ORDER_KINDS),
    provider: z.enum(PROVIDER_IDS),
    /** Which board, when one page sells more than one (e.g. "Inline"). */
    variant: z.string().min(1).optional(),
    url: z.url({ protocol: /^https$/ }).optional(),
    files: fabFilesSchema.optional(),
    estimatedCost: costSchema.optional(),
    /**
     * A step the buyer must not miss on the fab house's form, e.g. "set
     * Assembly side(s) to Both sides". Shown above the order buttons.
     */
    note: z.string().min(1).optional(),
  })
  .superRefine((order, ctx) => {
    if (Boolean(order.url) === Boolean(order.files)) {
      ctx.addIssue({ code: 'custom', path: ['url'], message: 'An order needs a url or files, not both' });
    }
    if (order.files && order.kind !== 'bare-pcb') {
      ctx.addIssue({
        code: 'custom',
        path: ['files'],
        message: 'Uploading files only orders a bare PCB; assembled orders need a url',
      });
    }
  });

/**
 * How many boards one build needs, when it's more than one: Snips needs two
 * controllers. Shown above the order buttons.
 */
export const quantitySchema = z.object({
  count: z.number().int().min(2),
  /** Why, e.g. "one for each controller". */
  note: z.string().min(1).optional(),
});

export type Quantity = z.infer<typeof quantitySchema>;

/**
 * photo: the real board. render: a 3D render from the design files.
 * screenshot: software the board works with, like its page in Amidala.
 */
export const IMAGE_KINDS = ['photo', 'render', 'screenshot'] as const;
export type ImageKind = (typeof IMAGE_KINDS)[number];

const IMAGE_TAGS: Record<ImageKind, string | undefined> = {
  photo: undefined,
  render: 'Render',
  screenshot: 'Screenshot',
};

/** The tag on an image that isn't a photo of the board, so buyers can tell. */
export function imageTag(kind: ImageKind): string | undefined {
  return IMAGE_TAGS[kind];
}

/**
 * A board image. `kind: render` marks a 3D render from the design files, so
 * the site can label it and buyers don't mistake it for the real board.
 */
export function imageSchema<I extends z.ZodType>(image: () => I) {
  return z.object({
    src: image(),
    alt: z.string().min(1),
    kind: z.enum(IMAGE_KINDS).default('photo'),
  });
}

/**
 * Paths inside a board's repo, rendered as GitHub links. A trailing slash
 * means a folder; a `#anchor` points at a README section.
 */
export const linksSchema = z
  .object({
    /** Parts the builder buys and fits themselves (not the fab house's BOM). */
    parts: z.string().min(1).optional(),
    assembly: z.string().min(1).optional(),
    bom: z.string().min(1).optional(),
    /** A 3D-printable standoff for mounting the board. */
    standoff: z.string().min(1).optional(),
    firmware: z.string().min(1).optional(),
  })
  .default({});

export type BoardLinks = z.infer<typeof linksSchema>;

/** Something extra in the repo worth pointing builders at, like a printable case. */
export const extraSchema = z.object({
  label: z.string().min(1),
  path: z.string().min(1),
  description: z.string().min(1).optional(),
});

export type Extra = z.infer<typeof extraSchema>;

/**
 * A separate board sold alongside a main board (e.g. a daughter board split
 * out for assembly reasons). It lives on the main board's page, not its own.
 */
export function addOnSchema<I extends z.ZodType>(image: () => I) {
  return z.object({
    name: z.string().min(1),
    description: z.string().min(1),
    /** Short note on when you need it, e.g. "Needed for XBee wireless." */
    note: z.string().min(1).optional(),
    /** Strongly recommended, though buyers can skip it: shown with a "Recommended" tag. */
    recommended: z.boolean().default(false),
    quantity: quantitySchema.optional(),
    orders: z.array(orderSchema).default([]),
    images: z.array(imageSchema(image)).default([]),
    /** Paths in the main board's repo. */
    links: linksSchema,
  });
}

/**
 * An add-on's anchor on its main board's page: "XBee Carrier" -> "xbee-carrier".
 * Fab-house project pages link to it, from outside this repo, so renaming an
 * add-on breaks those links.
 */
export function addOnAnchor(name: string): string {
  return name
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Board frontmatter. `image` comes from Astro's schema context in
 * content.config.ts; tests pass a stand-in.
 */
export function boardSchema<I extends z.ZodType>(image: () => I) {
  return z
    .object({
      name: z.string().min(1),
      tagline: z.string().min(1),
      status: z.enum(BOARD_STATUSES),
      /** Spotlight on the landing page. */
      featured: z.boolean().default(false),
      /** Position in the storefront grid; lower comes first. */
      sortOrder: z.number().int().default(100),
      orders: z.array(orderSchema).default([]),
      quantity: quantitySchema.optional(),
      /** Boards sold alongside this one and shown on its page. */
      addOns: z.array(addOnSchema(image)).default([]),
      /** GitHub `owner/name`. Becomes required once docs are pulled from repos. */
      repo: z.string().regex(REPO_PATTERN, 'Expected a GitHub "owner/name"').optional(),
      /** Git tag or commit the docs and repo links are pinned to. */
      docsRef: z.string().min(1).optional(),
      /** Docs layout in `docs/`: 'standard' (PCB layout) or 'custom' (all *.md). */
      docsLayout: z.enum(DOCS_LAYOUTS).default('standard'),
      /** Slug of another board whose docs this one shares (e.g. a lite variant). */
      docsFrom: z.string().min(1).optional(),
      /** Docs hosted elsewhere, such as a GitHub wiki, linked instead of pulled in. */
      docsUrl: z.url({ protocol: /^https$/ }).optional(),
      /** A web page that installs the board's firmware; replaces the Firmware source link. */
      firmwareInstaller: z.url({ protocol: /^https$/ }).optional(),
      /** A page on this site that tours the board's features, like `/amidala/`. */
      featurePage: z
        .string()
        .regex(/^\/[a-z0-9-]+(\/[a-z0-9-]+)*\/$/, 'Expected a site path like "/amidala/"')
        .optional(),
      /** A live demo of the board's software, runnable in a browser. */
      demoUrl: z.url({ protocol: /^https$/ }).optional(),
      /** Board revision shown on the page. */
      revision: z.string().min(1).optional(),
      links: linksSchema,
      /** Printable cases, jigs, and other accessories in the repo. */
      extras: z.array(extraSchema).default([]),
      /**
       * The board's own logo, shown above its name. `monochrome` marks a
       * single-colour dark logo, which is inverted in dark mode.
       */
      logo: z
        .object({ src: image(), monochrome: z.boolean().default(false) })
        .optional(),
      /** The first image is the card and page image. */
      images: z.array(imageSchema(image)).default([]),
      specs: z.array(z.object({ label: z.string().min(1), value: z.string().min(1) })).default([]),
      /** Slugs of related boards. */
      related: z.array(z.string()).default([]),
    })
    .superRefine((board, ctx) => {
      if (isOrderable(board.status) && board.orders.length === 0) {
        ctx.addIssue({
          code: 'custom',
          path: ['orders'],
          message: `A board that is ${board.status} needs at least one order option`,
        });
      }
      if (board.docsFrom && board.docsRef) {
        ctx.addIssue({
          code: 'custom',
          path: ['docsFrom'],
          message: 'Use docsFrom or docsRef, not both',
        });
      }
      if (board.docsUrl && (board.docsRef || board.docsFrom)) {
        ctx.addIssue({
          code: 'custom',
          path: ['docsUrl'],
          message: 'Use docsUrl, docsRef, or docsFrom, not more than one',
        });
      }
      const hasLinks =
        Object.values(board.links).some(Boolean) ||
        board.extras.length > 0 ||
        board.addOns.some((a) => Object.values(a.links).some(Boolean));
      if (hasLinks && !board.repo) {
        ctx.addIssue({ code: 'custom', path: ['repo'], message: 'links and extras need a repo' });
      }
      const anchors = board.addOns.map((a) => addOnAnchor(a.name));
      anchors.forEach((anchor, i) => {
        if (!anchor || anchors.indexOf(anchor) !== i) {
          ctx.addIssue({
            code: 'custom',
            path: ['addOns', i, 'name'],
            message: `Add-on names need distinct anchors; "${board.addOns[i]!.name}" gives "${anchor}"`,
          });
        }
      });
      const hasFiles = [...board.orders, ...board.addOns.flatMap((a) => a.orders)].some((o) => o.files);
      if (hasFiles && !board.repo) {
        ctx.addIssue({ code: 'custom', path: ['repo'], message: 'orders with files need a repo' });
      }
    });
}

export type Order = z.infer<typeof orderSchema>;
export type Cost = z.infer<typeof costSchema>;

const KIND_LABELS: Record<OrderKind, string> = {
  assembled: 'Assembled',
  'bare-pcb': 'Bare PCB',
};

export function kindLabel(kind: OrderKind): string {
  return KIND_LABELS[kind];
}

/** "~$45" or "~$7.50": always shown as an estimate. */
export function formatCost(cost: { amount: number; currency: string }): string {
  const whole = Number.isInteger(cost.amount);
  const text = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: cost.currency,
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(cost.amount);
  return `~${text}`;
}

/** "Dec 2026", for "price checked" notes. Uses UTC so a date-only value doesn't shift. */
export function formatAsOf(date: Date): string {
  return new Intl.DateTimeFormat('en-US', { month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date);
}

/** Lowest estimated cost across a board's orders, for the storefront card. */
export function lowestCost(orders: readonly Order[]): Cost | undefined {
  let best: Cost | undefined;
  for (const { estimatedCost: c } of orders) {
    if (c && (!best || (c.currency === best.currency && c.amount < best.amount))) best = c;
  }
  return best;
}

/** GitHub URL for the repo, or a path in it, pinned to `ref` (default branch if none). */
export function githubUrl(repo: string, path?: string, ref?: string): string {
  const base = `https://github.com/${repo}`;
  if (!path) return ref ? `${base}/tree/${ref}` : base;
  const clean = path.replace(/^\/+/, '');
  const kind = clean.endsWith('/') ? 'tree' : 'blob';
  return `${base}/${kind}/${ref ?? 'HEAD'}/${clean.replace(/\/+$/, '')}`;
}

const LINK_LABELS: [keyof BoardLinks, string][] = [
  ['firmware', 'Firmware'],
  ['parts', 'Parts to buy'],
  ['assembly', 'Assembly instructions'],
  ['bom', 'Bill of materials (BOM)'],
  ['standoff', 'Printable standoff'],
];

export interface PageLink {
  label: string;
  href: string;
  description?: string;
}

/** Repo links as GitHub URLs, in page order, skipping any not given. Used as is for add-ons. */
export function buildLinks(repo: string, links: BoardLinks, ref?: string): PageLink[] {
  return LINK_LABELS.flatMap(([key, label]) => {
    const path = links[key];
    return path ? [{ label, href: githubUrl(repo, path, ref) }] : [];
  });
}

/**
 * A board page's main links, in the same order on every board: documentation,
 * firmware (the installer when there is one), parts, assembly, BOM, source,
 * and the issue tracker. The standoff is listed with the printables instead.
 */
export function boardLinks(
  repo: string,
  links: BoardLinks,
  options: { ref?: string | undefined; docsHref?: string | undefined; firmwareInstaller?: string | undefined } = {},
): PageLink[] {
  const { ref, docsHref, firmwareInstaller } = options;
  const { standoff: _standoff, firmware, ...files } = links;
  return [
    ...(docsHref ? [{ label: 'Documentation', href: docsHref }] : []),
    ...(firmwareInstaller
      ? [{ label: 'Install firmware', href: firmwareInstaller }]
      : buildLinks(repo, firmware ? { firmware } : {}, ref)),
    ...buildLinks(repo, files, ref),
    { label: 'Source on GitHub', href: githubUrl(repo, undefined, ref) },
    { label: 'File an issue', href: `https://github.com/${repo}/issues/new` },
  ];
}

/** A board's 3D-printable parts: its standoff first, then its extras (cases, jigs, ...). */
export function printableLinks(
  repo: string,
  links: BoardLinks,
  extras: readonly Extra[],
  ref?: string,
): PageLink[] {
  return [
    ...(links.standoff ? [{ label: 'Printable standoff', href: githubUrl(repo, links.standoff, ref) }] : []),
    ...extras.map(({ label, path, description }) => ({
      label,
      href: githubUrl(repo, path, ref),
      ...(description ? { description } : {}),
    })),
  ];
}

const STATUS_RANK: Record<BoardStatus, number> = { available: 0, 'early-access': 1, 'coming-soon': 2, retired: 3 };

const STATUS_LABELS: Record<BoardStatus, string> = {
  available: 'Available',
  'early-access': 'Early access',
  'coming-soon': 'Coming soon',
  retired: 'Retired',
};

export function statusLabel(status: BoardStatus): string {
  return STATUS_LABELS[status];
}

interface Sortable {
  status: BoardStatus;
  sortOrder: number;
  name: string;
}

/** Storefront order: available, then early access, then coming soon, then retired; then sortOrder, then name. */
export function compareBoards(a: Sortable, b: Sortable): number {
  return (
    STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
    a.sortOrder - b.sortOrder ||
    a.name.localeCompare(b.name)
  );
}

/** "PCBWay", "PCBWay and JLCPCB": the providers a board can be ordered from, in order, once each. */
export function providerList(orders: readonly { provider: ProviderId }[]): string {
  return formatList([...new Set(orders.map((o) => providerName(o.provider)))]);
}

/** Join names into prose, with a serial (Oxford) comma: "A, B, and C". */
export function formatList(names: readonly string[]): string {
  if (names.length <= 2) return names.join(' and ');
  return `${names.slice(0, -1).join(', ')}, and ${names.at(-1)}`;
}

/**
 * Look up related boards by slug. Throws on an unknown slug so a typo fails
 * the build instead of silently dropping the link.
 */
export function resolveRelated<T extends { id: string }>(
  boardId: string,
  related: readonly string[],
  all: readonly T[],
): T[] {
  const byId = new Map(all.map((b) => [b.id, b]));
  const missing = related.filter((slug) => !byId.has(slug));
  if (missing.length > 0) {
    throw new Error(`Board "${boardId}" lists unknown related boards: ${missing.join(', ')}`);
  }
  return related.filter((slug) => slug !== boardId).map((slug) => byId.get(slug)!);
}

/**
 * Landing-page selection: every featured board for the spotlight, then the
 * next `moreCount` boards in storefront order. Retired boards are left out.
 */
export function landingBoards<T extends { data: Sortable & { featured: boolean } }>(
  boards: readonly T[],
  moreCount = 3,
): { featured: T[]; more: T[] } {
  const live = boards
    .filter((b) => b.data.status !== 'retired')
    .sort((a, b) => compareBoards(a.data, b.data));
  return {
    featured: live.filter((b) => b.data.featured),
    more: live.filter((b) => !b.data.featured).slice(0, moreCount),
  };
}

/**
 * The boards a feature page tours (those whose `featurePage` is `path`), in
 * storefront order. Retired boards are left out.
 */
export function featureBoards<T extends { data: Sortable & { featurePage?: string | undefined } }>(
  boards: readonly T[],
  path: string,
): T[] {
  return boards
    .filter((b) => b.data.featurePage === path && b.data.status !== 'retired')
    .sort((a, b) => compareBoards(a.data, b.data));
}

/**
 * The board whose docs a board's Documentation link points to: itself when
 * it has a docsRef, the `docsFrom` board once that board has a docsRef, or
 * undefined for none yet. Throws if docsFrom names an unknown board.
 */
export function docsBoardFor(
  board: { id: string; data: { docsRef?: string | undefined; docsFrom?: string | undefined } },
  all: readonly { id: string; data: { docsRef?: string | undefined } }[],
): string | undefined {
  if (board.data.docsRef) return board.id;
  const from = board.data.docsFrom;
  if (!from) return undefined;
  const target = all.find((b) => b.id === from);
  if (!target) throw new Error(`Board "${board.id}" has docsFrom "${from}", which is not a board`);
  return target.data.docsRef ? target.id : undefined;
}

/**
 * Where a board's docs live outside this site: its own `docsUrl`, or the
 * `docsFrom` board's. Undefined when its docs are pulled in, or there are none.
 */
export function externalDocsUrl(
  board: { data: { docsUrl?: string | undefined; docsFrom?: string | undefined } },
  all: readonly { id: string; data: { docsUrl?: string | undefined } }[],
): string | undefined {
  if (board.data.docsUrl) return board.data.docsUrl;
  const from = board.data.docsFrom;
  return from ? all.find((b) => b.id === from)?.data.docsUrl : undefined;
}
