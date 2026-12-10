// Minimaler DOCX-Export ohne externe Bibliotheken:
// wandelt ein HTML-Element (Antragsdokument) in WordprocessingML um und packt es als ZIP (.docx).

// ---------- ZIP (unkomprimiert, "stored") ----------
const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }

export function zip(files) { // files: [{ name, data: string }]
  const enc = new TextEncoder();
  const parts = []; const central = []; let offset = 0;
  for (const f of files) {
    const name = enc.encode(f.name); const data = enc.encode(f.data); const crc = crc32(data);
    const local = new DataView(new ArrayBuffer(30));
    local.setUint32(0, 0x04034b50, true); local.setUint16(4, 20, true); local.setUint16(6, 0x0800, true);
    local.setUint16(8, 0, true); local.setUint16(10, 0, true); local.setUint16(12, 0x21, true);
    local.setUint32(14, crc, true); local.setUint32(18, data.length, true); local.setUint32(22, data.length, true);
    local.setUint16(26, name.length, true); local.setUint16(28, 0, true);
    parts.push(new Uint8Array(local.buffer), name, data);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true);
    c.setUint16(10, 0, true); c.setUint16(12, 0, true); c.setUint16(14, 0x21, true);
    c.setUint32(16, crc, true); c.setUint32(20, data.length, true); c.setUint32(24, data.length, true);
    c.setUint16(28, name.length, true); c.setUint32(42, offset, true);
    central.push(new Uint8Array(c.buffer), name);
    offset += 30 + name.length + data.length;
  }
  const cdSize = central.reduce((s, p) => s + p.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, new Uint8Array(end.buffer)], { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
}

