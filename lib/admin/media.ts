import "server-only";
import { prisma } from "@/lib/prisma";

// Finding uploaded images that nothing on the site references any more, so they
// can be deleted from storage. An image URL can only reach the site through a
// content image field (brand logos, OG image, hero photo) or a room photo, so
// those — plus the testing-mode snapshot, which may still restore an older
// reference — are the only places we have to look. We match the whole stored
// URL as a substring of the combined JSON, which is deliberately conservative:
// it can never flag a file that is still referenced anywhere.

export type MediaRef = { id: string; key: string; url: string };

// Pure core: which assets have URLs that appear in none of the reference blobs.
export function unusedAssets<T extends { url: string }>(
  assets: T[],
  references: string[],
): T[] {
  const hay = references.join("\n");
  return assets.filter((a) => a.url && !hay.includes(a.url));
}

export async function findUnusedMedia(): Promise<MediaRef[]> {
  const [settings, assets, roomPhotos] = await Promise.all([
    prisma.siteSettings.findUniqueOrThrow({
      where: { id: 1 },
      select: { content: true, testSnapshot: true },
    }),
    prisma.mediaAsset.findMany({ select: { id: true, key: true, url: true } }),
    // The only reorderable list that holds uploaded images. If another
    // image-bearing list is ever added, include it here too.
    prisma.roomPhoto.findMany({ select: { url: true } }),
  ]);

  const references = [
    JSON.stringify(settings.content ?? ""),
    JSON.stringify(settings.testSnapshot ?? ""),
    roomPhotos.map((p) => p.url).join("\n"),
  ];
  return unusedAssets(assets, references);
}
