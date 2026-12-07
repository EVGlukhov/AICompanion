import type { NewsItem } from "@/types";

const cultureDesk = {
  id: "culture-desk",
  name: "Культурный дневник",
  baseUrl: "https://example.com/culture",
};

export const seedNews: NewsItem[] = [
  {
    id: "autumn-garden-music",
    title: "Осенний музыкальный вечер в ботаническом саду",
    summary:
      "Камерный концерт перенесут в стеклянную оранжерею при дождливой погоде.",
    publishedAt: "2026-12-07T17:18:00.000Z",
    scope: "local",
    location: "Центральный район",
    interests: ["музыка", "искусство", "прогулки"],
    source: cultureDesk,
    originalUrl: "https://example.com/culture/autumn-garden-music",
  },
  {
    id: "language-club-evening",
    title: "Новый вечер разговорного итальянского",
    summary:
      "Городской клуб открывает бесплатную встречу для начинающих раз в неделю.",
    publishedAt: "2026-12-07T15:40:00.000Z",
    scope: "local",
    location: "Северный район",
    interests: ["языки", "общение"],
    source: {
      id: "city-life",
      name: "Городская жизнь",
      baseUrl: "https://example.com/city",
    },
    originalUrl: "https://example.com/city/italian-speaking-evening",
  },
  {
    id: "regional-art-train",
    title: "Выставочный поезд художников прибывает в регион",
    summary:
      "Мобильная галерея собрала работы художников из малых городов страны.",
    publishedAt: "2026-12-06T13:15:00.000Z",
    scope: "country",
    location: "По России",
    interests: ["искусство", "музыка", "путешествия"],
    source: cultureDesk,
    originalUrl: "https://example.com/culture/regional-art-train",
  },
];