// ---------- HTML → WordprocessingML ----------
const x = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const run = (text, f = {}) => {
  if (!text) return "";
  const rpr = `${f.b ? "<w:b/>" : ""}${f.i ? "<w:i/>" : ""}${f.color ? `<w:color w:val="${f.color}"/>` : ""}${f.sz ? `<w:sz w:val="${f.sz}"/>` : ""}`;
  return `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ""}<w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
};

function runs(node, f = {}) {
  let out = "";
  node.childNodes.forEach((n) => {
    if (n.nodeType === 3) out += run(n.textContent.replace(/\s+/g, " "), f);
    else if (n.nodeType === 1) {
      const t = n.tagName;
      if (t === "BR") out += "<w:r><w:br/></w:r>";
      else if (t === "STRONG" || t === "B") out += runs(n, { ...f, b: true });
      else if (t === "EM" || t === "I") out += runs(n, { ...f, i: true });
      else if (n.classList.contains("missing")) out += runs(n, { ...f, i: true, color: "C8102E" });
      else out += runs(n, f);
    }
  });
  return out;
}

const para = (content, { style, align, pageBreak, indent, spacingAfter } = {}) => {
  const ppr = `${style ? `<w:pStyle w:val="${style}"/>` : ""}${pageBreak ? "<w:pageBreakBefore/>" : ""}${spacingAfter != null ? `<w:spacing w:after="${spacingAfter}"/>` : ""}${indent ? `<w:ind w:left="${indent}" w:hanging="283"/>` : ""}${align ? `<w:jc w:val="${align}"/>` : ""}`;
  return `<w:p>${ppr ? `<w:pPr>${ppr}</w:pPr>` : ""}${content}</w:p>`;
};

function table(el) {
  const rows = [...el.querySelectorAll(":scope > thead > tr, :scope > tbody > tr, :scope > tr")];
  const cols = Math.max(...rows.map((r) => [...r.cells].reduce((s, c) => s + (c.colSpan || 1), 0)));
  const w = Math.floor(9300 / cols);
  const border = '<w:top w:val="single" w:sz="4" w:color="BFC6CC"/><w:left w:val="single" w:sz="4" w:color="BFC6CC"/><w:bottom w:val="single" w:sz="4" w:color="BFC6CC"/><w:right w:val="single" w:sz="4" w:color="BFC6CC"/><w:insideH w:val="single" w:sz="4" w:color="BFC6CC"/><w:insideV w:val="single" w:sz="4" w:color="BFC6CC"/>';
  return `<w:tbl><w:tblPr><w:tblW w:w="5000" w:type="pct"/><w:tblBorders>${border}</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr>
    <w:tblGrid>${`<w:gridCol w:w="${w}"/>`.repeat(cols)}</w:tblGrid>
    ${rows.map((r) => `<w:tr>${[...r.cells].map((c) => {
      const head = c.tagName === "TH";
      const span = c.colSpan > 1 ? `<w:gridSpan w:val="${c.colSpan}"/>` : "";
      return `<w:tc><w:tcPr><w:tcW w:w="${w * (c.colSpan || 1)}" w:type="dxa"/>${span}${head ? '<w:shd w:val="clear" w:color="auto" w:fill="EEF1F3"/>' : ""}</w:tcPr>
        ${para(runs(c, { b: head || r.classList.contains("sum"), sz: 18 }), { spacingAfter: 0 })}</w:tc>`;
    }).join("")}</w:tr>`).join("")}
  </w:tbl>${para("")}`;
}

function blocks(el, ctx = {}) {
  let out = "";
  el.childNodes.forEach((n) => {
    if (n.nodeType === 3) { if (n.textContent.trim()) out += para(run(n.textContent.trim()), ctx); return; }
    if (n.nodeType !== 1 || n.classList.contains("no-print")) return;
    const t = n.tagName;
    const c = { ...ctx };
    if (t === "SECTION") {
      // Neue Seite: nach dem Deckblatt, nach dem Inhaltsverzeichnis und vor jeder Anlage
      const idx = ctx.secIdx = (ctx.secIdx ?? -1) + 1;
      const pb = n.classList.contains("anlage") || idx === 1 || idx === 2;
      out += blocks(n, { align: n.classList.contains("cover") ? "center" : undefined, firstPageBreak: pb });
      return;
    }
    const pageBreak = ctx.firstPageBreak && !ctx._used; if (pageBreak) ctx._used = true;
    if (/^H[1-4]$/.test(t)) {
      const style = n.classList.contains("cover-title") ? "Title" : { H1: "Title", H2: "Heading1", H3: "Heading2", H4: "Heading3" }[t];
      out += para(runs(n), { style, align: c.align, pageBreak });
    } else if (t === "P") out += para(runs(n), { align: c.align, pageBreak });
    else if (t === "UL" || t === "OL") {
      let i = n.hasAttribute?.("start") ? Number(n.getAttribute("start")) : 1;
      n.querySelectorAll(":scope > li").forEach((li) => {
        const sub = li.querySelector(":scope > ul, :scope > ol");
        const clone = li.cloneNode(true); clone.querySelectorAll("ul, ol").forEach((u) => u.remove());
        out += para(run(t === "OL" ? `${i++}. ` : "• ") + runs(clone), { indent: c.indent ? c.indent + 360 : 567, pageBreak: false });
        if (sub) out += blocks({ childNodes: [sub] }, { ...c, indent: (c.indent || 567) + 360 });
      });
    } else if (t === "TABLE") out += table(n);
    else if (n.classList.contains("sign")) {
      const labels = [...n.children].map((s) => s.textContent);
      out += para("") + para(run(labels.map(() => "_______________________________").join("        ")), { spacingAfter: 0 })
        + para(run(labels.map((l) => l.padEnd(39, " ")).join(""), { sz: 16 }));
    }
    else if (t === "DIV" || t === "ARTICLE" || t === "LABEL") out += blocks(n, { ...c, firstPageBreak: pageBreak });
    else out += para(runs(n), { align: c.align, pageBreak });
  });
  return out;
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/><w:sz w:val="21"/><w:lang w:val="de-DE"/></w:rPr></w:rPrDefault>
    <w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>
  <w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
  <w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/><w:pPr><w:spacing w:before="240" w:after="240"/></w:pPr><w:rPr><w:b/><w:color w:val="C8102E"/><w:sz w:val="44"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:shd w:val="clear" w:color="auto" w:fill="2F3A43"/><w:spacing w:before="240" w:after="160"/><w:outlineLvl w:val="0"/></w:pPr><w:rPr><w:b/><w:color w:val="FFFFFF"/><w:sz w:val="28"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="8" w:color="C8102E"/></w:pBdr><w:spacing w:before="200" w:after="100"/><w:outlineLvl w:val="1"/></w:pPr><w:rPr><w:b/><w:color w:val="2F3A43"/><w:sz w:val="24"/></w:rPr></w:style>
  <w:style w:type="paragraph" w:styleId="Heading3"><w:name w:val="heading 3"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:pPr><w:keepNext/><w:spacing w:before="160" w:after="60"/><w:outlineLvl w:val="2"/></w:pPr><w:rPr><w:b/><w:sz w:val="22"/></w:rPr></w:style>
</w:styles>`;

export function htmlToDocx(el, { titel = "Dokument" } = {}) {
  const body = blocks(el);
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1418" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  return zip([
    { name: "[Content_Types].xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>
<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>` },
    { name: "_rels/.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>` },
    { name: "docProps/core.xml", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">
<dc:title>${x(titel)}</dc:title><dc:creator>SkillWerk Nord</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 19)}Z</dcterms:created></cp:coreProperties>` },
    { name: "word/_rels/document.xml.rels", data: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>` },
    { name: "word/styles.xml", data: STYLES },
    { name: "word/document.xml", data: doc },
  ]);
}

export function download(blob, filename) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
