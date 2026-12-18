import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

export const PDF_STORAGE_DIR = path.resolve(process.cwd(), 'data', 'pdfs');

interface PdfSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
  exercises?: { label: string; items: string[] }[];
  answerKey?: string[];
}

interface PdfBlueprint {
  fileName: string;
  title: string;
  subtitle: string;
  category: string;
  level: string;
  sections: PdfSection[];
}

const PDF_BLUEPRINTS: PdfBlueprint[] = [
  {
    fileName: 'articles-concept-guide.pdf',
    title: 'Articles: Concept Guide & Everyday Uses',
    subtitle: 'Definite, Indefinite, and Zero Articles Explained Simply',
    category: 'Articles',
    level: 'Easy to Intermediate',
    sections: [
      {
        heading: '1. What Are Articles?',
        paragraphs: [
          'Articles are short determiners placed before nouns to clarify whether the speaker is referring to something specific or something general. English uses three written articles: "a", "an", and "the", along with the Zero Article (no article before a noun).',
          'Mastering articles immediately sharpens spoken introductions, placement interviews, group discussions, and academic lab reports.',
        ],
        bullets: [
          'Indefinite Articles ("a", "an"): Introduce a singular countable noun for the first time or refer to any member of a group.',
          'Definite Article ("the"): Point to a specific, known, unique, or previously mentioned noun.',
          'Zero Article (no article): Used with plural countable nouns in general statements, uncountable nouns, abstract concepts, and most proper nouns.',
        ],
      },
      {
        heading: '2. Sound Rule: Choosing Between "a" and "an"',
        paragraphs: [
          'Always choose "a" or "an" by the OPENING SOUND of the next word, never merely by its spelling letter.',
        ],
        bullets: [
          'Use "an" before vowel sounds: an apple, an hour (silent h), an honest student, an MBA graduate, an engineering lab.',
          'Use "a" before consonant sounds: a university ("yu" sound), a European campus, a one-day seminar ("w" sound), a useful guide.',
          'Practice saying the phrase aloud: if your mouth opens into a vowel sound (a, e, i, o, u sound), select "an".',
        ],
      },
      {
        heading: '3. Core Uses of "The" and Zero Article',
        bullets: [
          'Repeated mention: "I bought a notebook. The notebook contains grammar drills."',
          'Unique entities: the sun, the Earth, the Internet, the principal of our college.',
          'Superlatives & ordinals: the clearest argument, the first speaker, the best improvement.',
          'Musical instruments: She plays the violin / He practices the tabla.',
          'Zero Article with abstract nouns: Honesty builds trust. Confidence grows through practice.',
          'Zero Article with meals, languages & subjects: We study English. Breakfast is served at 8 AM.',
          'Zero Article with primary institutional purpose: "Go to college" (to study) vs. "Visit the college" (as a guest).',
        ],
      },
      {
        heading: '4. Quick Self-Check',
        exercises: [
          {
            label: 'Select a, an, the, or X (no article):',
            items: [
              '1. He is ___ honest coordinator in our department.',
              '2. We attend ___ Communication Club every Friday.',
              '3. ___ consistency beats intensity over one semester.',
              '4. She received ___ scholarship to attend ___ university workshop.',
              '5. Please pass ___ workbook lying beside the lectern.',
            ],
          },
        ],
        answerKey: ['1. an', '2. the', '3. X (no article)', '4. a / a', '5. the'],
      },
    ],
  },
  {
    fileName: 'articles-practice-workbook.pdf',
    title: 'Articles Practice Workbook (Easy to Hard)',
    subtitle: 'Progressive Grammar Drills with Answer Key',
    category: 'Articles',
    level: 'Easy -> Medium -> Hard',
    sections: [
      {
        heading: 'Level 1: Easy — Sound & Basics',
        exercises: [
          {
            label: 'Fill in the blanks with "a" or "an":',
            items: [
              '1. ___ umbrella is essential during monsoon lectures.',
              '2. Akshay prepared ___ one-page agenda for the club meetup.',
              '3. It takes ___ hour to review ten grammar questions carefully.',
              '4. She delivered ___ excellent opening speech.',
              '5. Every student needs ___ useful dictionary.',
              '6. That was ___ unexpected applause from the audience.',
            ],
          },
        ],
      },
      {
        heading: 'Level 2: Medium — Definite vs. Zero Article',
        exercises: [
          {
            label: 'Fill in with "a", "an", "the", or "X" (no article):',
            items: [
              '7. ___ English language connects engineers across the world.',
              '8. Have you read ___ PDF notes uploaded yesterday?',
              '9. ___ honesty is often harder than ___ cleverness.',
              '10. Satyam plays ___ guitar during cultural evenings.',
              '11. We had ___ dinner early before heading to the library.',
              '12. Mount Everest stands in ___ Himalayas.',
            ],
          },
        ],
      },
      {
        heading: 'Level 3: Hard — Academic & Exception Traps',
        exercises: [
          {
            label: 'Complete each sentence accurately:',
            items: [
              '13. ___ more patiently you listen, ___ stronger your rebuttal becomes.',
              '14. He went to ___ hospital to visit his classmate recovering from fever.',
              '15. She is ___ first-year student with ___ eye for crisp detail.',
              '16. ___ rich have a responsibility to mentor ___ underprivileged.',
              '17. We respect ___ courage shown by ___ nervous first-time speaker.',
              '18. ___ United States and ___ Netherlands both host debate fellowships.',
            ],
          },
        ],
        answerKey: [
          'Easy: 1. an | 2. a | 3. an | 4. an | 5. a | 6. an',
          'Medium: 7. X (or "The" with language) | 8. the | 9. X / X | 10. the | 11. X | 12. the',
          'Hard: 13. The / the | 14. the | 15. a / an | 16. The / the | 17. the / a | 18. The / the',
        ],
      },
    ],
  },
  {
    fileName: 'tenses-classification-guide.pdf',
    title: 'Tenses: Complete Classification & Structures',
    subtitle: 'All 12 English Tenses Mapped by Time & Aspect',
    category: 'Tenses',
    level: 'All Levels',
    sections: [
      {
        heading: '1. The 3 x 4 Tense Matrix',
        paragraphs: [
          'Every English tense combines one Time axis (Present, Past, Future) with one Aspect (Simple, Continuous, Perfect, Perfect Continuous). Recognizing both halves lets you communicate exact timing during interviews and presentations.',
        ],
        bullets: [
          'Simple Present (V1 / V1+s): Habits, universal truths, schedules. "The club meets weekly."',
          'Present Continuous (is/am/are + V-ing): Happening right now. "Students are debating now."',
          'Present Perfect (has/have + V3): Past action with present result. "I have completed Unit 1."',
          'Present Perfect Continuous (has/have been + V-ing): Started earlier and still continuing. "She has been practicing for two hours."',
        ],
      },
      {
        heading: '2. Past Tense Family',
        bullets: [
          'Simple Past (V2): Completed at a stated past time. "We launched the portal yesterday."',
          'Past Continuous (was/were + V-ing): Ongoing past background action. "He was reading when the bell rang."',
          'Past Perfect (had + V3): Earlier of two past events. "The quiz had ended before I logged in."',
          'Past Perfect Continuous (had been + V-ing): Ongoing duration up to a past moment. "They had been rehearsing since noon."',
        ],
      },
      {
        heading: '3. Future Tense Family & Key Distinctions',
        bullets: [
          'Simple Future (will + V1): Spontaneous decisions, promises, forecasts. "I will revise active voice tonight."',
          'Future Continuous (will be + V-ing): Action in progress at a future time. "Tomorrow at 5 PM, we will be hosting a poll."',
          'Future Perfect (will have + V3): Completed before a future deadline. "By June, we will have finished all modules."',
          'Future Perfect Continuous (will have been + V-ing): Ongoing duration until a future milestone.',
          'Golden Rule: Never pair "yesterday/ago/last week" with Present Perfect. Say "I submitted it yesterday," not "I have submitted it yesterday."',
        ],
      },
    ],
  },
  {
    fileName: 'tenses-practice-workbook.pdf',
    title: 'Tenses Practice Workbook (Easy to Hard)',
    subtitle: 'Applied Sentence Drills & Tense-Consistency Editing',
    category: 'Tenses',
    level: 'Easy -> Medium -> Hard',
    sections: [
      {
        heading: 'Level 1: Easy — Simple & Continuous',
        exercises: [
          {
            label: 'Choose the correct form of the verb in brackets:',
            items: [
              '1. Every morning, Rohan ___ (practice) pronunciation for fifteen minutes.',
              '2. Listen! The mentor ___ (explain) the rules for the timed test.',
              '3. Yesterday, our batch ___ (complete) the Articles quiz.',
              '4. While I ___ (walk) to the seminar hall, I met my lab partner.',
              '5. Tomorrow, the department ___ (announce) the weekly leaderboard winners.',
            ],
          },
        ],
      },
      {
        heading: 'Level 2: Medium — Perfect & Duration',
        exercises: [
          {
            label: 'Fill in with Present Perfect, Past Perfect, or Perfect Continuous:',
            items: [
              '6. By the time the judge arrived, the speakers ___ (prepare) their notes.',
              '7. Priya ___ (study) English grammar since August.',
              '8. I ___ (never / attend) a parliamentary debate before today.',
              '9. We ___ (wait) for twenty minutes when the projector finally turned on.',
              '10. She ___ (already / download) both Tenses workbooks.',
            ],
          },
        ],
      },
      {
        heading: 'Level 3: Hard — Conditionals & Future Perfect',
        exercises: [
          {
            label: 'Correct the tense inside each sentence:',
            items: [
              '11. If I knew about the workshop earlier, I would have joined.',
              '12. By next semester, our club will finish twelve weekly challenges.',
              '13. She has submitted the assignment two days ago.',
              '14. No sooner did he finish speaking when everyone applauded.',
              '15. Unless you will practice daily, fluency improves slowly.',
            ],
          },
        ],
        answerKey: [
          'Easy: 1. practices | 2. is explaining | 3. completed | 4. was walking | 5. will announce',
          'Medium: 6. had prepared | 7. has been studying | 8. have never attended | 9. had been waiting | 10. has already downloaded',
          'Hard: 11. had known | 12. will have finished | 13. submitted | 14. than (with no sooner) | 15. practice',
        ],
      },
    ],
  },
  {
    fileName: 'subject-verb-agreement-rules.pdf',
    title: 'Subject–Verb Agreement: Core Rules & Traps',
    subtitle: '12 High-Yield Grammar Rules for Interviews & Exams',
    category: 'Subject-Verb Agreement',
    level: 'Medium to Hard',
    sections: [
      {
        heading: '1. Essential Agreement Rules',
        bullets: [
          'Rule 1: A singular subject takes a singular verb; a plural subject takes a plural verb.',
          'Rule 2: Ignore prepositional phrases between subject and verb ("The stack of papers IS heavy").',
          'Rule 3: Indefinite pronouns (each, everyone, everybody, neither, anyone, nobody) take singular verbs.',
          'Rule 4: With "either…or" and "neither…nor", match the verb to the CLOSER subject.',
          'Rule 5: "Along with", "as well as", "together with", and "in addition to" do NOT create a plural subject.',
          'Rule 6: "A number of" = plural verb ("A number of students ARE here"). "The number of" = singular verb ("The number of students IS 40").',
        ],
      },
      {
        heading: '2. Tricky Cases & Collective Nouns',
        bullets: [
          'Rule 7: Collective nouns (team, jury, committee) are singular when acting as one unit, plural when members act individually.',
          'Rule 8: Amounts of time, distance, or money taken as a single block are singular ("Ten minutes IS enough").',
          'Rule 9: Subjects ending in -s like Physics, Mathematics, Economics, and News are singular.',
          'Rule 10: Nouns like scissors, trousers, and spectacles take plural verbs unless preceded by "a pair of".',
        ],
      },
      {
        heading: '3. Practice Exercises & Answer Key',
        exercises: [
          {
            label: 'Select the correct verb:',
            items: [
              '1. Neither the founder nor the volunteers (was / were) discouraged.',
              '2. Everyone on the podium (speak / speaks) clearly.',
              '3. The quality of these PDF notes (is / are) commendable.',
              '4. Ten kilometers (is / are) a comfortable morning cycle ride.',
              '5. The captain, along with his teammates, (has / have) arrived.',
              '6. The number of active learners (has / have) doubled this week.',
            ],
          },
        ],
        answerKey: ['1. were', '2. speaks', '3. is', '4. is', '5. has', '6. has'],
      },
    ],
  },
  {
    fileName: 'active-passive-voice-handbook.pdf',
    title: 'Active & Passive Voice: Mastery Handbook',
    subtitle: 'Conversion Formulas, Modals, Imperatives & Clarity Guidelines',
    category: 'Active & Passive Voice',
    level: 'Medium to Hard',
    sections: [
      {
        heading: '1. Core Transformation Formula',
        paragraphs: [
          'Active Voice puts the doer first ("Akshay designed the curriculum"). Passive Voice puts the receiver of the action first ("The curriculum was designed by Akshay").',
          'Every passive sentence contains a form of "be" matched to the original tense + Past Participle (V3).',
        ],
        bullets: [
          'Simple Present: S + V1 -> O + is/am/are + V3',
          'Present Continuous: S + is/are + V-ing -> O + is/am/are + being + V3',
          'Present Perfect: S + has/have + V3 -> O + has/have + been + V3',
          'Simple Past: S + V2 -> O + was/were + V3',
          'Past Continuous: S + was/were + V-ing -> O + was/were + being + V3',
          'Past Perfect: S + had + V3 -> O + had + been + V3',
          'Modals (can, must, should): modal + V1 -> modal + be + V3',
        ],
      },
      {
        heading: '2. Interrogative & Imperative Conversions',
        bullets: [
          'Commands: "Open the workbook." -> "Let the workbook be opened."',
          'Negative commands: "Do not skip daily drills." -> "Let daily drills not be skipped."',
          'Questions with Who: "Who wrote this speech?" -> "By whom was this speech written?"',
          'When to prefer Active: Resumes, presentations, direct emails, storytelling.',
          'When to prefer Passive: Scientific procedures, unknown doer, objective lab results.',
        ],
      },
      {
        heading: '3. Conversion Drills & Key',
        exercises: [
          {
            label: 'Rewrite each active sentence in passive voice:',
            items: [
              '1. The department organized a debate series.',
              '2. Students must obey the countdown timer.',
              '3. Someone has misplaced the attendance sheet.',
              '4. Who prepared the weekly leaderboard?',
              '5. Submit the essay before Friday.',
            ],
          },
        ],
        answerKey: [
          '1. A debate series was organized by the department.',
          '2. The countdown timer must be obeyed by students.',
          '3. The attendance sheet has been misplaced.',
          '4. By whom was the weekly leaderboard prepared?',
          '5. Let the essay be submitted before Friday.',
        ],
      },
    ],
  },
];

