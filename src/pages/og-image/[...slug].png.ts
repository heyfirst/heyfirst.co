import { ogPostResponse } from "@heyfirst/og-image";
import type { APIContext } from "astro";
import { getPost } from "@/data/post";
import { ogTheme } from "@/og-theme";
import { getFormattedDate } from "@/utils/date";

export async function GET(context: APIContext) {
	const post = await getPost(context.params.slug ?? "");
	if (!post) return new Response(null, { status: 404 });

	const date = getFormattedDate(post.data.updatedDate ?? post.data.publishDate, {
		month: "long",
		weekday: "long",
	});
	return ogPostResponse(ogTheme, { title: post.data.title, date });
}
