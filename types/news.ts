export type NewsScope = "local" | "country";

export type NewsSource = {
  id: string;
  name: string;
  baseUrl: string;
};

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  publishedAt: string;
  scope: NewsScope;
  location: string;
  interests: string[];
  source: NewsSource;
  originalUrl: string;
};
