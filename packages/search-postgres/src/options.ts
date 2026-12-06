export type SearchCollection = {
	name: string;
	urlPrefix: string;
	fields: { title: string; description: string; body: string; publishedAt: string };
};

export type SearchOptions = { collections: SearchCollection[]; taxonomy: string };
