const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { Document, HeadingLevel, Packer, Paragraph, TextRun } = require('docx');

// Optional: put a Unicode font here (for example Noto Naskh Arabic) to get Urdu text in the PDF.
// Without it the PDF uses Helvetica, which only supports Latin letters.
const FONT_PATH = path.join(__dirname, '..', 'assets', 'fonts', 'NotoNaskhArabic-Regular.ttf');

// ---- HTML -> simple blocks ---------------------------------------------------------------

const ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&nbsp;': ' ',
};

const decode = (value) =>
  value
    .replace(/&(amp|lt|gt|quot|nbsp|#39);/g, (match) => ENTITIES[match])
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)));

/**
 * Turns the editor's HTML into a flat list of blocks:
 * { type: 'heading' | 'paragraph' | 'bullet' | 'number' | 'quote' | 'code', level, number, text }
 */
const htmlToBlocks = (html) => {
  const blocks = [];
  const lists = [];
  let text = '';
  let type = 'paragraph';
  let level = 0;
  let number = 0;

  const flush = () => {
    const clean = decode(text).replace(/\s+/g, ' ').trim();
    if (clean) blocks.push({ type, level, number, text: clean });
    text = '';
  };
  const reset = () => {
    type = 'paragraph';
    level = 0;
    number = 0;
  };

  for (const token of String(html || '').split(/(<[^<>]*>)/g)) {
    if (!token) continue;
    const tag = /^<(\/?)([a-z][a-z0-9]*)/i.exec(token);
    if (!tag) {
      if (!token.startsWith('<')) text += token;
      continue;
    }

    const closing = tag[1] === '/';
    const name = tag[2].toLowerCase();

    if (/^h[1-6]$/.test(name)) {
      flush();
      if (closing) reset();
      else {
        type = 'heading';
        level = Number(name[1]);
      }
    } else if (name === 'ul' || name === 'ol') {
      flush();
      reset();
      if (closing) lists.pop();
      else lists.push({ ordered: name === 'ol', count: 0 });
    } else if (name === 'li') {
      flush();
      if (closing) reset();
      else {
        const list = lists[lists.length - 1] || { ordered: false, count: 0 };
        list.count += 1;
        type = list.ordered ? 'number' : 'bullet';
        level = Math.max(1, lists.length);
        number = list.count;
      }
    } else if (name === 'blockquote' || name === 'pre') {
      flush();
      if (closing) reset();
      else type = name === 'pre' ? 'code' : 'quote';
    } else if (name === 'p' || name === 'div' || name === 'br') {
      flush();
    }
  }
  flush();
  return blocks;
};

// ---- small helpers -------------------------------------------------------------------------

const formatDate = (value) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? '' : date.toISOString().slice(0, 10);
};

const noteTitle = (note) => (note.title && note.title.trim()) || 'Untitled';

// Accepts database rows (snake_case) as well as API objects (camelCase).
const noteMeta = (note) => {
  const updated = formatDate(note.updated_at ?? note.updatedAt);
  const parts = [];
  if (updated) parts.push(`Updated ${updated}`);
  if (note.is_pinned ?? note.isPinned) parts.push('Pinned');
  return parts.join(' · ');
};

const countLabel = (notes) => `${notes.length} ${notes.length === 1 ? 'note' : 'notes'}`;

// ---- Word (.docx) --------------------------------------------------------------------------

// The note title is Heading 1, so headings inside a note start at Heading 2.
const HEADING_LEVELS = [
  undefined,
  HeadingLevel.HEADING_2,
  HeadingLevel.HEADING_3,
  HeadingLevel.HEADING_4,
  HeadingLevel.HEADING_5,
  HeadingLevel.HEADING_6,
  HeadingLevel.HEADING_6,
];

const blockToParagraph = (block) => {
  const depth = block.level || 1;
  switch (block.type) {
    case 'heading':
      return new Paragraph({
        heading: HEADING_LEVELS[block.level],
        children: [new TextRun(block.text)],
      });
    case 'bullet':
      return new Paragraph({
        bullet: { level: Math.min(depth - 1, 8) },
        children: [new TextRun(block.text)],
      });
    case 'number':
      return new Paragraph({
        indent: { left: 360 * depth },
        children: [new TextRun(`${block.number}. ${block.text}`)],
      });
    case 'quote':
      return new Paragraph({
        indent: { left: 720 },
        spacing: { after: 120 },
        children: [new TextRun({ text: block.text, italics: true, color: '475569' })],
      });
    case 'code':
      return new Paragraph({
        spacing: { after: 120 },
        children: [new TextRun({ text: block.text, font: 'Courier New' })],
      });
    default:
      return new Paragraph({ spacing: { after: 120 }, children: [new TextRun(block.text)] });
  }
};

