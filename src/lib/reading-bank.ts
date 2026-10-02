// Original IELTS-style practice content. Not official IELTS material.

export type ReadingQType =
  | "multiple-choice"
  | "tfng"
  | "matching-headings"
  | "sentence-completion";

export interface ReadingQuestion {
  id: string;
  type: ReadingQType;
  prompt: string;
  options?: string[];
  answer: string;
  explanation: string;
}

export interface ReadingSet {
  id: string;
  title: string;
  difficulty: "Easy" | "Medium" | "Hard";
  recommendedMinutes: number;
  passage: string[];
  questions: ReadingQuestion[];
}

export const QTYPE_LABEL: Record<ReadingQType, string> = {
  "multiple-choice": "Multiple choice",
  tfng: "True / False / Not Given",
  "matching-headings": "Matching headings",
  "sentence-completion": "Sentence completion",
};

export const READING_SETS: ReadingSet[] = [
  {
    id: "urban-green-spaces",
    title: "The Rise of Urban Green Spaces",
    difficulty: "Medium",
    recommendedMinutes: 18,
    passage: [
      "A — For much of the twentieth century, city planning treated parks as decorative extras: pleasant but optional. That view has shifted sharply. A growing body of research links access to green space with lower stress, better concentration, and even faster recovery after illness. As a result, planners now describe parks, street trees, and community gardens as essential infrastructure rather than luxury.",
      "B — The economic argument has helped persuade sceptical councils. Studies in several large cities found that homes near well-maintained parks sell for measurably more, and that retail streets with mature trees keep shoppers for longer. One widely cited analysis estimated that every dollar spent on park maintenance returns several dollars in health savings and tourism revenue, although economists caution that the exact multiplier varies by city.",
      "C — Design matters as much as quantity. Researchers distinguish between spaces people merely see and spaces they actually use. A small courtyard with seating, shade, and drinking water may attract more daily visitors than a vast lawn with no shelter. Safety is equally decisive: good lighting, clear sightlines, and regular maintenance predict use far better than size alone.",
      "D — Critics warn that greening can accelerate gentrification. When a neglected area gains an attractive park, rents nearby often rise, and long-term residents may be priced out. Some cities now pair park investment with affordable-housing protections, arguing that green benefits should not become a privilege. The debate illustrates a broader lesson: a park is never only a park; it reflects choices about who the city is for.",
    ],
    questions: [
      {
        id: "r1",
        type: "multiple-choice",
        prompt: "According to paragraph A, planners now view green spaces as…",
        options: [
          "a pleasant luxury for wealthy districts",
          "essential infrastructure for city life",
          "useful mainly for recovery after illness",
          "a replacement for street trees",
        ],
        answer: "essential infrastructure for city life",
        explanation:
          "Paragraph A says planners now describe parks and gardens as 'essential infrastructure rather than luxury'.",
      },
      {
        id: "r2",
        type: "multiple-choice",
        prompt: "The economic argument in paragraph B is…",
        options: [
          "proven to return the same amount in every city",
          "based only on house prices",
          "persuasive but the exact return varies by city",
          "rejected by most councils",
        ],
        answer: "persuasive but the exact return varies by city",
        explanation:
          "Paragraph B cites health and tourism returns but notes economists caution 'the exact multiplier varies by city'.",
      },
      {
        id: "r3",
        type: "multiple-choice",
        prompt: "Paragraph C suggests a small courtyard can outperform a large lawn when it has…",
        options: [
          "rare plants and sculptures",
          "seating, shade, and water",
          "a sports field",
          "a car park nearby",
        ],
        answer: "seating, shade, and water",
        explanation:
          "Paragraph C: 'A small courtyard with seating, shade, and drinking water may attract more daily visitors than a vast lawn with no shelter.'",
      },
      {
        id: "r4",
        type: "tfng",
        prompt: "Homes near well-maintained parks sell for higher prices. (TRUE / FALSE / NOT GIVEN)",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "TRUE",
        explanation:
          "Paragraph B states homes near well-maintained parks 'sell for measurably more'.",
      },
      {
        id: "r5",
        type: "tfng",
        prompt: "Every dollar spent on parks returns exactly five dollars. (TRUE / FALSE / NOT GIVEN)",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation:
          "Paragraph B says 'several dollars' but warns the multiplier varies — 'exactly five' contradicts the passage.",
      },
      {
        id: "r6",
        type: "tfng",
        prompt: "Shoppers spend longer on retail streets with mature trees because of cleaner air. (TRUE / FALSE / NOT GIVEN)",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "NOT GIVEN",
        explanation:
          "The passage says shoppers stay longer but never gives cleaner air as the reason.",
      },
      {
        id: "r7",
        type: "tfng",
        prompt: "Park size alone is the best predictor of how much a space is used. (TRUE / FALSE / NOT GIVEN)",
        options: ["TRUE", "FALSE", "NOT GIVEN"],
        answer: "FALSE",
        explanation:
          "Paragraph C says lighting, sightlines, and maintenance 'predict use far better than size alone'.",
      },
      {
        id: "r8",
        type: "matching-headings",
        prompt: "Which paragraph discusses the financial case for parks?",
        options: ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
        answer: "Paragraph B",
        explanation: "Paragraph B covers house prices, retail, and returns on maintenance spending.",
      },
      {
        id: "r9",
        type: "matching-headings",
        prompt: "Which paragraph discusses who benefits — and who may be harmed?",
        options: ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
        answer: "Paragraph D",
        explanation:
          "Paragraph D covers gentrification, rising rents, and affordable-housing protections.",
      },
      {
        id: "r10",
        type: "matching-headings",
        prompt: "Which paragraph discusses usability and safety features?",
        options: ["Paragraph A", "Paragraph B", "Paragraph C", "Paragraph D"],
        answer: "Paragraph C",
        explanation:
          "Paragraph C covers seating, shade, lighting, sightlines, and maintenance.",
      },
      {
        id: "r11",
        type: "sentence-completion",
        prompt: "Complete: Good lighting, clear sightlines, and ______ predict use better than size.",
        answer: "regular maintenance",
        explanation:
          "Paragraph C lists 'good lighting, clear sightlines, and regular maintenance'. Accept minor wording variants.",
      },
      {
        id: "r12",
        type: "sentence-completion",
        prompt: "Complete: Some cities pair park investment with ______ protections.",
        answer: "affordable-housing",
        explanation:
          "Paragraph D: 'pair park investment with affordable-housing protections'. Accept 'affordable housing'.",
      },
    ],
  },
];

export function normalizeAnswer(s: string): string {
  return s.trim().toLowerCase().replace(/[-_]+/g, " ").replace(/\s+/g, " ").replace(/[.“”"'.]/g, "");
}

export function isAnswerCorrect(q: ReadingQuestion, given: string): boolean {
  if (q.type === "sentence-completion") {
    return normalizeAnswer(given) === normalizeAnswer(q.answer);
  }
  return given.trim() === q.answer.trim();
}
