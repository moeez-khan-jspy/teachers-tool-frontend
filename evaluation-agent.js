// DOM
const evaluationForm = document.getElementById('evaluationForm');
const evaluationModal = document.getElementById('evaluationModal');
const evaluationContent = document.getElementById('evaluationContent');
const closeModalBtn = document.getElementById('closeModal');
const downloadBtn = document.getElementById('downloadBtn');

// Events
if (evaluationForm) {
  evaluationForm.addEventListener('submit', onEvaluateSubmit);
}
if (closeModalBtn) {
  closeModalBtn.addEventListener('click', closeEvaluationModal);
}
if (downloadBtn) {
  downloadBtn.addEventListener('click', downloadEvaluation);
}
if (evaluationModal) {
  const overlay = evaluationModal.querySelector('.modal-overlay');
  overlay && overlay.addEventListener('click', closeEvaluationModal);
}
document.addEventListener('keydown', function(e){
  if (e.key === 'Escape' && evaluationModal && evaluationModal.style.display === 'block') {
    closeEvaluationModal();
  }
});

async function onEvaluateSubmit(e) {
  e.preventDefault();

  const btn = evaluationForm.querySelector('.btn-generate');
  const btnText = btn.querySelector('.btn-text');
  const btnLoading = btn.querySelector('.btn-loading');

  // loading state
  btnText.style.display = 'none';
  btnLoading.style.display = 'flex';
  btn.disabled = true;

  try {
    const assessmentData = document.getElementById('assessment_data').value;
    const payload = { assessment_data: assessmentData };

    const res = await fetch('https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/assessment-eval/evaluate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`HTTP error! status: ${res.status}`);
    }

    const data = await res.json();
    renderEvaluation(data);
  } catch (err) {
    console.error('Evaluation error:', err);
    showError('Failed to evaluate. Please try again.');
  } finally {
    btnText.style.display = 'inline';
    btnLoading.style.display = 'none';
    btn.disabled = false;
  }
}

function renderEvaluation(result) {
  // Expected fields (with fallbacks)
  const assessmentText = result.assessment_data || '';
  const marksObtained = safeNumber(result.total_marks_obtained);
  const totalMarks = safeNumber(result.total_marks);
  const percentage = safeNumber(result.percentage);
  const grade = result.grade || '-';
  const overall = result.overall_feedback || '—';
  const criteria = result.evaluation_criteria || '—';
  const strengths = Array.isArray(result.strengths) ? result.strengths : [];
  const improvements = Array.isArray(result.areas_for_improvement) ? result.areas_for_improvement : [];
  const suggestions = Array.isArray(result.suggestions) ? result.suggestions : [];
  const qEvals = Array.isArray(result.question_evaluations) ? result.question_evaluations : [];

  const summaryHTML = `
    <div class="eval-summary">
      <div class="eval-card"><h4>Marks Obtained</h4><div class="value">${marksObtained} / ${totalMarks}</div></div>
      <div class="eval-card"><h4>Percentage</h4><div class="value">${percentage}%</div></div>
      <div class="eval-card"><h4>Grade</h4><div class="value">${grade}</div></div>
    </div>
  `;

  const strengthsHTML = strengths.length ? `<ul class="eval-list">${strengths.map(li => `<li>${escapeHTML(li)}</li>`).join('')}</ul>` : '<p>—</p>';
  const improveHTML = improvements.length ? `<ul class="eval-list">${improvements.map(li => `<li>${escapeHTML(li)}</li>`).join('')}</ul>` : '<p>—</p>';
  const suggestHTML = suggestions.length ? `<ul class="eval-list">${suggestions.map(li => `<li>${escapeHTML(li)}</li>`).join('')}</ul>` : '<p>—</p>';

  const questionsHTML = qEvals.map(q => {
    return `
      <div class="q-eval">
        <h4>Question ${q.question_number || ''}</h4>
        <dl class="kv">
          <dt>Question</dt><dd>${escapeHTML(q.question || '')}</dd>
          <dt>Student Answer</dt><dd>${escapeHTML(q.student_answer || '')}</dd>
          <dt>Marks</dt><dd>${safeNumber(q.marks_obtained)} / ${safeNumber(q.max_marks)}</dd>
          <dt>Correct</dt><dd>${q.is_correct ? '✅ Yes' : '❌ No'}</dd>
        </dl>
        <div class="section-heading">Feedback</div>
        <p>${escapeHTML(q.feedback || '—')}</p>
      </div>
    `;
  }).join('');

  evaluationContent.innerHTML = `
    <div class="section-heading">Summary</div>
    ${summaryHTML}

    <div class="section-heading">Overall Feedback</div>
    <p>${escapeHTML(overall)}</p>

    <div class="section-heading">Question-wise Evaluation</div>
    ${questionsHTML || '<p>—</p>'}

    <div class="section-heading">Strengths</div>
    ${strengthsHTML}

    <div class="section-heading">Areas for Improvement</div>
    ${improveHTML}

    <div class="section-heading">Suggestions</div>
    ${suggestHTML}

    <div class="section-heading">Evaluation Criteria</div>
    <p>${escapeHTML(criteria)}</p>
  `;

  // Show modal
  evaluationModal.style.display = 'block';
  document.body.style.overflow = 'hidden';
}

