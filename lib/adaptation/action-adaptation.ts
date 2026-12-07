export type AdaptationWeights = {
  responseWarmth: number;
  memoryInfluence: number;
  newsInterest: number;
};

export type ExplicitAdaptationAction =
  | "prefer-warm-response"
  | "prefer-concise-response"
  | "remember-user-interest"
  | "forget-user-interest"
  | "open-news-topic";

export const seedAdaptationWeights: AdaptationWeights = {
  responseWarmth: 70,
  memoryInfluence: 65,
  newsInterest: 50,
};

export function isAdaptationWeights(
  value: unknown,
): value is AdaptationWeights {
  if (typeof value !== "object" || value === null) return false;

  return (
    "responseWarmth" in value &&
    typeof value.responseWarmth === "number" &&
    Number.isInteger(value.responseWarmth) &&
    value.responseWarmth >= 0 &&
    value.responseWarmth <= 100 &&
    "memoryInfluence" in value &&
    typeof value.memoryInfluence === "number" &&
    Number.isInteger(value.memoryInfluence) &&
    value.memoryInfluence >= 0 &&
    value.memoryInfluence <= 100 &&
    "newsInterest" in value &&
    typeof value.newsInterest === "number" &&
    Number.isInteger(value.newsInterest) &&
    value.newsInterest >= 0 &&
    value.newsInterest <= 100
  );
}

const clamp = (value: number) => Math.max(0, Math.min(100, value));

export function applyExplicitAdaptationAction(
  weights: AdaptationWeights,
  action: ExplicitAdaptationAction,
): AdaptationWeights {
  switch (action) {
    case "prefer-warm-response":
      return { ...weights, responseWarmth: clamp(weights.responseWarmth + 5) };
    case "prefer-concise-response":
      return { ...weights, responseWarmth: clamp(weights.responseWarmth - 5) };
    case "remember-user-interest":
      return {
        ...weights,
        memoryInfluence: clamp(weights.memoryInfluence + 5),
      };
    case "forget-user-interest":
      return {
        ...weights,
        memoryInfluence: clamp(weights.memoryInfluence - 5),
      };
    case "open-news-topic":
      return { ...weights, newsInterest: clamp(weights.newsInterest + 3) };
  }
}

export function resetAdaptationWeights(): AdaptationWeights {
  return { ...seedAdaptationWeights };
}