function renderBlueprintToFile(bp: PdfBlueprint, targetPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: 'A4',
      margin: 56,
      info: {
        Title: bp.title,
        Author: 'Akshay Dadarya — Communication Club',
        Subject: `${bp.category} | ${bp.level}`,
        Creator: 'Communication Club · First Year Department',
      },
    });

    const stream = fs.createWriteStream(targetPath);
    doc.pipe(stream);

    // Header band
    doc.rect(0, 0, doc.page.width, 108).fill('#1B3B6F');
    doc.fillColor('#DCE5F2').fontSize(9).font('Helvetica-Bold')
      .text('COMMUNICATION CLUB  ·  FIRST YEAR DEPARTMENT', 56, 30, { characterSpacing: 1.4 });
    doc.fillColor('#FFFFFF').fontSize(20).font('Helvetica-Bold')
      .text(bp.title, 56, 48, { width: 480 });
    doc.fillColor('#DCE5F2').fontSize(10).font('Helvetica')
      .text(`${bp.subtitle}  ·  ${bp.level}`, 56, 78);

    doc.y = 132;

    // Inspirational quote strip
    doc.fillColor('#8C5A2B').fontSize(10).font('Helvetica-Oblique')
      .text('"Success never came in one day, it\'s a long process."', 56, doc.y);
    doc.moveDown(0.3);
    doc.moveTo(56, doc.y).lineTo(doc.page.width - 56, doc.y).strokeColor('#E5E0D8').lineWidth(1).stroke();
    doc.moveDown(1.1);

    for (const section of bp.sections) {
      if (doc.y > 670) {
        doc.addPage();
        doc.y = 56;
      }

      doc.fillColor('#1B3B6F').fontSize(13).font('Helvetica-Bold').text(section.heading);
      doc.moveDown(0.45);

      if (section.paragraphs) {
        for (const p of section.paragraphs) {
          doc.fillColor('#1A1816').fontSize(10.5).font('Helvetica').text(p, {
            lineGap: 3.5,
            width: doc.page.width - 112,
          });
          doc.moveDown(0.5);
        }
      }

      if (section.bullets) {
        for (const b of section.bullets) {
          if (doc.y > 720) doc.addPage();
          doc.fillColor('#1A1816').fontSize(10.2).font('Helvetica').text(`•  ${b}`, {
            indent: 10,
            lineGap: 3,
            width: doc.page.width - 122,
          });
          doc.moveDown(0.32);
        }
        doc.moveDown(0.5);
      }

      if (section.exercises) {
        for (const ex of section.exercises) {
          if (doc.y > 690) doc.addPage();
          doc.fillColor('#1A1816').fontSize(10.5).font('Helvetica-Bold').text(ex.label);
          doc.moveDown(0.35);
          for (const item of ex.items) {
            if (doc.y > 730) doc.addPage();
            doc.fillColor('#2C2824').fontSize(10.2).font('Helvetica').text(item, {
              indent: 10,
              lineGap: 3.5,
              width: doc.page.width - 122,
            });
            doc.moveDown(0.28);
          }
          doc.moveDown(0.55);
        }
      }

      if (section.answerKey) {
        if (doc.y > 670) doc.addPage();
        doc.moveDown(0.4);
        doc.rect(56, doc.y, doc.page.width - 112, 18 + section.answerKey.length * 16)
          .fill('#F2EFE9');
        const boxTop = doc.y + 8;
        doc.fillColor('#1B3B6F').fontSize(9.5).font('Helvetica-Bold').text('ANSWER KEY', 68, boxTop);
        let curY = boxTop + 15;
        for (const ans of section.answerKey) {
          doc.fillColor('#1A1816').fontSize(9.2).font('Helvetica').text(ans, 68, curY, {
            width: doc.page.width - 136,
          });
          curY += 15;
        }
        doc.y = curY + 14;
      }

      doc.moveDown(0.6);
    }

    // Footer credit on final page
    const footerY = doc.page.height - 56;
    doc.moveTo(56, footerY - 12).lineTo(doc.page.width - 56, footerY - 12).strokeColor('#E5E0D8').lineWidth(0.75).stroke();
    doc.fillColor('#5C564E').fontSize(8.5).font('Helvetica')
      .text(
        'Communication Club · Initiated & Developed by Akshay Dadarya · Co-founded by Satyam Mishra · Supervised by First Year Department',
        56,
        footerY,
        { align: 'center', width: doc.page.width - 112 },
      );

    doc.end();
    stream.on('finish', () => resolve());
    stream.on('error', (err) => reject(err));
  });
}

export async function ensureSeedPdfsGenerated(): Promise<void> {
  fs.mkdirSync(PDF_STORAGE_DIR, { recursive: true });
  for (const bp of PDF_BLUEPRINTS) {
    const resolved = path.resolve(PDF_STORAGE_DIR, bp.fileName);
    if (!resolved.startsWith(PDF_STORAGE_DIR + path.sep)) {
      throw new Error(`Invalid PDF output path: ${bp.fileName}`);
    }
    if (!fs.existsSync(resolved)) {
      await renderBlueprintToFile(bp, resolved);
    }
  }
}

export function resolveSafePdfPath(fileName: string): string | null {
  const safeBase = path.basename(fileName);
  const resolved = path.resolve(PDF_STORAGE_DIR, safeBase);
  if (!resolved.startsWith(PDF_STORAGE_DIR + path.sep)) {
    return null;
  }
  return resolved;
}
