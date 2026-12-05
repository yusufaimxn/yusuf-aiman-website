import { articleOgImage } from "@/components/blog/og";

// The article's share image, drawn from its title (see components/blog/og.tsx).
export const runtime = "nodejs";
export const revalidate = 3600;

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return articleOgImage("ms", (await params).slug);
}
