export interface StoredStudent {
  id: string;
  rollNo: string;
  name: string;
  email: string;
  passwordHash: string;
  branch: string;
  streak: number;
  longestStreak: number;
  lastActiveDate: string | null;
  credits: number;
  weeklyCredits: number;
  completedModuleIds: string[];
  completedPracticeIds: string[];
  completedTaskIds: string[];
  completedTestIds: string[];
  votedPollIds: string[];
  isBanned: boolean;
  createdAt: string;
}

export interface StoredModule {
  id: string;
  week: number;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  summary: string;
  topics: string[];
  outcomes: string[];
  credits: number;
  pdfIds: string[];
  order: number;
}

export interface StoredPdf {
  id: string;
  title: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'All Levels';
  pages: number;
  description: string;
  fileName: string;
  storageType: 'local' | 'cloudinary';
  cloudinaryUrl?: string;
  downloadCount: number;
  credits: number;
  createdAt: string;
}

export interface StoredPoll {
  id: string;
  question: string;
  category: string;
  options: Array<{ id: string; text: string; votes: number }>;
  durationSeconds: number;
  createdAt: string;
  expiresAt: string;
  isClosed: boolean;
  credits: number;
  voterChoices: Record<string, string>;
}

export interface StoredTask {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  dueDate: string;
  credits: number;
  createdAt: string;
}

export interface StoredTaskSubmission {
  id: string;
  taskId: string;
  studentId: string;
  rollNo: string;
  studentName: string;
  note: string;
  submittedAt: string;
}

export interface StoredQuestion {
  id: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  credits: number;
}

export interface StoredTest {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  durationMinutes: number;
  creditsPerCorrect: number;
  bonusCredits: number;
  isActive: boolean;
  createdAt: string;
  questions: Array<{
    id: string;
    prompt: string;
    options: string[];
    correctIndex: number;
  }>;
}

export interface StoredTestSubmission {
  id: string;
  testId: string;
  testTitle: string;
  studentId: string;
  rollNo: string;
  studentName: string;
  score: number;
  total: number;
  accuracy: number;
  creditsEarned: number;
  submittedAt: string;
}

export const SEED_PDFS: StoredPdf[] = [
  {
    id: 'pdf-articles-guide',
    title: 'Articles: Concept Guide & Everyday Uses',
    category: 'Articles',
    difficulty: 'Easy',
    pages: 3,
    description:
      'What are articles? Clear rules for indefinite (a, an), definite (the), and zero article with sound-based exceptions and campus speaking examples.',
    fileName: 'articles-concept-guide.pdf',
    storageType: 'local',
    downloadCount: 42,
    credits: 10,
    createdAt: '2026-12-01T09:00:00.000Z',
  },
  {
    id: 'pdf-articles-practice',
    title: 'Articles Practice Workbook (Easy to Hard)',
    category: 'Articles',
    difficulty: 'All Levels',
    pages: 3,
    description:
      'Progressive fill-in-the-blank drills and error-spotting sets moving from basic noun usage to subtle academic exceptions, complete with an answer key.',
    fileName: 'articles-practice-workbook.pdf',
    storageType: 'local',
    downloadCount: 38,
    credits: 10,
    createdAt: '2026-12-02T09:00:00.000Z',
  },
  {
    id: 'pdf-tenses-classification',
    title: 'Tenses: Complete Classification & Structures',
    category: 'Tenses',
    difficulty: 'Medium',
    pages: 3,
    description:
      'A structured matrix of all 12 English tenses across Past, Present, and Future with formulas, signal words, timelines, and common mistakes.',
    fileName: 'tenses-classification-guide.pdf',
    storageType: 'local',
    downloadCount: 51,
    credits: 10,
    createdAt: '2026-12-03T09:00:00.000Z',
  },
  {
    id: 'pdf-tenses-practice',
    title: 'Tenses Practice Workbook (Easy to Hard)',
    category: 'Tenses',
    difficulty: 'All Levels',
    pages: 3,
    description:
      'Tiered exercises covering Simple, Continuous, Perfect, and Perfect Continuous tenses including tense-consistency editing and full explanations.',
    fileName: 'tenses-practice-workbook.pdf',
    storageType: 'local',
    downloadCount: 35,
    credits: 10,
    createdAt: '2026-12-04T09:00:00.000Z',
  },
  {
    id: 'pdf-sva-rules',
    title: 'Subject–Verb Agreement: Core Rules & Traps',
    category: 'Subject-Verb Agreement',
    difficulty: 'Medium',
    pages: 3,
    description:
      '12 high-yield agreement rules for collective nouns, indefinite pronouns, compound subjects, intervening phrases, and competitive placement sentences.',
    fileName: 'subject-verb-agreement-rules.pdf',
    storageType: 'local',
    downloadCount: 29,
    credits: 10,
    createdAt: '2026-12-05T09:00:00.000Z',
  },
  {
    id: 'pdf-active-passive',
    title: 'Active & Passive Voice: Mastery Handbook',
    category: 'Active & Passive Voice',
    difficulty: 'Hard',
    pages: 3,
    description:
      'Tense-by-tense voice conversion tables, modal/imperative transformations, and when to choose active clarity vs. passive formality in technical reports.',
    fileName: 'active-passive-voice-handbook.pdf',
    storageType: 'local',
    downloadCount: 27,
    credits: 10,
    createdAt: '2026-12-06T09:00:00.000Z',
  },
];

