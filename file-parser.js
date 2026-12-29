/**
 * VocabAI Studio — Multi-Format File Upload Parser
 * Supports:
 *  - .csv / .tsv (Quizlet, Anki, Excel exports with RFC-4180 quotes & smart column mapping)
 *  - .json (Array of objects, wrapped decks, or key-value maps)
 *  - .txt / .md (Markdown tables, "word - meaning" lists, OR unstructured English articles for AI extraction)
 *  - .docx (Native zero-dependency ZIP + DecompressionStream XML extractor for Microsoft Word files)
 *  - .pdf (PDF.js if online + pure-JS PDF text stream fallback)
 */
(function () {
  'use strict';

  function detectDelimiter(headerLine) {
    const counts = {
      '\t': (headerLine.match(/\t/g) || []).length,
      ',': (headerLine.match(/,/g) || []).length,
      ';': (headerLine.match(/;/g) || []).length
    };
    if (counts['\t'] > 0 && counts['\t'] >= counts[',']) return '\t';
    if (counts[';'] > counts[',']) return ';';
    return ',';
  }

  function parseDelimitedRows(text, delimiter) {
    const rows = [];
    let currentRow = [];
    let currentField = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];

      if (inQuotes) {
        if (ch === '"' && next === '"') {
          currentField += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          currentField += ch;
        }
      } else {
        if (ch === '"') {
          inQuotes = true;
        } else if (ch === delimiter) {
          currentRow.push(currentField.trim());
          currentField = '';
        } else if (ch === '\r' && next === '\n') {
          currentRow.push(currentField.trim());
          if (currentRow.some(cell => cell.length > 0)) rows.push(currentRow);
          currentRow = [];
          currentField = '';
          i++;
        } else if (ch === '\n' || ch === '\r') {
          currentRow.push(currentField.trim());
          if (currentRow.some(cell => cell.length > 0)) rows.push(currentRow);
          currentRow = [];
          currentField = '';
        } else {
          currentField += ch;
        }
      }
    }
    currentRow.push(currentField.trim());
    if (currentRow.some(cell => cell.length > 0)) rows.push(currentRow);
    return rows;
  }

  const HEADER_ALIASES = {
    word: ['word', 'term', 'vocabulary', 'vocab', 'english', 'front', 'tu', 'từ', 'từ vựng', 'thuật ngữ'],
    meaning: ['meaning', 'definition', 'translation', 'vietnamese', 'back', 'nghia', 'nghĩa', 'dịch', 'giải nghĩa'],
    ipa: ['ipa', 'phonetic', 'pronunciation', 'phien am', 'phiên âm'],
    pos: ['pos', 'type', 'part of speech', 'word class', 'tu loai', 'từ loại'],
    level: ['level', 'cefr', 'difficulty', 'cap do', 'cấp độ'],
    example: ['example', 'sentence', 'context', 'sample', 'vi du', 'ví dụ', 'câu ví dụ'],
    mnemonic: ['mnemonic', 'memory', 'note', 'hint', 'tip', 'meo nho', 'mẹo nhớ', 'ghi chú']
  };

  function mapHeaderIndex(headerCells) {
    const mapping = {};
    let matchedCount = 0;

    headerCells.forEach((rawCell, idx) => {
      const norm = rawCell.toLowerCase().replace(/[_-]/g, ' ').trim();
      for (const [field, aliases] of Object.entries(HEADER_ALIASES)) {
        if (mapping[field] === undefined && aliases.includes(norm)) {
          mapping[field] = idx;
          matchedCount++;
          break;
        }
      }
    });

    return matchedCount >= 1 && mapping.word !== undefined ? mapping : null;
  }

  function parseCSVOrTSV(text, fileName) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    if (!cleanText) return { mode: 'structured', items: [], fileName };

    const firstLine = cleanText.split(/\r?\n/)[0] || '';
    const delimiter = detectDelimiter(firstLine);
    const rows = parseDelimitedRows(cleanText, delimiter);
    if (rows.length === 0) return { mode: 'structured', items: [], fileName };

    const headerMap = mapHeaderIndex(rows[0]);
    const dataRows = headerMap ? rows.slice(1) : rows;

    const items = dataRows.map(cols => {
      if (headerMap) {
        return {
          word: cols[headerMap.word] || '',
          meaning: headerMap.meaning !== undefined ? (cols[headerMap.meaning] || '') : '',
          ipa: headerMap.ipa !== undefined ? (cols[headerMap.ipa] || '') : '',
          pos: headerMap.pos !== undefined ? (cols[headerMap.pos] || '') : '',
          level: headerMap.level !== undefined ? (cols[headerMap.level] || '') : '',
          example: headerMap.example !== undefined ? (cols[headerMap.example] || '') : '',
          mnemonic: headerMap.mnemonic !== undefined ? (cols[headerMap.mnemonic] || '') : ''
        };
      }
      // Headerless CSV/TSV (e.g. Quizlet / Anki export: word, meaning, [example])
      return {
        word: cols[0] || '',
        meaning: cols[1] || '',
        example: cols[2] || '',
        ipa: '',
        pos: '',
        level: '',
        mnemonic: ''
      };
    }).filter(it => it.word && it.word.length <= 60);

    return { mode: 'structured', items, fileName };
  }

  function parseJSONContent(text, fileName) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    const parsed = JSON.parse(cleanText);

    let rawList = [];
    if (Array.isArray(parsed)) {
      rawList = parsed;
    } else if (parsed && typeof parsed === 'object') {
      if (Array.isArray(parsed.words)) rawList = parsed.words;
      else if (Array.isArray(parsed.items)) rawList = parsed.items;
      else if (Array.isArray(parsed.cards)) rawList = parsed.cards;
      else {
        // Key-value dictionary object: { "resilient": "kiên cường" }
        rawList = Object.entries(parsed).map(([k, v]) =>
          typeof v === 'string' ? { word: k, meaning: v } : { word: k, ...v }
        );
      }
    }

    const items = rawList.map(entry => {
      if (typeof entry === 'string') return { word: entry.trim(), meaning: '' };
      return {
        word: String(entry.word || entry.term || entry.front || '').trim(),
        meaning: String(entry.meaning || entry.definition || entry.translation || entry.back || '').trim(),
        ipa: String(entry.ipa || entry.phonetic || '').trim(),
        pos: String(entry.pos || entry.type || '').trim(),
        level: String(entry.level || entry.cefr || '').trim(),
        example: String(entry.example || entry.sentence || '').trim(),
        mnemonic: String(entry.mnemonic || entry.note || '').trim()
      };
    }).filter(it => it.word);

    return { mode: 'structured', items, fileName };
  }

  function parseSmartTextOrMarkdown(text, fileName) {
    const cleanText = text.replace(/^\uFEFF/, '').trim();
    if (!cleanText) return { mode: 'structured', items: [], fileName };

    const lines = cleanText.split(/\r?\n/).map(l => l.trim()).filter(Boolean);

    // 1. Check Markdown Table: | word | meaning | ...
    const tableLines = lines.filter(l => l.startsWith('|') && l.endsWith('|'));
    if (tableLines.length >= 2) {
      const nonDivider = tableLines.filter(l => !/^\|[\s\-:|]+\|$/.test(l));
      const rows = nonDivider.map(l => l.slice(1, -1).split('|').map(c => c.trim()));
      if (rows.length >= 2) {
        const headerMap = mapHeaderIndex(rows[0]);
        const body = headerMap ? rows.slice(1) : rows;
        const items = body.map(cols => ({
          word: headerMap ? (cols[headerMap.word] || '') : (cols[0] || ''),
          meaning: headerMap && headerMap.meaning !== undefined ? (cols[headerMap.meaning] || '') : (cols[1] || ''),
          ipa: headerMap && headerMap.ipa !== undefined ? (cols[headerMap.ipa] || '') : '',
          pos: headerMap && headerMap.pos !== undefined ? (cols[headerMap.pos] || '') : '',
          example: headerMap && headerMap.example !== undefined ? (cols[headerMap.example] || '') : (cols[2] || '')
        })).filter(it => it.word);
        if (items.length > 0) return { mode: 'structured', items, fileName };
      }
    }

    // 2. Check structured "word - meaning" or "1. word (pos): meaning" lines
    const pairRegex = /^(?:\d+[.)]\s*|[-*•]\s*)?([A-Za-z][A-Za-z\s'-]{0,32}?)(?:\s*(\/[^/]+\/))?(?:\s*\(([a-z.]+)\))?\s*(?:[-–—:=]|\t)\s*(.+)$/;
    const structuredMatches = [];
    for (const line of lines) {
      if (line.length > 180) continue;
      const m = line.match(pairRegex);
      if (m && m[1].trim().split(/\s+/).length <= 4) {
        structuredMatches.push({
          word: m[1].trim(),
          ipa: (m[2] || '').trim(),
          pos: (m[3] || '').trim(),
          meaning: m[4].trim(),
          level: '',
          example: '',
          mnemonic: ''
        });
      }
    }

    if (structuredMatches.length >= 2 && structuredMatches.length >= lines.length * 0.45) {
      return { mode: 'structured', items: structuredMatches, fileName };
    }

    // 3. Check simple one-word-per-line list (e.g., list of English words without definitions)
    const singleWordLines = lines.filter(l => /^[A-Za-z][A-Za-z-]{1,28}$/.test(l));
    if (lines.length >= 2 && singleWordLines.length >= lines.length * 0.75) {
      return {
        mode: 'structured',
        items: singleWordLines.map(w => ({ word: w, meaning: '', ipa: '', pos: '', level: '', example: '', mnemonic: '' })),
        fileName
      };
    }

    // 4. Otherwise: Unstructured English passage / article / document -> AI Extraction Mode!
    return {
      mode: 'raw_text',
      rawText: cleanText,
      items: [],
      fileName
    };
  }

  /**
   * Native zero-dependency .docx reader using browser DecompressionStream('deflate-raw')
   */
  async function extractTextFromDocx(arrayBuffer) {
    const bytes = new Uint8Array(arrayBuffer);
    const view = new DataView(arrayBuffer);
    let offset = 0;

    while (offset + 30 < bytes.length) {
      const sig = view.getUint32(offset, true);
      if (sig !== 0x04034b50) {
        offset++;
        continue;
      }
      const compressionMethod = view.getUint16(offset + 8, true);
      const compressedSize = view.getUint32(offset + 18, true);
      const fileNameLength = view.getUint16(offset + 26, true);
      const extraFieldLength = view.getUint16(offset + 28, true);

      const nameBytes = bytes.subarray(offset + 30, offset + 30 + fileNameLength);
      const entryName = new TextDecoder('utf-8').decode(nameBytes);
      const dataStart = offset + 30 + fileNameLength + extraFieldLength;
      const dataEnd = dataStart + compressedSize;

      if (entryName === 'word/document.xml' && dataEnd <= bytes.length) {
        const entryData = bytes.subarray(dataStart, dataEnd);
        let xmlText = '';
        if (compressionMethod === 0) {
          xmlText = new TextDecoder('utf-8').decode(entryData);
        } else if (compressionMethod === 8 && typeof DecompressionStream !== 'undefined') {
          const ds = new DecompressionStream('deflate-raw');
          const writer = ds.writable.getWriter();
          writer.write(entryData);
          writer.close();
          const decompressedBuf = await new Response(ds.readable).arrayBuffer();
          xmlText = new TextDecoder('utf-8').decode(decompressedBuf);
        } else {
          throw new Error('Trình duyệt không hỗ trợ giải nén định dạng DOCX này.');
        }

        const parser = new DOMParser();
        const xmlDoc = parser.parseFromString(xmlText, 'application/xml');
        const paragraphs = Array.from(xmlDoc.getElementsByTagName('w:p'));
        if (paragraphs.length > 0) {
          return paragraphs.map(p =>
            Array.from(p.getElementsByTagName('w:t')).map(t => t.textContent || '').join('')
          ).filter(Boolean).join('\n');
        }
        return xmlText.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
      }

      offset = compressedSize > 0 ? dataEnd : offset + 30 + fileNameLength + extraFieldLength;
    }
    throw new Error('Không tìm thấy nội dung văn bản trong tệp DOCX.');
  }

  /**
   * Pure-JS fallback + optional PDF.js reader for .pdf uploads
   */
  async function extractTextFromPdf(arrayBuffer) {
    if (window.pdfjsLib) {
      const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      const pages = [];
      const maxPages = Math.min(pdf.numPages, 15);
      for (let p = 1; p <= maxPages; p++) {
        const page = await pdf.getPage(p);
        const content = await page.getTextContent();
        pages.push(content.items.map(it => it.str).join(' '));
      }
      return pages.join('\n\n').trim();
    }

    // Fallback: scan readable ASCII/Latin text operators inside uncompressed PDF streams
    const rawLatin = new TextDecoder('latin1').decode(new Uint8Array(arrayBuffer));
    const chunks = [];
    const tjMatches = rawLatin.match(/\(([^()\\]{3,200})\)\s*Tj/g) || [];
    for (const m of tjMatches) {
      const inner = m.replace(/^\(/, '').replace(/\)\s*Tj$/, '');
      if (/[A-Za-z]{3,}/.test(inner)) chunks.push(inner);
    }
    if (chunks.length >= 3) {
      return chunks.join(' ');
    }
    throw new Error('Không thể đọc trực tiếp tệp PDF đã nén hoặc dạng ảnh quét khi ngoại tuyến. Bạn hãy tải lên tệp .txt, .csv, .json, .md hoặc .docx nhé!');
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Không thể đọc tệp văn bản.'));
      reader.readAsText(file, 'utf-8');
    });
  }

  function readFileAsArrayBuffer(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(new Error('Không thể đọc dữ liệu nhị phân của tệp.'));
      reader.readAsArrayBuffer(file);
    });
  }

  async function parseUploadedFile(file) {
    if (!file) throw new Error('Chưa chọn tệp nào.');
    const fileName = file.name || 'uploaded-file';
    const ext = (fileName.split('.').pop() || '').toLowerCase();

    if (ext === 'csv' || ext === 'tsv') {
      const text = await readFileAsText(file);
      return parseCSVOrTSV(text, fileName);
    }

    if (ext === 'json') {
      const text = await readFileAsText(file);
      return parseJSONContent(text, fileName);
    }

    if (ext === 'docx') {
      const buf = await readFileAsArrayBuffer(file);
      const docText = await extractTextFromDocx(buf);
      return parseSmartTextOrMarkdown(docText, fileName);
    }

    if (ext === 'pdf') {
      const buf = await readFileAsArrayBuffer(file);
      const pdfText = await extractTextFromPdf(buf);
      return parseSmartTextOrMarkdown(pdfText, fileName);
    }

    // Default for .txt, .md, and other text formats
    const text = await readFileAsText(file);
    return parseSmartTextOrMarkdown(text, fileName);
  }

  window.VocabFileParser = {
    parseUploadedFile,
    parseCSVOrTSV,
    parseJSONContent,
    parseSmartTextOrMarkdown
  };
})();
