// Original IELTS-style listening practice. Not official IELTS material.
// Audio is generated in the browser with the free Web Speech API (speechSynthesis),
// so no paid service or API key is needed.

import { normalizeAnswer } from "./reading-bank";

export type ListeningQType = "form-completion" | "multiple-choice";

export interface ListeningQuestion {
  id: string;
  type: ListeningQType;
  prompt: string;
  options?: string[];
  answer: string;
  // Extra accepted spellings for gap-fill answers.
  alternatives?: string[];
  explanation: string;
}

export interface ScriptLine {
  speaker: "A" | "B";
  text: string;
}

export interface ListeningSet {
  id: string;
  title: string;
  section: string;
  context: string;
  difficulty: "Easy" | "Medium" | "Hard";
  speakers: { A: string; B: string };
  script: ScriptLine[];
  instructions: string;
  formTitle: string;
  questions: ListeningQuestion[];
}

export const LQTYPE_LABEL: Record<ListeningQType, string> = {
  "form-completion": "Form completion",
  "multiple-choice": "Multiple choice",
};

export const LISTENING_SETS: ListeningSet[] = [
  {
    id: "riverside-sports-centre",
    title: "Joining the Riverside Sports Centre",
    section: "Part 1",
    context: "A man phones a sports centre to ask about membership.",
    difficulty: "Easy",
    speakers: { A: "Receptionist", B: "Caller" },
    formTitle: "Sports centre membership form",
    instructions:
      "Questions 1–6: write NO MORE THAN TWO WORDS AND/OR A NUMBER. Questions 7–10: choose the correct answer.",
    script: [
      { speaker: "A", text: "Good morning, Riverside Sports Centre, this is Hannah speaking. How can I help?" },
      { speaker: "B", text: "Hi. I'd like to join the centre, and I wondered if I could sign up over the phone." },
      { speaker: "A", text: "Of course. I'll just take a few details. Can I have your surname, please?" },
      { speaker: "B", text: "Yes, it's Garrow. That's G, A, double R, O, W." },
      { speaker: "A", text: "Thank you, Mr Garrow. And your first name?" },
      { speaker: "B", text: "Daniel." },
      { speaker: "A", text: "And what's your address?" },
      { speaker: "B", text: "It's 42 Elmfield Road. That's in Northbridge." },
      { speaker: "A", text: "Forty-two Elmfield Road. Lovely. And a contact number?" },
      { speaker: "B", text: "Sure, it's 0 7 7 0 0, 9 1 5, 3 8 2." },
      { speaker: "A", text: "Now, we have three types of membership. Standard, which is thirty pounds a month, Off-Peak at twenty-two pounds, and Family at fifty-five." },
      { speaker: "B", text: "I work during the day, so I'd mostly come in the evenings. Is Off-Peak available then?" },
      { speaker: "A", text: "I'm afraid not. Off-Peak only covers weekdays before four o'clock." },
      { speaker: "B", text: "Ah, then I'd better go with Standard." },
      { speaker: "A", text: "Standard it is. That gives you the gym, the pool, and all the group classes. The only extra is the sauna, which is four pounds per visit." },
      { speaker: "B", text: "That's fine. When could I start?" },
      { speaker: "A", text: "Everyone begins with an induction session, where a trainer shows you the equipment. The next free slot is on Thursday the fourteenth, at six thirty in the evening." },
      { speaker: "B", text: "Thursday the fourteenth works. Do I need to bring anything?" },
      { speaker: "A", text: "Just a photo for your membership card. And wear trainers, please, not running spikes or outdoor shoes." },
      { speaker: "B", text: "Got it. Oh, and is there parking at the centre?" },
      { speaker: "A", text: "There's a small car park, but it fills up quickly after five. Most members come by bus. The number twelve stops right outside." },
      { speaker: "B", text: "Great, I'll take the bus then. And how do I pay?" },
      { speaker: "A", text: "We take the first month by card today, and after that it's a monthly direct debit from your bank." },
      { speaker: "B", text: "Perfect. Thanks very much, Hannah." },
      { speaker: "A", text: "You're welcome. See you on the fourteenth." },
    ],
    questions: [
      {
        id: "l1",
        type: "form-completion",
        prompt: "Surname: ______",
        answer: "Garrow",
        explanation: "He spells it out: G, A, double R, O, W.",
      },
      {
        id: "l2",
        type: "form-completion",
        prompt: "Address: 42 ______ Road, Northbridge",
        answer: "Elmfield",
        explanation: "\"It's 42 Elmfield Road.\"",
      },
      {
        id: "l3",
        type: "form-completion",
        prompt: "Phone number: ______",
        answer: "07700915382",
        alternatives: ["07700 915 382", "07700 915382"],
        explanation: "He reads the number in groups: 07700, 915, 382.",
      },
      {
        id: "l4",
        type: "form-completion",
        prompt: "Membership type chosen: ______",
        answer: "Standard",
        explanation: "Off-Peak doesn't cover evenings, so he says he'd better go with Standard.",
      },
      {
        id: "l5",
        type: "form-completion",
        prompt: "Monthly cost: £ ______",
        answer: "30",
        alternatives: ["thirty", "£30"],
        explanation: "Standard is thirty pounds a month. £22 is the distractor (Off-Peak).",
      },
      {
        id: "l6",
        type: "form-completion",
        prompt: "Extra charge per visit for the ______",
        answer: "sauna",
        explanation: "\"The only extra is the sauna, which is four pounds per visit.\"",
      },
      {
        id: "l7",
        type: "multiple-choice",
        prompt: "When is the induction session?",
        options: [
          "A. Thursday the 4th at 6:30 pm",
          "B. Thursday the 14th at 6:30 pm",
          "C. Tuesday the 14th at 4:00 pm",
        ],
        answer: "B. Thursday the 14th at 6:30 pm",
        explanation: "\"Thursday the fourteenth, at six thirty in the evening.\" Fourteen and four sound alike, a classic trap.",
      },
      {
        id: "l8",
        type: "multiple-choice",
        prompt: "What must Daniel bring to the induction?",
        options: ["A. A photo", "B. Running shoes", "C. His bank details"],
        answer: "A. A photo",
        explanation: "\"Just a photo for your membership card.\" Running spikes are specifically not allowed.",
      },
      {
        id: "l9",
        type: "multiple-choice",
        prompt: "How does Daniel decide to travel to the centre?",
        options: ["A. By car", "B. By bus", "C. On foot"],
        answer: "B. By bus",
        explanation: "The car park fills up after five, so he says \"I'll take the bus then.\"",
      },
      {
        id: "l10",
        type: "multiple-choice",
        prompt: "How will Daniel pay after the first month?",
        options: ["A. In cash at reception", "B. By card each visit", "C. By monthly direct debit"],
        answer: "C. By monthly direct debit",
        explanation: "The first month is by card; \"after that it's a monthly direct debit.\"",
      },
    ],
  },
];

export function isListeningAnswerCorrect(q: ListeningQuestion, given: string): boolean {
  if (q.type === "form-completion") {
    const g = normalizeAnswer(given).replace(/£/g, "");
    const accepted = [q.answer, ...(q.alternatives ?? [])].map((a) =>
      normalizeAnswer(a).replace(/£/g, "")
    );
    // Phone numbers: ignore spaces.
    return accepted.some((a) => a === g || a.replace(/\s/g, "") === g.replace(/\s/g, ""));
  }
  return given.trim() === q.answer.trim();
}
