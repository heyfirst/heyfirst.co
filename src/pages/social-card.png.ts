import { socialCardResponse } from "@heyfirst/og-image";
import { ogTheme } from "@/og-theme";
import { siteConfig } from "@/site.config";

export async function GET() {
	return socialCardResponse(ogTheme, { title: siteConfig.title, tagline: siteConfig.description });
}