export const SEED_MODULES: StoredModule[] = [
  {
    id: 'mod-1',
    week: 1,
    title: 'Foundations of Articles (A, An, The & Zero)',
    category: 'Articles',
    difficulty: 'Easy',
    summary:
      'Understand determiners and master vowel-sound vs. letter traps before tackling specific and abstract noun references.',
    topics: [
      'What are articles? Definite vs. Indefinite',
      'Vowel sound rule (an hour, a university, an MBA)',
      'Specific vs. generic references with "the"',
      'Zero article with uncountable and abstract nouns',
    ],
    outcomes: [
      'Correctly select a, an, the, or zero article in everyday introductions',
      'Eliminate common Indian-English article omissions in spoken answers',
    ],
    credits: 25,
    pdfIds: ['pdf-articles-guide', 'pdf-articles-practice'],
    order: 1,
  },
  {
    id: 'mod-2',
    week: 2,
    title: 'Advanced Articles in Academic Writing',
    category: 'Articles',
    difficulty: 'Medium',
    summary:
      'Apply articles accurately across geographical names, institutions, superlatives, and formal presentation abstracts.',
    topics: [
      'Articles with rivers, mountain ranges, and countries',
      'Institutions: "go to college" vs. "visit the college"',
      'Repeated mention & unique referents',
      'Editing paragraph-level article errors',
    ],
    outcomes: [
      'Write error-free seminar summaries using proper definiteness',
      'Score 80%+ on the Articles Easy-to-Hard practice drills',
    ],
    credits: 30,
    pdfIds: ['pdf-articles-practice'],
    order: 2,
  },
  {
    id: 'mod-3',
    week: 3,
    title: 'Tense Classification & Time Frames',
    category: 'Tenses',
    difficulty: 'Easy',
    summary:
      'Build a mental timeline of all 12 English tenses so you never mix Simple Past with Present Perfect during interviews.',
    topics: [
      'Overview of Past, Present, and Future axes',
      'Simple vs. Continuous aspect distinctions',
      'Present Perfect vs. Simple Past decision rule',
      'Signal words and frequency adverbs',
    ],
    outcomes: [
      'Diagram any sentence into its exact tense and aspect',
      'Narrate project experiences accurately using consistent past tenses',
    ],
    credits: 30,
    pdfIds: ['pdf-tenses-classification'],
    order: 3,
  },
  {
    id: 'mod-4',
    week: 4,
    title: 'Complex Tenses & Sequence Consistency',
    category: 'Tenses',
    difficulty: 'Medium',
    summary:
      'Combine Past Perfect, Future Perfect, and conditional clauses cleanly for persuasive storytelling and technical reports.',
    topics: [
      'Past Perfect for two-event sequencing',
      'Since vs. For with Perfect Continuous tenses',
      'Conditional sentences (Zero, First, Second, Third)',
      'Eliminating tense shifts inside essays',
    ],
    outcomes: [
      'Maintain coherent time references across multi-paragraph explanations',
      'Complete the Tenses Workbook Hard section without key hints',
    ],
    credits: 35,
    pdfIds: ['pdf-tenses-practice'],
    order: 4,
  },
  {
    id: 'mod-5',
    week: 5,
    title: 'Subject–Verb Agreement Precision',
    category: 'Subject-Verb Agreement',
    difficulty: 'Medium',
    summary:
      'Stop getting fooled by prepositional phrases, collective nouns, and paired conjunctions in spoken and written grammar.',
    topics: [
      'Singular vs. plural indefinite pronouns (everyone, few, none)',
      'Either…or / Neither…nor proximity rule',
      'Collective nouns (team, committee, jury)',
      'Intervening modifiers (along with, as well as, together with)',
    ],
    outcomes: [
      'Spot and repair hidden agreement mismatches rapidly',
      'Communicate crisp, grammatically balanced arguments in group discussions',
    ],
    credits: 35,
    pdfIds: ['pdf-sva-rules'],
    order: 5,
  },
  {
    id: 'mod-6',
    week: 6,
    title: 'Active & Passive Voice Fluency',
    category: 'Active & Passive Voice',
    difficulty: 'Hard',
    summary:
      'Transform sentences across all eligible tenses, modals, and imperatives while learning when direct active prose beats formal passive.',
    topics: [
      'Object-to-subject inversion and "by" agent rules',
      'Passive transformations with modals and perfect tenses',
      'Imperative and interrogative voice conversions',
      'Stylistic clarity for lab reports vs. resumes',
    ],
    outcomes: [
      'Convert complex active clauses into natural passive form accurately',
      'Strengthen resume bullet points using energetic active verbs',
    ],
    credits: 40,
    pdfIds: ['pdf-active-passive'],
    order: 6,
  },
];

