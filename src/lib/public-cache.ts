import { revalidateTag, unstable_cache } from "next/cache";
import { db } from "./db";

export const PUBLIC_CACHE_TAGS = {
  settings: "public-settings",
  packages: "public-packages",
  portfolio: "public-portfolio",
  testimonials: "public-testimonials",
} as const;

export const getPublicSettings = unstable_cache(
  async () => db.appSetting.findUnique({ where: { id: "business" } }),
  ["public-settings"],
  { revalidate: 120, tags: [PUBLIC_CACHE_TAGS.settings] }
);

export const getHomeData = unstable_cache(
  async () => {
    const [packages, photos, testimonials] = await Promise.all([
      db.package.findMany({
        where: { active: true, deletedAt: null },
        include: { features: { select: { name: true } } },
        orderBy: { price: "asc" },
        take: 2,
      }),
      db.portfolio.findMany({
        where: { published: true, demo: false },
        orderBy: { createdAt: "asc" },
        take: 3,
        select: { id: true, title: true, image: true, description: true, location: true, demo: true },
      }),
      db.testimonial.findMany({
        where: { published: true, user: { deletedAt: null } },
        select: { id: true, message: true, rating: true, user: { select: { name: true } } },
        take: 3,
      }),
    ]);

    return {
      packages: packages.map(pkg => ({
        id: pkg.id,
        name: pkg.name,
        description: pkg.description,
        price: pkg.price.toString(),
        image: pkg.image,
        guests: pkg.guests,
        features: pkg.features,
      })),
      photos,
      testimonials,
    };
  },
  ["public-home-data"],
  {
    revalidate: 60,
    tags: [PUBLIC_CACHE_TAGS.packages, PUBLIC_CACHE_TAGS.portfolio, PUBLIC_CACHE_TAGS.testimonials],
  }
);

export const getPublicPackages = unstable_cache(
  async () => {
    const packages = await db.package.findMany({
      where: { active: true, deletedAt: null },
      include: { features: { select: { name: true } } },
      orderBy: { price: "asc" },
    });
    return packages.map(({ id, name, price, description, image, guests, features }) => ({
      id,
      name,
      price: price.toString(),
      description,
      image,
      guests,
      features,
    }));
  },
  ["public-packages-list"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.packages] }
);

export const getPublicPackage = unstable_cache(
  async (id: string) => {
    const pkg = await db.package.findFirst({
      where: { id, active: true, deletedAt: null },
      include: { features: { select: { id: true, name: true } } },
    });
    if (!pkg) return null;
    return {
      id: pkg.id,
      name: pkg.name,
      description: pkg.description,
      price: pkg.price.toString(),
      image: pkg.image,
      guests: pkg.guests,
      features: pkg.features,
    };
  },
  ["public-package-detail"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.packages] }
);

export const getPublicPortfolio = unstable_cache(
  async () =>
    db.portfolio.findMany({
      where: { published: true },
      orderBy: { createdAt: "desc" },
      select: { id: true, title: true, image: true, description: true, location: true, demo: true },
    }),
  ["public-portfolio-list"],
  { revalidate: 60, tags: [PUBLIC_CACHE_TAGS.portfolio] }
);

export function revalidatePublicResource(resource: string) {
  if (resource === "packages") revalidateTag(PUBLIC_CACHE_TAGS.packages, { expire: 0 });
  else if (resource === "portfolio") revalidateTag(PUBLIC_CACHE_TAGS.portfolio, { expire: 0 });
  else if (resource === "testimonials") revalidateTag(PUBLIC_CACHE_TAGS.testimonials, { expire: 0 });
  else if (resource === "settings") revalidateTag(PUBLIC_CACHE_TAGS.settings, { expire: 0 });
}
