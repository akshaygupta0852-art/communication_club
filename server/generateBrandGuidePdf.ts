import fs from 'fs';
import path from 'path';
import PDFDocument from 'pdfkit';

const MARGIN = 52;
const PAGE_W = 595.28; // A4 width in pt
const CONTENT_W = PAGE_W - MARGIN * 2;

const COLOR_SWATCHES = [
  { name: 'Archival Paper (Canvas — 60%)', hex: '#F9F8F6', usage: 'Global page background and calm reading surface' },
  { name: 'Surface White (Elevated — 30%)', hex: '#FFFFFF', usage: 'Cards, modals, quiz stage, and tabular containers' },
  { name: 'Warm Alabaster (Muted Surface)', hex: '#F2EFE9', usage: 'Segmented filter tracks, footer wash, secondary buttons' },
  { name: 'Hairline Line (Border)', hex: '#E5E0D8', usage: '1px structural borders, table dividers, and quote rules' },
  { name: 'Antique Ink (Primary Text)', hex: '#1A1816', usage: 'Headings, body copy, and high-contrast UI labels' },
  { name: 'Muted Ink (Secondary Text)', hex: '#5C564E', usage: 'Descriptions, captions, metadata, and inactive nav links' },
  { name: 'Oxford Navy (Primary Accent — 10%)', hex: '#1B3B6F', usage: 'Primary CTAs, active tabs, PDF headers, and links' },
  { name: 'Oxford Navy Hover', hex: '#142D57', usage: 'Pressed and hover state for primary interactive buttons' },
  { name: 'Burnished Bronze (Streak Accent)', hex: '#8C5A2B', usage: 'Daily streaks, #1 rank highlight, and italic pull quotes' },
  { name: 'Forest Ink (Success State)', hex: '#1E5631', usage: 'Completed modules, correct answers, and active status' },
  { name: 'Crimson (Alert / Danger State)', hex: '#991B1B', usage: 'Validation errors, banned status, and low exam timers' },
];

const SYLLABUS_SUMMARY = [
  { week: 'Week 01', title: 'Foundations of Articles (A, An, The & Zero)', level: 'Easy', credits: '25 pts' },
  { week: 'Week 02', title: 'Advanced Articles in Academic Writing', level: 'Medium', credits: '30 pts' },
  { week: 'Week 03', title: 'Tense Classification & Time Frames', level: 'Easy', credits: '30 pts' },
  { week: 'Week 04', title: 'Complex Tenses & Sequence Consistency', level: 'Medium', credits: '35 pts' },
  { week: 'Week 05', title: 'Subject–Verb Agreement Precision', level: 'Medium', credits: '35 pts' },
  { week: 'Week 06', title: 'Active & Passive Voice Fluency', level: 'Hard', credits: '40 pts' },
];

const PDF_LIBRARY_ITEMS = [
  'Articles: Concept Guide & Everyday Uses',
  'Articles Practice Workbook (Easy to Hard)',
  'Tenses: Complete Classification & Structures',
  'Tenses Practice Workbook (Easy to Hard)',
  'Subject–Verb Agreement: Core Rules & Traps',
  'Active & Passive Voice: Mastery Handbook',
];

function drawSectionHeader(doc: PDFKit.PDFDocument, y: number, label: string, title: string): number {
  doc.fillColor('#8C5A2B').fontSize(8).font('Helvetica-Bold')
    .text(label.toUpperCase(), MARGIN, y, { width: CONTENT_W, characterSpacing: 1.2, lineBreak: false });
  doc.fillColor('#1B3B6F').fontSize(16).font('Helvetica-Bold')
    .text(title, MARGIN, y + 13, { width: CONTENT_W, lineBreak: false });
  const ruleY = y + 36;
  doc.moveTo(MARGIN, ruleY).lineTo(PAGE_W - MARGIN, ruleY).strokeColor('#E5E0D8').lineWidth(1).stroke();
  return ruleY + 14;
}