export const SEED_QUESTIONS: StoredQuestion[] = [
  // Articles (Easy, Medium, Hard)
  {
    id: 'q-art-1',
    category: 'Articles',
    difficulty: 'Easy',
    prompt: 'She plans to complete ___ university degree in computer science.',
    options: ['a', 'an', 'the', 'no article'],
    correctIndex: 0,
    explanation: '"University" starts with the consonant sound /juː/, so it takes "a", not "an".',
    credits: 10,
  },
  {
    id: 'q-art-2',
    category: 'Articles',
    difficulty: 'Easy',
    prompt: 'We waited for ___ hour outside the seminar hall.',
    options: ['a', 'an', 'the', 'no article'],
    correctIndex: 1,
    explanation: 'The "h" in "hour" is silent, giving a vowel sound /aʊ/, so "an" is required.',
    credits: 10,
  },
  {
    id: 'q-art-3',
    category: 'Articles',
    difficulty: 'Medium',
    prompt: '___ honesty is the foundation of persuasive leadership.',
    options: ['A', 'An', 'The', 'No article'],
    correctIndex: 3,
    explanation: 'Abstract nouns used in a general sense ("honesty") take the zero article.',
    credits: 15,
  },
  {
    id: 'q-art-4',
    category: 'Articles',
    difficulty: 'Medium',
    prompt: 'My sister plays ___ violin in the college orchestra.',
    options: ['a', 'an', 'the', 'no article'],
    correctIndex: 2,
    explanation: 'When referring to playing a musical instrument in general, use the definite article "the".',
    credits: 15,
  },
  {
    id: 'q-art-5',
    category: 'Articles',
    difficulty: 'Hard',
    prompt: '___ more carefully you listen, ___ clearer your rebuttal becomes.',
    options: ['The / the', 'A / a', 'No article / the', 'The / a'],
    correctIndex: 0,
    explanation: 'Double comparatives ("The more…, the clearer…") require "the" before both comparative clauses.',
    credits: 20,
  },
  {
    id: 'q-art-6',
    category: 'Articles',
    difficulty: 'Hard',
    prompt: 'He went to ___ hospital to meet his injured classmate after lab.',
    options: ['a', 'an', 'the', 'no article'],
    correctIndex: 2,
    explanation: 'When visiting a hospital for a reason other than being treated as a patient, use "the".',
    credits: 20,
  },

  // Tenses (Easy, Medium, Hard)
  {
    id: 'q-ten-1',
    category: 'Tenses',
    difficulty: 'Easy',
    prompt: 'Every Friday, our club ___ a short extempore speaking session.',
    options: ['conducts', 'is conducting', 'conducted', 'will have conducted'],
    correctIndex: 0,
    explanation: 'Regular habits and scheduled routines take the Simple Present tense ("conducts").',
    credits: 10,
  },
  {
    id: 'q-ten-2',
    category: 'Tenses',
    difficulty: 'Easy',
    prompt: 'Look! The debate finalists ___ the podium right now.',
    options: ['approach', 'are approaching', 'approached', 'have approached'],
    correctIndex: 1,
    explanation: 'Actions happening at the exact moment of speaking take Present Continuous ("are approaching").',
    credits: 10,
  },
  {
    id: 'q-ten-3',
    category: 'Tenses',
    difficulty: 'Medium',
    prompt: 'By the time the mentor arrived, the students ___ the first draft.',
    options: ['finish', 'finished', 'had finished', 'have finished'],
    correctIndex: 2,
    explanation: 'When one past action finishes before another past action, use Past Perfect ("had finished").',
    credits: 15,
  },
  {
    id: 'q-ten-4',
    category: 'Tenses',
    difficulty: 'Medium',
    prompt: 'Ananya ___ English essays for two hours straight since 4 PM.',
    options: ['writes', 'wrote', 'has been writing', 'will write'],
    correctIndex: 2,
    explanation: 'An activity that started in the past and continues into the present with "for/since" uses Present Perfect Continuous.',
    credits: 15,
  },
  {
    id: 'q-ten-5',
    category: 'Tenses',
    difficulty: 'Hard',
    prompt: 'If I ___ about the workshop earlier, I would have registered immediately.',
    options: ['know', 'knew', 'had known', 'would know'],
    correctIndex: 2,
    explanation: 'Third conditional structures (past unreal) pair "If + Past Perfect" with "would have + V3".',
    credits: 20,
  },
  {
    id: 'q-ten-6',
    category: 'Tenses',
    difficulty: 'Hard',
    prompt: 'By next December, she ___ twelve grammar workbooks from the archive.',
    options: ['completes', 'completed', 'will complete', 'will have completed'],
    correctIndex: 3,
    explanation: '"By + future time point" signals a completed action before that moment: Future Perfect ("will have completed").',
    credits: 20,
  },

  // Subject-Verb Agreement (Easy, Medium, Hard)
  {
    id: 'q-sva-1',
    category: 'Subject-Verb Agreement',
    difficulty: 'Easy',
    prompt: 'Everyone in the first-year seminar ___ eager to speak today.',
    options: ['is', 'are', 'were', 'have'],
    correctIndex: 0,
    explanation: 'Indefinite pronouns like "everyone", "each", and "somebody" are always grammatically singular.',
    credits: 10,
  },
  {
    id: 'q-sva-2',
    category: 'Subject-Verb Agreement',
    difficulty: 'Easy',
    prompt: 'The notes on the oak table ___ to the editorial coordinator.',
    options: ['belongs', 'belong', 'is belonging', 'was belonging'],
    correctIndex: 1,
    explanation: 'Ignore the singular intervening phrase "on the oak table"; the plural subject "notes" takes "belong".',
    credits: 10,
  },
  {
    id: 'q-sva-3',
    category: 'Subject-Verb Agreement',
    difficulty: 'Medium',
    prompt: 'Neither the captain nor the speakers ___ ready for the rebuttal round.',
    options: ['is', 'are', 'was', 'has been'],
    correctIndex: 1,
    explanation: 'With "neither…nor", the verb agrees with the nearer subject ("speakers" → plural "are").',
    credits: 15,
  },
  {
    id: 'q-sva-4',
    category: 'Subject-Verb Agreement',
    difficulty: 'Medium',
    prompt: 'The founder, along with two faculty advisors, ___ reviewing the syllabus.',
    options: ['is', 'are', 'were', 'have been'],
    correctIndex: 0,
    explanation: 'Phrases like "along with" or "as well as" do not make the subject compound; "founder" stays singular.',
    credits: 15,
  },
  {
    id: 'q-sva-5',
    category: 'Subject-Verb Agreement',
    difficulty: 'Hard',
    prompt: 'A number of students ___ submitted their essays, while the number of absentees ___ small.',
    options: ['has / is', 'have / is', 'have / are', 'has / are'],
    correctIndex: 1,
    explanation: '"A number of" takes a plural verb ("have"); "the number of" refers to a single statistic and takes a singular verb ("is").',
    credits: 20,
  },
  {
    id: 'q-sva-6',
    category: 'Subject-Verb Agreement',
    difficulty: 'Hard',
    prompt: 'Ten minutes ___ usually enough for a crisp opening pitch.',
    options: ['is', 'are', 'were', 'have been'],
    correctIndex: 0,
    explanation: 'Units of time, distance, or money considered as a single block take a singular verb.',
    credits: 20,
  },

  // Active & Passive Voice (Easy, Medium, Hard)
  {
    id: 'q-apv-1',
    category: 'Active & Passive Voice',
    difficulty: 'Easy',
    prompt: 'Choose the passive form: "Rohan wrote the weekly newsletter."',
    options: [
      'The weekly newsletter was written by Rohan.',
      'The weekly newsletter is written by Rohan.',
      'The weekly newsletter wrote Rohan.',
      'The weekly newsletter has been written by Rohan.',
    ],
    correctIndex: 0,
    explanation: 'Simple Past active ("wrote") converts to "was/were + past participle" ("was written").',
    credits: 10,
  },
  {
    id: 'q-apv-2',
    category: 'Active & Passive Voice',
    difficulty: 'Easy',
    prompt: 'Choose the active form: "The grammar PDF is downloaded by every batch."',
    options: [
      'Every batch downloaded the grammar PDF.',
      'Every batch downloads the grammar PDF.',
      'Every batch is downloading the grammar PDF.',
      'Every batch has downloaded the grammar PDF.',
    ],
    correctIndex: 1,
    explanation: 'Simple Present passive ("is downloaded") restores to Simple Present active ("downloads").',
    credits: 10,
  },
  {
    id: 'q-apv-3',
    category: 'Active & Passive Voice',
    difficulty: 'Medium',
    prompt: 'Choose the passive form: "The department is organizing a debate series."',
    options: [
      'A debate series was organized by the department.',
      'A debate series is organized by the department.',
      'A debate series is being organized by the department.',
      'A debate series has been organized by the department.',
    ],
    correctIndex: 2,
    explanation: 'Present Continuous passive requires "is/are + being + past participle" ("is being organized").',
    credits: 15,
  },
  {
    id: 'q-apv-4',
    category: 'Active & Passive Voice',
    difficulty: 'Medium',
    prompt: 'Choose the passive form: "Students must follow the time limit strictly."',
    options: [
      'The time limit must be followed strictly by students.',
      'The time limit must followed strictly by students.',
      'The time limit is followed strictly by students.',
      'The time limit has to be follow strictly by students.',
    ],
    correctIndex: 0,
    explanation: 'Modal verbs in passive voice follow "modal + be + V3" ("must be followed").',
    credits: 15,
  },
  {
    id: 'q-apv-5',
    category: 'Active & Passive Voice',
    difficulty: 'Hard',
    prompt: 'Choose the passive form: "Who drafted the club constitution?"',
    options: [
      'By whom was the club constitution drafted?',
      'By who is the club constitution drafted?',
      'Whom was drafted the club constitution by?',
      'Who was drafted by the club constitution?',
    ],
    correctIndex: 0,
    explanation: 'Interrogative "Who" becomes "By whom" in formal passive, keeping Simple Past inversion ("was ... drafted").',
    credits: 20,
  },
  {
    id: 'q-apv-6',
    category: 'Active & Passive Voice',
    difficulty: 'Hard',
    prompt: 'Choose the passive form: "Submit the worksheet before Friday."',
    options: [
      'Let the worksheet be submitted before Friday.',
      'The worksheet is submitted before Friday.',
      'You are submitting the worksheet before Friday.',
      'Let the worksheet submitted before Friday.',
    ],
    correctIndex: 0,
    explanation: 'Imperative commands convert cleanly using "Let + object + be + past participle".',
    credits: 20,
  },
];