function closeEvaluationModal() {
  evaluationModal.style.display = 'none';
  document.body.style.overflow = 'auto';
}

function downloadEvaluation() {
  const content = evaluationContent.innerHTML;
  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>Evaluation Report</title>
        <style>
          body { font-family: Inter, Arial, sans-serif; line-height:1.6; color:#1f2937; margin:0; padding:32px; }
          h1 { text-align:center; font-size:26px; margin-bottom:18px; }
          .section-heading { font-size:20px; font-weight:700; border-bottom:2px solid #e5e7eb; padding-bottom:6px; margin-top:12px; }
          .eval-summary { display:grid; grid-template-columns: repeat(auto-fit,minmax(160px,1fr)); gap:12px; }
          .eval-card { background:#f8fafc; border:1px solid #e5e7eb; border-radius:10px; padding:12px 14px; }
          .eval-card h4 { font-size:13px; color:#6b7280; margin:0 0 6px; }
          .eval-card .value { font-size:18px; font-weight:800; color:#111827; }
          .kv { display:grid; grid-template-columns: 130px 1fr; gap:6px 10px; }
          .kv dt { color:#6b7280; }
          .kv dd { color:#111827; font-weight:600; }
          ul { margin:8px 0; padding-left:18px; }
          li { margin:6px 0; }
        </style>
      </head>
      <body>
        <h1>Evaluation Report</h1>
        ${content}
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => { printWindow.print(); printWindow.close(); }, 300);
}

function showError(msg){
  alert(msg);
}

function escapeHTML(str){
  return String(str).replace(/[&<>"]/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[s]));
}
function safeNumber(n){
  const v = Number(n);
  return Number.isFinite(v) ? (Math.round(v * 100) / 100) : 0;
}

// PDF Upload Handling
const pdfInput = document.getElementById('pdf_upload_eval');
const pdfDrop = document.querySelector('.pdf-upload-container');

if (pdfInput) {
  pdfInput.addEventListener('change', handlePDFSelection);
}
if (pdfDrop) {
  pdfDrop.addEventListener('dragover', (e)=>{ e.preventDefault(); pdfDrop.classList.add('drag-over'); });
  pdfDrop.addEventListener('dragleave', (e)=>{ e.preventDefault(); pdfDrop.classList.remove('drag-over'); });
  pdfDrop.addEventListener('drop', (e)=>{
    e.preventDefault();
    pdfDrop.classList.remove('drag-over');
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    // Be lenient: accept either proper MIME or .pdf extension
    if (file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
      extractTextFromPDFEval(file);
    } else {
      showError('Please drop a valid PDF file.');
    }
  });
}

function handlePDFSelection(e){
  const file = e.target.files && e.target.files[0];
  // Be lenient: accept either proper MIME or .pdf extension
  if (file && (file.type === 'application/pdf' || /\.pdf$/i.test(file.name))) {
    extractTextFromPDFEval(file);
  } else {
    showError('Please select a valid PDF file.');
  }
}

async function extractTextFromPDFEval(file){
  const textArea = document.getElementById('assessment_data');
  const originalText = textArea.value;
  // Show transient extracting status (not persisted in final content)
  const extractingMsg = 'Extracting text from PDF... Please wait.';
  textArea.value = originalText ? `${originalText}\n\n${extractingMsg}` : extractingMsg;

  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    let extracted = '';
    let pagesSucceeded = 0;

    for (let i = 1; i <= pdf.numPages; i++) {
      try {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map(it => it.str).join(' ');
        if (pageText && pageText.trim()) {
          extracted += pageText + '\n\n';
          pagesSucceeded++;
        }
      } catch (pageErr) {
        console.warn(`Skipping page ${i} due to extraction error:`, pageErr);
        continue; // continue with next page
      }
    }

    // Build final content and remove transient message
    const cleaned = extracted.trim();
    if (pagesSucceeded > 0 && cleaned) {
      textArea.value = originalText ? `${originalText}\n\nExtracted from PDF:\n${cleaned}` : cleaned;
      if (typeof showSuccess === 'function') {
        showSuccess(`PDF text extracted successfully! ${pagesSucceeded} page(s) processed.`);
      }
    } else {
      // No pages successfully extracted
      textArea.value = originalText; // restore previous content
      showError('Could not extract text from this PDF. Please try another file.');
    }
  } catch (err) {
    console.error('PDF extract error (eval):', err);
    // Restore previous content on failure
    textArea.value = originalText;
    showError('Failed to extract text from PDF. Please try another file.');
  }
} 