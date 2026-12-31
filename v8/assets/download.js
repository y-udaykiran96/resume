/* ATS-friendly SINGLE-PAGE A4 PDF with REAL selectable text (not an image).
   Built with jsPDF text APIs. Reads content live from #resume-root so page
   edits are reflected. Two-pass layout: measure total height, then apply a
   uniform scale so everything fits on exactly one A4 page while preserving
   the original PDF's fonts (Helvetica headings, Times body) and proportions. */
function downloadResumePDF() {
  var jsPDFCtor = (window.jspdf && window.jspdf.jsPDF) || window.jsPDF;
  var root = document.getElementById('resume-root');
  if (!jsPDFCtor || !root) { window.print(); return; }

  // ── A4 geometry (mm) ────────────────────────────────────────────
  var PAGE_W = 210, PAGE_H = 297, MARGIN_X = 16, MARGIN_TOP = 15, MARGIN_BOT = 12;
  var CONTENT_W = PAGE_W - MARGIN_X * 2;
  var USABLE_H = PAGE_H - MARGIN_TOP - MARGIN_BOT;
  var PT = 0.352778;

  function clean(el) {
    return el ? el.textContent.replace(/\s+/g, ' ').trim() : '';
  }
  function txt(sel) {
    var e = root.querySelector(sel);
    return e ? e.textContent.replace(/\s+/g, ' ').trim() : '';
  }

  // Build a layout program once; render it twice (measure, then draw scaled).
  var doc = new jsPDFCtor({ unit: 'mm', format: 'a4', orientation: 'portrait' });

  /* Pass 1: measure natural height with scale = 1 (no drawing). */
  var naturalH = runLayout(1, false);
  /* Scale down only if it overflows one page (small safety margin). */
  var scale = naturalH > USABLE_H ? (USABLE_H / naturalH) * 0.985 : 1;
  /* Pass 2: draw for real at computed scale. */
  runLayout(scale, true);

  doc.save('Uday_Kiran_Resume.pdf');

  // ── Layout engine ───────────────────────────────────────────────
  function runLayout(k, draw) {
    var x = MARGIN_X;
    var y = MARGIN_TOP;

    function lh(sizePt) { return sizePt * PT * 1.15 * k; }

    function para(text, o) {
      o = o || {};
      var size = (o.size || 10) * k;
      if (draw) {
        doc.setFont(o.font || 'times', o.fontStyle || 'normal');
        doc.setFontSize(size);
        doc.setTextColor(o.color != null ? o.color : 0);
      } else {
        doc.setFont(o.font || 'times', o.fontStyle || 'normal');
        doc.setFontSize(size);
      }
      var lines = doc.splitTextToSize(text, o.width || CONTENT_W);
      var step = lh(o.size || 10);
      for (var i = 0; i < lines.length; i++) {
        if (draw) {
          var lx = o.align === 'center' ? PAGE_W / 2 : x;
          doc.text(lines[i], lx, y, { align: o.align || 'left' });
        }
        y += step;
      }
      if (o.gap) y += o.gap * k;
    }

    function heading(label) {
      y += 1.5 * k;
      var size = 9.5 * k;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(size);
      if (draw) {
        doc.setTextColor(0);
        doc.text(label.toUpperCase(), x, y, { charSpace: 0.3 * k });
      }
      y += 1.2 * k;
      if (draw) {
        doc.setDrawColor(0);
        doc.setLineWidth(0.3 * k);
        doc.line(x, y, x + CONTENT_W, y);
      }
      y += 3.0 * k;
    }

    function bullet(text) {
      var size = 10 * k;
      doc.setFont('times', 'normal');
      doc.setFontSize(size);
      var indent = 4.5 * k;
      var lines = doc.splitTextToSize(text, CONTENT_W - indent);
      var step = lh(10);
      if (draw) {
        doc.setTextColor(0);
        doc.text('\u2022', x + 0.5 * k, y);
      }
      for (var i = 0; i < lines.length; i++) {
        if (draw) doc.text(lines[i], x + indent, y);
        y += step;
      }
      y += 0.5 * k;
    }

    function jobHeader(company, dates) {
      var size = 10.5 * k;
      doc.setFont('times', 'bold');
      doc.setFontSize(size);
      if (draw) {
        doc.setTextColor(0);
        doc.text(company, x, y);
        doc.setFont('times', 'normal');
        doc.setFontSize(10 * k);
        doc.text(dates, x + CONTENT_W, y, { align: 'right' });
      }
      y += lh(10.5);
    }

    // HEADER
    para(txt('#r-name').toUpperCase() || 'UDAY KIRAN',
         { font: 'helvetica', fontStyle: 'bold', size: 20, align: 'center' });
    y += 0.5 * k;
    para(txt('#r-title').toUpperCase() || 'SENIOR SOFTWARE ENGINEER',
         { font: 'helvetica', fontStyle: 'normal', size: 9, align: 'center', color: 60 });
    y += 0.5 * k;
    para(txt('#r-contact'),
         { font: 'times', fontStyle: 'normal', size: 9, align: 'center', gap: 2 });

    // SUMMARY
    heading('Summary');
    para(txt('#r-summary'), { size: 10, gap: 1 });

    // TECHNICAL SKILLS
    heading('Technical Skills');
    var rows = root.querySelectorAll('#r-skills tr');
    var labelW = 0;
    doc.setFont('times', 'bold'); doc.setFontSize(10 * k);
    rows.forEach(function (tr) {
      labelW = Math.max(labelW, doc.getTextWidth(clean(tr.children[0])));
    });
    labelW += 2 * k;
    rows.forEach(function (tr) {
      var label = clean(tr.children[0]);
      var value = clean(tr.children[1]);
      doc.setFont('times', 'bold'); doc.setFontSize(10 * k);
      if (draw) { doc.setTextColor(0); doc.text(label, x, y); }
      doc.setFont('times', 'normal'); doc.setFontSize(10 * k);
      var vlines = doc.splitTextToSize(value, CONTENT_W - labelW);
      var step = lh(10);
      for (var i = 0; i < vlines.length; i++) {
        if (draw) doc.text(vlines[i], x + labelW, y);
        if (i < vlines.length - 1) y += step;
      }
      y += step + 0.5 * k;
    });
    y += 1 * k;

    // EXPERIENCE + EDUCATION
    root.querySelectorAll('section').forEach(function (sec) {
      var h2 = sec.querySelector('h2');
      if (!h2) return;
      var name = h2.textContent.trim().toUpperCase();
      if (name !== 'EXPERIENCE' && name !== 'EDUCATION') return;

      heading(name);
      sec.querySelectorAll('.job').forEach(function (job) {
        jobHeader(clean(job.querySelector('.company')), clean(job.querySelector('.dates')));

        var desc = job.querySelector('.job-desc');
        if (desc) para(clean(desc), { font: 'times', fontStyle: 'italic', size: 9.5, color: 60 });

        var role = job.querySelector('.role');
        if (role) {
          var bold = (role.getAttribute('style') || '').indexOf('400') === -1;
          para(clean(role), { font: 'times', fontStyle: bold ? 'bold' : 'normal', size: 10.5, gap: 0.6 });
        }

        job.querySelectorAll('ul li').forEach(function (li) { bullet(clean(li)); });
        y += 1.2 * k;
      });
    });

    return y - MARGIN_TOP;   // consumed height
  }
}