/** Returns a Promise of a Buffer with the .docx file. */
const exportDocx = async (notes) => {
  const children = [
    new Paragraph({ heading: HeadingLevel.TITLE, children: [new TextRun('My notes')] }),
    new Paragraph({
      spacing: { after: 240 },
      children: [
        new TextRun({
          text: `${countLabel(notes)} · exported ${formatDate(new Date())}`,
          color: '64748B',
        }),
      ],
    }),
  ];

  if (notes.length === 0) children.push(new Paragraph('You have no notes.'));

  for (const note of notes) {
    children.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_1,
        spacing: { before: 360 },
        children: [new TextRun(noteTitle(note))],
      })
    );
    const meta = noteMeta(note);
    if (meta) {
      children.push(
        new Paragraph({
          spacing: { after: 160 },
          children: [new TextRun({ text: meta, color: '64748B', size: 18 })],
        })
      );
    }
    children.push(...htmlToBlocks(note.content).map(blockToParagraph));
  }

  return Packer.toBuffer(new Document({ sections: [{ children }] }));
};

// ---- PDF -----------------------------------------------------------------------------------

const HEADING_SIZES = [0, 16, 14, 13, 12, 12, 12];

/** Returns a Promise of a Buffer with the PDF file. */
const exportPdf = (notes) =>
  new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 56, info: { Title: 'My notes' } });
    const chunks = [];
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    const hasFont = fs.existsSync(FONT_PATH);
    if (hasFont) doc.registerFont('Body', FONT_PATH);
    const fonts = hasFont
      ? { regular: 'Body', bold: 'Body', italic: 'Body', mono: 'Body' }
      : {
          regular: 'Helvetica',
          bold: 'Helvetica-Bold',
          italic: 'Helvetica-Oblique',
          mono: 'Courier',
        };

    const left = doc.page.margins.left;
    const width = doc.page.width - left - doc.page.margins.right;

    // x is always passed, so an indent never leaks into the next paragraph.
    const write = (text, { font, size, color = '#0f172a', offset = 0, gap = 0.4 }) => {
      doc
        .font(font)
        .fontSize(size)
        .fillColor(color)
        .text(text, left + offset, doc.y, {
          width: width - offset,
        });
      doc.moveDown(gap);
    };

    const writeBlock = (block) => {
      const depth = block.level || 1;
      switch (block.type) {
        case 'heading':
          write(block.text, { font: fonts.bold, size: HEADING_SIZES[block.level] || 12, gap: 0.3 });
          break;
        case 'bullet':
          write(`•  ${block.text}`, {
            font: fonts.regular,
            size: 11,
            offset: 14 * depth,
            gap: 0.2,
          });
          break;
        case 'number':
          write(`${block.number}.  ${block.text}`, {
            font: fonts.regular,
            size: 11,
            offset: 14 * depth,
            gap: 0.2,
          });
          break;
        case 'quote':
          write(block.text, { font: fonts.italic, size: 11, color: '#475569', offset: 20 });
          break;
        case 'code':
          write(block.text, { font: fonts.mono, size: 10, color: '#334155', offset: 10 });
          break;
        default:
          write(block.text, { font: fonts.regular, size: 11 });
      }
    };

    try {
      write('My notes', { font: fonts.bold, size: 24, gap: 0.2 });
      write(`${countLabel(notes)} · exported ${formatDate(new Date())}`, {
        font: fonts.regular,
        size: 10,
        color: '#64748b',
        gap: 1.2,
      });

      if (notes.length === 0) write('You have no notes.', { font: fonts.regular, size: 11 });

      notes.forEach((note, index) => {
        if (index > 0) {
          doc.moveDown(0.5);
          doc
            .moveTo(left, doc.y)
            .lineTo(left + width, doc.y)
            .lineWidth(0.5)
            .strokeColor('#e2e8f0')
            .stroke();
          doc.moveDown(1);
        }
        write(noteTitle(note), { font: fonts.bold, size: 18, gap: 0.2 });
        const meta = noteMeta(note);
        if (meta) write(meta, { font: fonts.regular, size: 9, color: '#64748b', gap: 0.8 });
        htmlToBlocks(note.content).forEach(writeBlock);
      });
    } catch (error) {
      reject(error);
      return;
    }

    doc.end();
  });

module.exports = { exportDocx, exportPdf, htmlToBlocks };
