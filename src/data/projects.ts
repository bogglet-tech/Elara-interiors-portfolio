import type { ImageMetadata } from 'astro';
import { photos } from './content';

/* ---------- Projects ----------
   Each project's photos are found automatically: put them in src/assets/projects/<slug>/ (see
   project-originals/README.md for the one-command resize). Nothing else needs editing to add photos.

   PLACEHOLDER: the six projects below use made-up names and the stock photos in `placeholders` until real photos
   are added to a project's folder. Change the text, then rename/create the folder to match `slug`. */

type ProjectInfo = {
  /** URL and folder name: src/assets/projects/<slug>/ */
  slug: string;
  title: string;
  /** e.g. '3 BHK apartment' */
  type: string;
  /** Rooms or work covered */
  scope: string[];
  /** One or two sentences, shown on the card and under the banner */
  summary: string;
  /** Longer story, one string per paragraph */
  story: string[];
  // Optional facts. Fill in what is true and they appear on the project page; leave out the rest.
  location?: string; // e.g. 'Kochi'
  year?: string; // e.g. '2025'
  area?: string; // e.g. '1,450 sq ft'
  /** Stock photos shown until the project's own folder has images */
  placeholders: ImageMetadata[];
};

const info: ProjectInfo[] = [
  {
    slug: 'teak-residence',
    title: 'Teak Residence',
    type: 'Apartment',
    scope: ['Bedrooms', 'Wardrobes', 'Lighting'],
    summary: 'Warm teak panelling, slatted walls and soft cove lighting across the bedrooms.',
    story: [
      'Wood leads this home. Teak panelling and slatted walls give the bedrooms a calm, grounded feel, softened by concealed cove lighting and layered lamps.',
      'Beds, side tables and wardrobes were made to measure so the rooms stay uncluttered and easy to live in.',
    ],
    placeholders: [photos.heroTeakBedroom, photos.bedroomSlats, photos.bedroomSunlit, photos.bedroomLamps, photos.wardrobeWood, photos.bedroomSage, photos.bedroomVelvet, photos.bedroomDark, photos.bedroomGrey],
  },
  {
    slug: 'golden-hour-living',
    title: 'Golden Hour Living',
    type: 'Villa',
    scope: ['Living room', 'Lighting', 'Furniture'],
    summary: 'A double-height living room warmed by golden cove lighting and a deep sectional.',
    story: [
      'The brief was a living room that feels generous in daytime and intimate at night. Marble floors, a cream sectional and a ceiling of golden cove light do both.',
      'Seating, TV wall and lighting were planned together so every angle of the room is considered.',
    ],
    placeholders: [photos.goldenLiving, photos.loungeDark, photos.livingLeather, photos.livingDark, photos.livingPendants, photos.livingArched, photos.sofaCorner, photos.livingWide],
  },
  {
    slug: 'green-velvet-lounge',
    title: 'Green Velvet Lounge',
    type: 'Apartment',
    scope: ['Lounge', 'Study', 'Kitchen'],
    summary: 'Deep greens, velvet and wooden slats tie the lounge, study and kitchen together.',
    story: [
      'A single colour story runs through the home. Green velvet in the lounge returns on the study wall and the kitchen cabinets, paired with warm wood so it never feels heavy.',
    ],
    placeholders: [photos.greenLounge, photos.studyGreen, photos.kitchenGreen, photos.diningGreen, photos.officeStudio],
  },
  {
    slug: 'blue-wall-dining',
    title: 'Blue Wall Dining',
    type: 'Independent house',
    scope: ['Dining', 'Living room', 'Furniture'],
    summary: 'A deep blue feature wall, statement pendants and a dining set made to the room.',
    story: [
      'The dining area is the heart of this house, so it got the boldest wall. Deep blue behind a custom six-seater table and a sculptural pendant makes family meals feel like an occasion.',
    ],
    placeholders: [photos.diningDarkwall, photos.diningPendant, photos.diningGarden, photos.livingBlue, photos.livingTan, photos.livingRug],
  },
  {
    slug: 'marble-kitchen-home',
    title: 'Marble Kitchen Home',
    type: 'Apartment',
    scope: ['Modular kitchen', 'Dining', 'Storage'],
    summary: 'Marble counters, glass-front cabinets and tandem storage planned around daily cooking.',
    story: [
      'A modular kitchen planned around how the family really cooks: tandem drawers beside the hob, a bottle pull-out, tall units to keep the counter clear, and marble that stays easy to wipe down.',
    ],
    placeholders: [photos.kitchenMarble, photos.kitchenWhite, photos.kitchenGreen, photos.furnitureWall, photos.diningGreen],
  },
  {
    slug: 'pool-villa',
    title: 'Pool Villa',
    type: 'Villa',
    scope: ['Whole home', 'Furniture', 'Entrance'],
    summary: 'A white villa with timber soffits, finished inside with bespoke furniture.',
    story: [
      'From the entrance console under a slatted timber ceiling to the pool terrace, the villa was furnished as one scheme, with customised movable pieces that can travel with the family.',
    ],
    placeholders: [photos.villaPool, photos.furnitureConsole, photos.livingCane, photos.livingWide, photos.livingArched, photos.furnitureWall],
  },
];

/* ---------- Resolve photos from disk ---------- */

// Eager glob: gives each file's ImageMetadata (path, width, height). Only the sizes Astro is asked
// to generate are written to dist/, so unused originals never reach the deployed site.
const files = import.meta.glob<{ default: ImageMetadata }>('../assets/projects/*/*.{jpg,jpeg,png,webp}', { eager: true });

const byFolder = new Map<string, { name: string; image: ImageMetadata }[]>();
for (const [path, mod] of Object.entries(files)) {
  const [, folder, file] = path.match(/projects\/([^/]+)\/([^/]+)$/) ?? [];
  if (!folder) continue;
  byFolder.set(folder, [...(byFolder.get(folder) ?? []), { name: file, image: mod.default }]);
}
const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true });

export type ProjectPhoto = { image: ImageMetadata; alt: string };
export type Project = Omit<ProjectInfo, 'placeholders'> & {
  cover: ProjectPhoto;
  photos: ProjectPhoto[];
  /** True while the stock photos are standing in for real ones */
  isPlaceholder: boolean;
};

export const projects: Project[] = info.map(({ placeholders, ...p }) => {
  const own = (byFolder.get(p.slug) ?? []).sort((a, b) => natural(a.name, b.name));
  const isPlaceholder = own.length === 0;
  const images = isPlaceholder ? placeholders : own.map((o) => o.image);
  const list = images.map((image, i) => ({ image, alt: `${p.title}: ${p.type.toLowerCase()} interior, photo ${i + 1}` }));
  const coverAt = isPlaceholder ? 0 : Math.max(0, own.findIndex((o) => /^cover\./i.test(o.name)));
  return { ...p, photos: list, cover: list[coverAt], isPlaceholder };
});

export const getProject = (slug: string) => projects.find((p) => p.slug === slug);
