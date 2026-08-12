const {
  AlignmentType,
  BorderStyle,
  Document,
  ImageRun,
  Packer,
  Paragraph,
  TextRun,
  convertMillimetersToTwip,
} = require('docx');

// Section headings and small labels, in the CV's language (not the UI's).
const LABELS = {
  summary: { ar: 'الملخص المهني', en: 'Professional Summary' },
  experience: { ar: 'الخبرة العملية', en: 'Work Experience' },
  education: { ar: 'التعليم', en: 'Education' },
  skills: { ar: 'المهارات', en: 'Skills' },
  languages: { ar: 'اللغات', en: 'Languages' },
  certifications: { ar: 'الشهادات والدورات', en: 'Certifications' },
  projects: { ar: 'المشاريع', en: 'Projects' },
  present: { ar: 'حتى الآن', en: 'Present' },
};

const DEFAULT_ORDER = [
  'summary',
  'experience',
  'education',
  'skills',
  'languages',
  'certifications',
  'projects',
];

const GRAY = '5A6472';
const DARK = '1F2937';

function formatMonth(value, rtl) {
  const match = /^(\d{4})-(\d{2})$/.exec(value || '');
  if (!match) return value || '';
  const date = new Date(Number(match[1]), Number(match[2]) - 1, 1);
  const locale = rtl ? 'ar-EG-u-nu-latn' : 'en-US';
  return date.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
}

function formatPeriod(start, end, current, rtl) {
  const from = formatMonth(start, rtl);
  const to = current ? LABELS.present[rtl ? 'ar' : 'en'] : formatMonth(end, rtl);
  if (!from && !to) return '';
  if (from && to) return `${from} – ${to}`;
  return from || to;
}

function splitLines(text) {
  return (text || '')
    .split('\n')
    .map((line) => line.trim().replace(/^[-•*]\s*/, ''))
    .filter(Boolean);
}

