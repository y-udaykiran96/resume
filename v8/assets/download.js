/* Direct PDF download of the resume page using html2pdf.js (no print dialog). */
function downloadResumePDF() {
  var el = document.getElementById('resume-root');
  if (!el || typeof html2pdf === 'undefined') {
    window.print();
    return;
  }

  /* Clone so we can strip editing artifacts and box-shadow for a clean export */
  var clone = el.cloneNode(true);
  clone.querySelectorAll('[contenteditable]').forEach(function (n) {
    n.removeAttribute('contenteditable');
    n.removeAttribute('spellcheck');
  });

  /* Pin the clone to an exact A4 width (210mm) so it maps 1:1 to the A4 page. */
  clone.style.boxShadow = 'none';
  clone.style.margin = '0';
  clone.style.width = '210mm';
  clone.style.minHeight = '297mm';

  var opt = {
    margin:       0,
    filename:     'Uday_Kiran_Resume.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2, useCORS: true, backgroundColor: '#ffffff', windowWidth: 794 },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' },
    pagebreak:    { mode: ['css', 'legacy'] }
  };

  html2pdf().set(opt).from(clone).save();
}