function drawFooter(doc: PDFKit.PDFDocument, pageNumber: number, totalPages: number) {
  const prevBottom = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  const lineY = doc.page.height - 46;
  doc.moveTo(MARGIN, lineY).lineTo(PAGE_W - MARGIN, lineY).strokeColor('#E5E0D8').lineWidth(0.75).stroke();
  doc.fillColor('#5C564E').fontSize(8).font('Helvetica')
    .text('Communication Club — Brand, Design & Project Reference Guide', MARGIN, lineY + 10, {
      width: 360,
      lineBreak: false,
    });
  doc.fillColor('#5C564E').fontSize(8).font('Helvetica')
    .text(`Page ${pageNumber} of ${totalPages}`, PAGE_W - MARGIN - 90, lineY + 10, {
      width: 90,
      align: 'right',
      lineBreak: false,
    });
  doc.page.margins.bottom = prevBottom;
}

export async function generateBrandGuidePdf(outputPath: string): Promise<void> {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(outputPath), { recursive: true });
    const doc = new PDFDocument({
      size: 'A4',
      margins: { top: 36, bottom: 20, left: MARGIN, right: MARGIN },
      autoFirstPage: false,
      info: {
        Title: 'Communication Club — Brand, Design & Project Reference Guide',
        Author: 'Akshay Dadarya',
        Subject: 'Font Families, Color Codes, Quotes, Curriculum & Technical Overview',
        Creator: 'Communication Club · First Year Department',
      },
    });

    const stream = fs.createWriteStream(outputPath);
    doc.pipe(stream);

    const TOTAL_PAGES = 3;

    // =========================================================================
    // PAGE 1: COVER, QUOTE, LEADERSHIP & TYPOGRAPHY SYSTEM
    // =========================================================================
    doc.addPage();
    doc.rect(0, 0, PAGE_W, 138).fill('#1B3B6F');
    doc.fillColor('#DCE5F2').fontSize(8.5).font('Helvetica-Bold')
      .text('COMMUNICATION CLUB  ·  FIRST YEAR DEPARTMENT', MARGIN, 30, {
        width: CONTENT_W,
        characterSpacing: 1.5,
        lineBreak: false,
      });
    doc.fillColor('#FFFFFF').fontSize(25).font('Helvetica-Bold')
      .text('Brand, Design & Project', MARGIN, 50, { width: CONTENT_W, lineBreak: false });
    doc.fillColor('#FFFFFF').fontSize(25).font('Helvetica-Bold')
      .text('Reference Guide', MARGIN, 78, { width: CONTENT_W, lineBreak: false });
    doc.fillColor('#DCE5F2').fontSize(9.8).font('Helvetica')
      .text('Font Families · Color Palette · Official Quotes · Curriculum · Tech Stack', MARGIN, 111, {
        width: CONTENT_W,
        lineBreak: false,
      });

    let y = 156;

    // Core Quote Box
    doc.rect(MARGIN, y, CONTENT_W, 60).fillAndStroke('#F2EFE9', '#E5E0D8');
    doc.fillColor('#1B3B6F').fontSize(13.5).font('Helvetica-Oblique')
      .text('"Success never came in one day, it\'s a long process."', MARGIN + 16, y + 16, {
        width: CONTENT_W - 32,
        align: 'center',
        lineBreak: false,
      });
    doc.fillColor('#5C564E').fontSize(8).font('Helvetica')
      .text('CORE CLUB PHILOSOPHY  ·  COMMUNICATION CLUB', MARGIN + 16, y + 38, {
        width: CONTENT_W - 32,
        align: 'center',
        lineBreak: false,
      });
    y += 74;

    // Section 01: Leadership & Info
    y = drawSectionHeader(doc, y, '01 · Identity & Leadership', 'Club & Project Information');
    const infoRows = [
      ['Club / Application Name', 'Communication Club'],
      ['Lead Developer', 'Akshay Dadarya'],
      ['Club Founder / Initiator', 'Akshay Dadarya'],
      ['Co-Founder', 'Satyam Mishra'],
      ['Academic Supervision', 'First Year Department'],
      ['Target Repository Name', 'communication-club'],
      ['Example Roll No. Format', '0612CS2610007  (Regex: ^[0-9]{4}[A-Z]{2,4}[0-9]{6,8}$)'],
      ['Edition', 'December 2026'],
    ];

    for (let i = 0; i < infoRows.length; i++) {
      if (i % 2 === 0) doc.rect(MARGIN, y - 4, CONTENT_W, 21).fill('#F9F8F6');
      doc.fillColor('#5C564E').fontSize(9.2).font('Helvetica-Bold')
        .text(infoRows[i][0], MARGIN + 8, y, { width: 170, lineBreak: false });
      doc.fillColor('#1A1816').fontSize(9.2).font('Helvetica')
        .text(infoRows[i][1], MARGIN + 182, y, { width: CONTENT_W - 190, lineBreak: false });
      y += 21;
    }

    y += 14;

    // Section 02: Font Families
    y = drawSectionHeader(doc, y, '02 · Typography System', 'Font Families & Usage Rules (2+1 System)');
    const fonts = [
      {
        role: 'Display & Editorial Headings',
        family: 'Fraunces',
        stack: '"Fraunces", Georgia, serif',
        weights: '400 Regular · 500 Medium · 600 SemiBold · 700 Bold · Italic',
        usage: 'Brand wordmark, hero headline, section titles, pull quotes, card titles, quiz prompts.',
      },
      {
        role: 'Body Prose & UI Controls',
        family: 'DM Sans',
        stack: '"DM Sans", system-ui, -apple-system, sans-serif',
        weights: '400 Regular · 500 Medium · 600 SemiBold · 700 Bold',
        usage: 'Navigation links, buttons, form inputs, paragraphs, syllabus notes, explanations.',
      },
      {
        role: 'Data, Identifiers & Timers',
        family: 'IBM Plex Mono',
        stack: '"IBM Plex Mono", ui-monospace, monospace',
        weights: '400 Regular · 500 Medium · 600 SemiBold  (tabular-nums)',
        usage: 'Roll numbers (0612CS2610007), countdown timers, streaks, leaderboard scores, credits.',
      },
    ];

    for (const f of fonts) {
      doc.rect(MARGIN, y, CONTENT_W, 72).fillAndStroke('#FFFFFF', '#E5E0D8');
      doc.fillColor('#8C5A2B').fontSize(7.8).font('Helvetica-Bold')
        .text(f.role.toUpperCase(), MARGIN + 14, y + 10, { width: 250, characterSpacing: 0.7, lineBreak: false });
      doc.fillColor('#1A1816').fontSize(14).font('Helvetica-Bold')
        .text(f.family, MARGIN + 14, y + 23, { width: 150, lineBreak: false });
      doc.fillColor('#1B3B6F').fontSize(8.2).font('Courier')
        .text(`CSS: ${f.stack}`, MARGIN + 170, y + 27, { width: CONTENT_W - 184, lineBreak: false });
      doc.fillColor('#5C564E').fontSize(8.6).font('Helvetica')
        .text(`Weights: ${f.weights}`, MARGIN + 14, y + 43, { width: CONTENT_W - 28, lineBreak: false });
      doc.fillColor('#1A1816').fontSize(8.6).font('Helvetica')
        .text(`Usage: ${f.usage}`, MARGIN + 14, y + 56, { width: CONTENT_W - 28, lineBreak: false });
      y += 84;
    }

    drawFooter(doc, 1, TOTAL_PAGES);

    // =========================================================================
    // PAGE 2: COLOR PALETTE SWATCHES & OFFICIAL QUOTES
    // =========================================================================
    doc.addPage();
    y = 40;
    y = drawSectionHeader(doc, y, '03 · Color System', 'Official Color Palette & Hex Codes (60-30-10)');

    for (const swatch of COLOR_SWATCHES) {
      doc.rect(MARGIN, y, 40, 22).fillAndStroke(swatch.hex, '#CFC8BD');
      doc.fillColor('#1A1816').fontSize(9).font('Helvetica-Bold')
        .text(swatch.name, MARGIN + 52, y + 6, { width: 185, lineBreak: false });
      doc.fillColor('#1B3B6F').fontSize(9).font('Courier-Bold')
        .text(swatch.hex, MARGIN + 242, y + 6, { width: 62, lineBreak: false });
      doc.fillColor('#5C564E').fontSize(8.2).font('Helvetica')
        .text(swatch.usage, MARGIN + 306, y + 2, { width: CONTENT_W - 306 });
      y += 29;
      doc.moveTo(MARGIN, y - 4).lineTo(PAGE_W - MARGIN, y - 4).strokeColor('#F2EFE9').lineWidth(0.75).stroke();
    }

    y += 14;
    y = drawSectionHeader(doc, y, '04 · Editorial Copy & Quotes', 'Official Quotes & Key Messaging');

    const quotes = [
      {
        label: 'Primary Club Quote (Required)',
        text: '"Success never came in one day, it\'s a long process."',
        where: 'Featured on Home Page, Footer, all generated Grammar PDFs, README, and Workflow docs.',
        h: 58,
      },
      {
        label: 'Hero Headline',
        text: '"Build fluent, fearless English one day at a time."',
        where: 'Top hero split section on the landing page.',
        h: 58,
      },
      {
        label: 'Closing Courtyard Headline',
        text: '"Consistency turns hesitant speakers into confident leaders."',
        where: 'Bottom call-to-action banner encouraging student registration.',
        h: 58,
      },
      {
        label: 'SEO Tagline / Meta Description',
        text: '"Master English grammar with daily streaks, downloadable PDF guides, live polls, timed tests, and weekly leaderboards. Initiated by Akshay Dadarya & Satyam Mishra."',
        where: 'HTML meta description, OpenGraph, and Twitter card summary.',
        h: 72,
      },
    ];

    for (const q of quotes) {
      doc.rect(MARGIN, y, CONTENT_W, q.h).fillAndStroke('#F9F8F6', '#E5E0D8');
      doc.fillColor('#8C5A2B').fontSize(7.6).font('Helvetica-Bold')
        .text(q.label.toUpperCase(), MARGIN + 14, y + 9, { width: CONTENT_W - 28, characterSpacing: 0.6, lineBreak: false });
      doc.fillColor('#1A1816').fontSize(10).font('Helvetica-Oblique')
        .text(q.text, MARGIN + 14, y + 22, { width: CONTENT_W - 28, lineGap: 2 });
      doc.fillColor('#5C564E').fontSize(7.9).font('Helvetica')
        .text(`Placement: ${q.where}`, MARGIN + 14, y + q.h - 16, { width: CONTENT_W - 28, lineBreak: false });
      y += q.h + 10;
    }

    drawFooter(doc, 2, TOTAL_PAGES);

    // =========================================================================
    // PAGE 3: CURRICULUM, PDFs, GAMIFICATION, TECH STACK & ENV VARS
    // =========================================================================
    doc.addPage();
    y = 48;
    y = drawSectionHeader(doc, y, '05 · Curriculum & Archive', '6-Week Syllabus & Included Grammar PDFs');

    doc.fillColor('#1A1816').fontSize(9.5).font('Helvetica-Bold')
      .text('Weekly Syllabus Modules', MARGIN, y, { width: CONTENT_W, lineBreak: false });
    y += 16;

    for (let i = 0; i < SYLLABUS_SUMMARY.length; i++) {
      const row = SYLLABUS_SUMMARY[i];
      if (i % 2 === 0) doc.rect(MARGIN, y - 3, CONTENT_W, 20).fill('#F9F8F6');
      doc.fillColor('#1B3B6F').fontSize(8.8).font('Courier-Bold')
        .text(row.week, MARGIN + 8, y + 1, { width: 58, lineBreak: false });
      doc.fillColor('#1A1816').fontSize(9).font('Helvetica')
        .text(row.title, MARGIN + 72, y + 1, { width: 290, lineBreak: false });
      doc.fillColor('#5C564E').fontSize(8.6).font('Helvetica')
        .text(row.level, MARGIN + 368, y + 1, { width: 55, lineBreak: false });
      doc.fillColor('#8C5A2B').fontSize(8.8).font('Courier-Bold')
        .text(row.credits, PAGE_W - MARGIN - 64, y + 1, { width: 56, align: 'right', lineBreak: false });
      y += 20;
    }

    y += 16;
    doc.fillColor('#1A1816').fontSize(9.5).font('Helvetica-Bold')
      .text('Included Study PDFs (Generated via PDFKit)', MARGIN, y, { width: CONTENT_W, lineBreak: false });
    y += 16;

    const half = Math.ceil(PDF_LIBRARY_ITEMS.length / 2);
    for (let i = 0; i < half; i++) {
      const leftItem = PDF_LIBRARY_ITEMS[i];
      const rightItem = PDF_LIBRARY_ITEMS[i + half];
      doc.fillColor('#1A1816').fontSize(8.8).font('Helvetica')
        .text(`•  ${leftItem}`, MARGIN + 6, y, { width: CONTENT_W / 2 - 12, lineBreak: false });
      if (rightItem) {
        doc.fillColor('#1A1816').fontSize(8.8).font('Helvetica')
          .text(`•  ${rightItem}`, MARGIN + CONTENT_W / 2 + 6, y, { width: CONTENT_W / 2 - 12, lineBreak: false });
      }
      y += 16;
    }

    y += 18;
    y = drawSectionHeader(doc, y, '06 · Gamification & Scoring', 'Streaks & Credit Rewards Engine');

    const rewards = [
      ['New Student Welcome + Day 1 Streak', '+20 credits'],
      ['Daily Login / Activity Check-In', '+10 credits / day'],
      ['7-Day Consecutive Streak Milestone', '+50 bonus credits'],
      ['Live Timed Poll Vote', '+15 credits (1 vote per student)'],
      ['Interactive Practice Question Mastered', '+10 (Easy) / +15 (Medium) / +20 (Hard)'],
      ['Syllabus Module Completed', '+25 to +40 credits'],
      ['Weekly Assigned Task Submitted', '+30 to +50 credits'],
      ['Timed Test Assessment', 'Points/q + 50% (>=70%) or 100% bonus'],
    ];

    for (let i = 0; i < rewards.length; i++) {
      if (i % 2 === 0) doc.rect(MARGIN, y - 3, CONTENT_W, 19).fill('#F9F8F6');
      doc.fillColor('#1A1816').fontSize(8.9).font('Helvetica')
        .text(rewards[i][0], MARGIN + 8, y + 1, { width: 250, lineBreak: false });
      doc.fillColor('#1B3B6F').fontSize(8.5).font('Courier-Bold')
        .text(rewards[i][1], MARGIN + 260, y + 1, { width: CONTENT_W - 268, align: 'right', lineBreak: false });
      y += 19;
    }

    y += 20;
    y = drawSectionHeader(doc, y, '07 · Engineering & SEO', 'Tech Stack, Security & Configuration');

    const tech = [
      'Frontend: React 19, TypeScript, Tailwind CSS v4, GSAP (ScrollTrigger + reduced motion), Lucide React',
      'Backend: Express, TypeScript, CORS, Zod validation, Multer (PDF uploads), PDFKit (PDF generation)',
      'Security: bcryptjs (10-round salted hashes), unique roll no. & email, HMAC-SHA256 Bearer tokens, RBAC',
      'Database: MongoDB via Mongoose (MONGODB_URI) with persistent JSON fallback (.data/club-db.json)',
      'Media Storage: Cloudinary raw PDF uploader (CLOUDINARY_*) with local disk fallback (data/pdfs/)',
      'SEO: Title/meta tags, OpenGraph, Twitter Cards, Schema.org JSON-LD, robots.txt, and sitemap.xml',
      'Unit Tests: Node built-in test runner (npx tsx --test src/utils/clubLogic.test.ts) — 6/6 passing',
    ];

    for (const line of tech) {
      doc.fillColor('#1A1816').fontSize(8.8).font('Helvetica')
        .text(`•  ${line}`, MARGIN + 6, y, { width: CONTENT_W - 12, lineGap: 2 });
      y += 18;
    }

    y += 14;
    doc.rect(MARGIN, y, CONTENT_W, 44).fillAndStroke('#F2EFE9', '#E5E0D8');
    doc.fillColor('#1B3B6F').fontSize(8).font('Helvetica-Bold')
      .text('ENVIRONMENT VARIABLES (.env.example — no secrets committed)', MARGIN + 12, y + 9, {
        width: CONTENT_W - 24,
        lineBreak: false,
      });
    doc.fillColor('#1A1816').fontSize(7.1).font('Courier')
      .text('MONGODB_URI · CLOUDINARY_CLOUD_NAME · CLOUDINARY_API_KEY · CLOUDINARY_API_SECRET · ADMIN_PASSWORD', MARGIN + 12, y + 25, {
        width: CONTENT_W - 24,
        lineBreak: false,
      });

    drawFooter(doc, 3, TOTAL_PAGES);

    doc.end();
    stream.on('finish', () => resolve());
    stream.on('error', (err) => reject(err));
  });
}

async function main() {
  const targets = [
    path.resolve(process.cwd(), 'communication-club-brand-guide.pdf'),
    path.resolve(process.cwd(), 'public', 'communication-club-brand-guide.pdf'),
  ];
  for (const t of targets) {
    await generateBrandGuidePdf(t);
    const stat = fs.statSync(t);
    console.log(`Generated ${t} (${stat.size} bytes)`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