export function createSeedPolls(): StoredPoll[] {
  const now = Date.now();
  return [
    {
      id: 'poll-1',
      question: 'Which speaking format should we prioritize for next Friday’s workshop?',
      category: 'Club Session',
      options: [
        { id: 'opt-1', text: 'Two-minute extempore speeches', votes: 14 },
        { id: 'opt-2', text: 'Mock technical group discussion', votes: 21 },
        { id: 'opt-3', text: 'Oxford-style parliamentary debate', votes: 11 },
        { id: 'opt-4', text: 'Peer resume & self-introduction clinic', votes: 9 },
      ],
      durationSeconds: 7200,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 7200 * 1000).toISOString(),
      isClosed: false,
      credits: 15,
      voterChoices: {},
    },
    {
      id: 'poll-2',
      question: 'Select the sentence with the correct Subject–Verb Agreement:',
      category: 'Grammar Check',
      options: [
        { id: 'opt-a', text: 'Neither the mentor nor the students was late.', votes: 5 },
        { id: 'opt-b', text: 'Neither the mentor nor the students were late.', votes: 26 },
        { id: 'opt-c', text: 'Each of the essays have strong transitions.', votes: 3 },
      ],
      durationSeconds: 5400,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(now + 5400 * 1000).toISOString(),
      isClosed: false,
      credits: 15,
      voterChoices: {},
    },
  ];
}

