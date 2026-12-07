import type { NewsItem } from "@/types";

export function filterNewsByInterests(
  items: NewsItem[],
  interests: string[],
): NewsItem[] {
  const normalized = interests.map((interest) => interest.toLowerCase());

  return [...items]
    .map((item) => {
      const score = item.interests.reduce(
        (total, interest) =>
          total + (normalized.includes(interest.toLowerCase()) ? 1 : 0),
        0,
      );
      return { item, score };
    })
    .sort((left, right) => right.score - left.score)
    .map(({ item }) => item);
}
