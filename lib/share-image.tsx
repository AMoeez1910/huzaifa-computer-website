/* eslint-disable @next/next/no-img-element -- drawn into a picture, never sent to a browser */
import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { findItem } from "@/lib/catalog";
import { formatPrice } from "@/lib/pricing";
import { SITE_NAME } from "@/lib/site";
import type { CatalogItem, CatalogKind } from "@/types/catalog";

/** The size WhatsApp, Facebook, X and LinkedIn show in full width. */
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };
const PHOTO_SIZE = 510;

const NAVY = "#2a2a72";
const INK = "#14152b";
const MUTED = "#4b4d68";

async function readLogo() {
  const file = join(process.cwd(), "public/web-app-manifest-512x512.png");
  return `data:image/png;base64,${await readFile(file, "base64")}`;
}

/** The site's own typeface. Pictures need OTF files: they cannot read WOFF2. */
async function imageOptions() {
  const [medium, semiBold] = await Promise.all([
    readFile(join(process.cwd(), "app/fonts/Metropolis-Medium.otf")),
    readFile(join(process.cwd(), "app/fonts/Metropolis-SemiBold.otf")),
  ]);
  return {
    ...SHARE_IMAGE_SIZE,
    fonts: [
      { name: "Metropolis", data: medium, weight: 500 as const },
      { name: "Metropolis", data: semiBold, weight: 600 as const },
    ],
  };
}

/**
 * Product photos arrive in any format and size. Chat apps cannot show some of
 * them (AVIF, for one), so the photo is redrawn as a PNG that always works.
 */
async function readPhoto(url: string | undefined) {
  if (!url) return null;
  try {
    const response = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return null;
    const photo = await sharp(Buffer.from(await response.arrayBuffer()))
      .flatten({ background: "#ffffff" })
      .trim({ threshold: 12 })
      .resize(PHOTO_SIZE, PHOTO_SIZE, { fit: "contain", background: "#ffffff" })
      .png()
      .toBuffer();
    return `data:image/png;base64,${photo.toString("base64")}`;
  } catch (error) {
    // A card without the photo is better than a broken link preview.
    console.warn(`Could not read ${url} for a share image`, error);
    return null;
  }
}

function Frame({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 50,
        padding: "0 60px",
        background: "#ffffff",
        borderBottom: `28px solid ${NAVY}`,
        color: INK,
        fontFamily: "Metropolis",
        fontWeight: 500,
      }}
    >
      {children}
    </div>
  );
}

export async function siteShareImage() {
  return new ImageResponse(
    <Frame>
      <div style={{ display: "flex", flexDirection: "column", gap: 36 }}>
        <img src={await readLogo()} width={150} height={150} alt="" />
        <div style={{ fontSize: 84, fontWeight: 600, lineHeight: 1.1 }}>
          {SITE_NAME}
        </div>
        <div style={{ fontSize: 42, color: MUTED }}>
          New and used printers. Delivery all over Pakistan.
        </div>
      </div>
    </Frame>,
    await imageOptions(),
  );
}

/** "hp-laserjet-5200-e0961da6.png" */
export function shareImageFile(item: CatalogItem) {
  return `${item.href.split("/").at(-1)}.png`;
}

function describe(item: CatalogItem) {
  return [
    item.soldOut && "Sold out",
    item.condition,
    item.type,
    item.function === "All-in-One" && "All-in-one",
  ]
    .filter(Boolean)
    .join(", ");
}

/** The picture people see when they share a product link, or null if there is no such product. */
export async function productShareImage(kind: CatalogKind, slug: string) {
  const item = await findItem(kind, slug);
  if (!item) return null;
  const [logo, photo] = await Promise.all([
    readLogo(),
    readPhoto(item.images[0]),
  ]);

  return new ImageResponse(
    <Frame>
      {photo && (
        <img src={photo} width={PHOTO_SIZE} height={PHOTO_SIZE} alt="" />
      )}
      <div
        style={{ flex: 1, display: "flex", flexDirection: "column", gap: 22 }}
      >
        <div
          style={{
            fontSize: item.name.length > 26 ? 50 : 60,
            fontWeight: 600,
            lineHeight: 1.15,
          }}
        >
          {item.name}
        </div>
        <div style={{ fontSize: 30, color: MUTED }}>{describe(item)}</div>
        {item.price && (
          <div style={{ fontSize: 46, fontWeight: 600, color: NAVY }}>
            {formatPrice(item.price.amount)}
          </div>
        )}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 18,
            marginTop: 26,
            fontSize: 28,
          }}
        >
          <img src={logo} width={72} height={72} alt="" />
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontWeight: 600 }}>{SITE_NAME}</div>
            <div style={{ color: MUTED }}>Delivery all over Pakistan</div>
          </div>
        </div>
      </div>
    </Frame>,
    await imageOptions(),
  );
}
