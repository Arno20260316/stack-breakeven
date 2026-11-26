import { NextResponse, type NextRequest } from "next/server";
import { buildAffiliateDestinationUrl, getAffiliatePartner } from "@/lib/affiliate/registry";

export async function GET(request: NextRequest, ctx: RouteContext<"/go/[slug]">) {
  const { slug } = await ctx.params;
  const partner = getAffiliatePartner(slug);

  if (!partner) {
    return NextResponse.redirect(new URL("/", request.url), {
      status: 307,
      headers: {
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  const reqUrl = new URL(request.url);
  const campaignContext = reqUrl.searchParams.get("ctx") ?? undefined;
  const destination = buildAffiliateDestinationUrl(partner, campaignContext);

  return NextResponse.redirect(destination, {
    status: 307,
    headers: {
      "X-Robots-Tag": "noindex, nofollow",
      "Cache-Control": "private, no-store",
    },
  });
}
