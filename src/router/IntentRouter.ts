import { AKIRA_INTENTS } from "./intent.categories";

export interface RouterResult {
  useAkira: boolean;
  category: string | null;
  capabilities: string[];
  confidence: number;
  matches: string[];
}

export class IntentRouter {

  private threshold = 0.30;

  route(message: string): RouterResult {
    const trimmed = message.trim();
    const lowerTrimmed = trimmed.toLowerCase();

    if (lowerTrimmed.startsWith("earth")) {
      return {
        useAkira: true,
        category: "forced-local",
        capabilities: [],
        confidence: 1,
        matches: ["earth"]
      };
    }

    if (lowerTrimmed.startsWith("water")) {
      return {
        useAkira: false,
        category: "forced-ai",
        capabilities: [],
        confidence: 1,
        matches: ["water"]
      };
    }
    const input = message.toLowerCase();

    let bestCategory: string | null = null;
    let bestScore = 0;
    let bestCapabilities: string[] = [];
    let bestMatches: string[] = [];


    for (const [category, intent] of Object.entries(AKIRA_INTENTS)) {

      const matches = intent.keywords.filter(keyword =>
        input.includes(keyword.toLowerCase())
      );


      if (matches.length === 0) {
        continue;
      }


      let score = 0;


      for (const match of matches) {

        if (match.includes(" ")) {
          score += 0.35;
        }
        else if (match.length > 7) {
          score += 0.25;
        }
        else {
          score += 0.15;
        }

      }


      if (matches.length >= 2) {
        score += 0.25;
      }


      score = Math.min(score, 1);


      if (score > bestScore) {
        bestScore = score;
        bestCategory = category;
        bestCapabilities = intent.capabilities;
        bestMatches = matches;
      }

    }


    return {
      useAkira: bestScore >= this.threshold,
      category: bestCategory,
      capabilities: bestCapabilities,
      confidence: Number(bestScore.toFixed(2)),
      matches: bestMatches
    };

  }

}