/** Builds a clean, ATS-friendly Word document from the CV data. */
async function buildDocx(data, settings) {
  const rtl = settings.direction === 'rtl';
  const lang = rtl ? 'ar' : 'en';
  const accent = (settings.accentColor || '#2563eb').replace('#', '').toUpperCase();
  const align = rtl ? AlignmentType.RIGHT : AlignmentType.LEFT;

  const par = (children, opts = {}) =>
    new Paragraph({ children, bidirectional: rtl, alignment: align, ...opts });

  const heading = (text) =>
    new Paragraph({
      children: [new TextRun({ text, bold: true, size: 26, color: accent })],
      bidirectional: rtl,
      alignment: align,
      spacing: { before: 260, after: 120 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 8, color: accent, space: 2 },
      },
    });

  const itemTitle = (title, period) => {
    const children = [new TextRun({ text: title, bold: true, size: 22, color: DARK })];
    if (period) {
      children.push(new TextRun({ text: `   ${period}`, size: 18, color: GRAY }));
    }
    return par(children, { spacing: { before: 120, after: 30 } });
  };

  const subLine = (text) =>
    par([new TextRun({ text, size: 20, color: GRAY, bold: true })], {
      spacing: { after: 40 },
    });

  const bodyPar = (text, opts = {}) =>
    par([new TextRun({ text, size: 20, color: DARK })], {
      spacing: { after: 60 },
      ...opts,
    });

  const bullets = (text) =>
    splitLines(text).map((line) =>
      new Paragraph({
        children: [new TextRun({ text: line, size: 20, color: DARK })],
        bidirectional: rtl,
        alignment: align,
        bullet: { level: 0 },
        spacing: { after: 40 },
      })
    );

  const children = [];
  const p = data.personal || {};

  // --- Photo ---
  if (settings.showPhoto && p.photo && p.photo.startsWith('data:image/')) {
    try {
      const isPng = p.photo.startsWith('data:image/png');
      const base64 = p.photo.slice(p.photo.indexOf(',') + 1);
      children.push(
        new Paragraph({
          children: [
            new ImageRun({
              type: isPng ? 'png' : 'jpg',
              data: Buffer.from(base64, 'base64'),
              transformation: { width: 96, height: 96 },
            }),
          ],
          alignment: AlignmentType.CENTER,
          spacing: { after: 100 },
        })
      );
    } catch {
      /* invalid image — skip it */
    }
  }

  // --- Header: name, job title, contact line ---
  children.push(
    new Paragraph({
      children: [new TextRun({ text: p.fullName || 'CV', bold: true, size: 48, color: DARK })],
      alignment: AlignmentType.CENTER,
      bidirectional: rtl,
      spacing: { after: 40 },
    })
  );
  if (p.jobTitle) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: p.jobTitle, bold: true, size: 26, color: accent })],
        alignment: AlignmentType.CENTER,
        bidirectional: rtl,
        spacing: { after: 60 },
      })
    );
  }
  const contact = [p.email, p.phone, p.location, p.website, p.linkedin, p.github]
    .map((v) => (v || '').trim())
    .filter(Boolean)
    .join('  |  ');
  if (contact) {
    children.push(
      new Paragraph({
        children: [new TextRun({ text: contact, size: 18, color: GRAY })],
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
      })
    );
  }

  // --- Sections in the user's order ---
  const order = Array.isArray(settings.sectionOrder) && settings.sectionOrder.length
    ? settings.sectionOrder
    : DEFAULT_ORDER;

  for (const key of order) {
    switch (key) {
      case 'summary':
        if (p.summary) {
          children.push(heading(LABELS.summary[lang]));
          children.push(bodyPar(p.summary));
        }
        break;

      case 'experience':
        if (data.experience?.length) {
          children.push(heading(LABELS.experience[lang]));
          for (const e of data.experience) {
            children.push(itemTitle(e.jobTitle || '', formatPeriod(e.start, e.end, e.current, rtl)));
            const sub = [e.company, e.location].filter(Boolean).join(' — ');
            if (sub) children.push(subLine(sub));
            children.push(...bullets(e.description));
          }
        }
        break;

      case 'education':
        if (data.education?.length) {
          children.push(heading(LABELS.education[lang]));
          for (const ed of data.education) {
            children.push(itemTitle(ed.degree || '', formatPeriod(ed.start, ed.end, false, rtl)));
            const sub = [ed.school, ed.location].filter(Boolean).join(' — ');
            if (sub) children.push(subLine(sub));
            if (ed.description) children.push(bodyPar(ed.description));
          }
        }
        break;

      case 'skills':
        if (data.skills?.length) {
          children.push(heading(LABELS.skills[lang]));
          const line = data.skills.map((s) => s.name).filter(Boolean).join('  •  ');
          if (line) children.push(bodyPar(line));
        }
        break;

      case 'languages':
        if (data.languages?.length) {
          children.push(heading(LABELS.languages[lang]));
          const line = data.languages
            .map((l) => (l.level ? `${l.name}: ${l.level}` : l.name))
            .filter(Boolean)
            .join('  |  ');
          if (line) children.push(bodyPar(line));
        }
        break;

      case 'certifications':
        if (data.certifications?.length) {
          children.push(heading(LABELS.certifications[lang]));
          for (const c of data.certifications) {
            children.push(itemTitle(c.name || '', formatMonth(c.date, rtl)));
            if (c.issuer) children.push(subLine(c.issuer));
          }
        }
        break;

      case 'projects':
        if (data.projects?.length) {
          children.push(heading(LABELS.projects[lang]));
          for (const pr of data.projects) {
            children.push(itemTitle(pr.name || '', pr.link || ''));
            if (pr.description) children.push(bodyPar(pr.description));
          }
        }
        break;
    }
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 20 },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: convertMillimetersToTwip(15),
              bottom: convertMillimetersToTwip(15),
              left: convertMillimetersToTwip(16),
              right: convertMillimetersToTwip(16),
            },
          },
        },
        children,
      },
    ],
  });

  return Packer.toBuffer(doc);
}

module.exports = { buildDocx };
