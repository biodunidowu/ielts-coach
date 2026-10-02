// Original IELTS-style writing prompts. Not official IELTS material.

export interface WritingPrompt {
  id: string;
  taskType: "task1" | "task2";
  ieltsType: "academic" | "general" | "both";
  category: string;
  prompt: string;
  suggestedMinutes: number;
  minWords: number;
}

export const WRITING_PROMPTS: WritingPrompt[] = [
  {
    id: "t2-opinion-tech",
    taskType: "task2",
    ieltsType: "both",
    category: "Opinion",
    prompt:
      "Some people believe that technology has made our lives more complex, while others think it has made life simpler. To what extent do you agree or disagree?",
    suggestedMinutes: 40,
    minWords: 250,
  },
  {
    id: "t2-discussion-education",
    taskType: "task2",
    ieltsType: "both",
    category: "Discussion",
    prompt:
      "Some people think university education should be free for all students, while others believe students should pay for their own tuition. Discuss both views and give your own opinion.",
    suggestedMinutes: 40,
    minWords: 250,
  },
  {
    id: "t2-advantages-cities",
    taskType: "task2",
    ieltsType: "both",
    category: "Advantages / Disadvantages",
    prompt:
      "More people are moving to large cities. Do the advantages of this trend outweigh the disadvantages?",
    suggestedMinutes: 40,
    minWords: 250,
  },
  {
    id: "t2-problem-environment",
    taskType: "task2",
    ieltsType: "both",
    category: "Problem / Solution",
    prompt:
      "Plastic pollution is a growing problem in many countries. What are the causes of this problem, and what solutions can you suggest?",
    suggestedMinutes: 40,
    minWords: 250,
  },
  {
    id: "t1-academic-chart",
    taskType: "task1",
    ieltsType: "academic",
    category: "Charts / Graphs",
    prompt:
      "The chart shows the percentage of households in three cities with access to green space within 500 metres, in 2000 and 2020. Summarise the information by selecting and reporting the main features, and make comparisons where relevant. (Describe the trends you would expect; no image needed for this practice prompt.)",
    suggestedMinutes: 20,
    minWords: 150,
  },
  {
    id: "t1-academic-process",
    taskType: "task1",
    ieltsType: "academic",
    category: "Processes",
    prompt:
      "The diagram illustrates how rainwater is collected and reused in a city park system. Summarise the information by selecting and reporting the main features. (Write at least 150 words describing the stages clearly.)",
    suggestedMinutes: 20,
    minWords: 150,
  },
  {
    id: "t1-general-letter",
    taskType: "task1",
    ieltsType: "general",
    category: "Letter writing",
    prompt:
      "You recently moved to a new apartment and a neighbour has been very helpful. Write a letter to your neighbour. In your letter: thank them, explain how their help made a difference, and invite them for a meal. Write at least 150 words.",
    suggestedMinutes: 20,
    minWords: 150,
  },
];

export const DIAGNOSTIC_WRITING_PROMPT_ID = "t2-opinion-tech";
