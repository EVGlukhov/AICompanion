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
