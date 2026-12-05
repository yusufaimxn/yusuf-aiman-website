import { rssResponse } from "@/components/blog/pages";

// RSS feed of the latest articles, for readers and for tools that auto-share new posts.
export const revalidate = 300;

export function GET() {
  return rssResponse("en");
}