export const SEED_TASKS: StoredTask[] = [
  {
    id: 'task-1',
    title: '60-Second Self Introduction Script',
    description:
      'Draft a crisp 120-word introduction highlighting your branch, curiosity, and one club goal. Circle every article (a, an, the) you use before submitting your summary.',
    category: 'Writing',
    difficulty: 'Easy',
    dueDate: '2026-12-24',
    credits: 30,
    createdAt: '2026-12-12T08:00:00.000Z',
  },
  {
    id: 'task-2',
    title: 'Tense Conversion Log (10 Sentences)',
    description:
      'Download the Tenses Classification PDF and convert 5 daily routine sentences into Past Perfect and Future Perfect forms. Share your favorite sentence below.',
    category: 'Grammar',
    difficulty: 'Medium',
    dueDate: '2026-12-28',
    credits: 40,
    createdAt: '2026-12-14T08:00:00.000Z',
  },
  {
    id: 'task-3',
    title: 'Active Voice Resume Rewrite',
    description:
      'Take three passive sentences from a sample lab report or project description and rewrite them using sharp, action-first active verbs.',
    category: 'Professional English',
    difficulty: 'Hard',
    dueDate: '2027-01-03',
    credits: 50,
    createdAt: '2026-12-16T08:00:00.000Z',
  },
];

