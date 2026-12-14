import type { SearchOptions } from "@heyfirst/search-postgres";

export const searchOptions: SearchOptions = {
	collections: [
		{
			name: "post",
			urlPrefix: "/posts/",
			fields: {
				title: "title",
				description: "description",
				body: "body",
				publishedAt: "publish_date",
			},
		},
		{
			name: "snippet",
			urlPrefix: "/snippets/",
			fields: {
				title: "title",
				description: "description",
				body: "body",
				publishedAt: "publish_date",
			},
		},
	],
	taxonomy: "tag",
};