export const SEED_TESTS: StoredTest[] = [
  {
    id: 'test-1',
    title: 'Articles & Tenses Quick Checkpoint',
    description:
      'A 5-minute timed grammar evaluation covering vowel-sound articles, zero articles, Present Perfect, and Past Perfect sequencing.',
    category: 'Articles & Tenses',
    difficulty: 'Easy',
    durationMinutes: 5,
    creditsPerCorrect: 12,
    bonusCredits: 25,
    isActive: true,
    createdAt: '2026-12-10T10:00:00.000Z',
    questions: [
      {
        id: 't1-q1',
        prompt: 'She was elected as ___ honorary secretary of the club.',
        options: ['a', 'an', 'the', 'no article'],
        correctIndex: 1,
      },
      {
        id: 't1-q2',
        prompt: '___ knowledge gained through steady practice lasts longer.',
        options: ['A', 'An', 'The', 'No article'],
        correctIndex: 2,
      },
      {
        id: 't1-q3',
        prompt: 'The train ___ before we reached the platform.',
        options: ['leaves', 'left', 'had left', 'has left'],
        correctIndex: 2,
      },
      {
        id: 't1-q4',
        prompt: 'They ___ in this department since August.',
        options: ['study', 'studied', 'have been studying', 'will study'],
        correctIndex: 2,
      },
      {
        id: 't1-q5',
        prompt: 'He is ___ European exchange student visiting our campus.',
        options: ['a', 'an', 'the', 'no article'],
        correctIndex: 0,
      },
    ],
  },
  {
    id: 'test-2',
    title: 'Agreement & Voice Mastery Test',
    description:
      'Challenge yourself with 10 minutes of intermediate-to-advanced Subject–Verb Agreement and Active/Passive Voice transformations.',
    category: 'Agreement & Voice',
    difficulty: 'Hard',
    durationMinutes: 10,
    creditsPerCorrect: 15,
    bonusCredits: 35,
    isActive: true,
    createdAt: '2026-12-14T10:00:00.000Z',
    questions: [
      {
        id: 't2-q1',
        prompt: 'Each of the committee members ___ asked to prepare a motion.',
        options: ['were', 'was', 'have been', 'are'],
        correctIndex: 1,
      },
      {
        id: 't2-q2',
        prompt: 'The jury ___ divided in their individual opinions.',
        options: ['is', 'was', 'were', 'has been'],
        correctIndex: 2,
      },
      {
        id: 't2-q3',
        prompt: 'Passive of "The coordinator has uploaded the notes."',
        options: [
          'The notes are uploaded by the coordinator.',
          'The notes have been uploaded by the coordinator.',
          'The notes were uploaded by the coordinator.',
          'The notes had been uploaded by the coordinator.',
        ],
        correctIndex: 1,
      },
      {
        id: 't2-q4',
        prompt: 'Passive of "Do not disturb the speakers during rebuttals."',
        options: [
          'Let the speakers not be disturbed during rebuttals.',
          'The speakers are not disturbed during rebuttals.',
          'Let not disturb the speakers during rebuttals.',
          'Speakers should not disturbed during rebuttals.',
        ],
        correctIndex: 0,
      },
      {
        id: 't2-q5',
        prompt: 'Physics, along with discrete mathematics, ___ my favorite subject.',
        options: ['are', 'were', 'is', 'have been'],
        correctIndex: 2,
      },
    ],
  },
];
