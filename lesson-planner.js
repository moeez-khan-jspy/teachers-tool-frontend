// DOM Elements
const lessonForm = document.getElementById('lessonForm');
const planModal = document.getElementById('planModal');
const planContent = document.getElementById('planContent');
const closeModal = document.getElementById('closeModal');
const downloadBtn = document.getElementById('downloadBtn');
const useSampleBtn = document.getElementById('useSampleBtn');
const pdfFileInput = document.getElementById('pdf_file');
const fileUploadArea = document.querySelector('.file-upload-container');
const fileInfo = document.getElementById('fileInfo');
const fileName = document.getElementById('fileName');
const removeFile = document.getElementById('removeFile');

// PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Global variable to store extracted text
let extractedText = '';

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    lessonForm.addEventListener('submit', handleFormSubmit);
    closeModal.addEventListener('click', closePlanModal);
    downloadBtn.addEventListener('click', downloadPlan);
    useSampleBtn.addEventListener('click', useSamplePDF);
    
    // File upload handling
    pdfFileInput.addEventListener('change', handleFileSelect);
    fileUploadArea.addEventListener('dragover', handleDragOver);
    fileUploadArea.addEventListener('drop', handleFileDrop);
    removeFile.addEventListener('click', removeSelectedFile);
    
    // Close modal when clicking overlay
    planModal.querySelector('.modal-overlay').addEventListener('click', closePlanModal);
    
    // Close modal when pressing Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && planModal.style.display === 'block') {
            closePlanModal();
        }
    });
});

// Handle form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Check if PDF is uploaded
    if (!pdfFileInput.files[0]) {
        showError('Please upload a PDF syllabus file.');
        return;
    }
    
    // Check if text was extracted
    if (!extractedText.trim()) {
        showError('Please wait for PDF text extraction to complete.');
        return;
    }
    
    const submitBtn = lessonForm.querySelector('.btn-generate');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    // Show loading state
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    submitBtn.disabled = true;
    
    try {
        // Get form data
        const formData = {
            syllabus_content: extractedText.trim(),
            number_of_classes: parseInt(document.getElementById('number_of_classes').value),
            class_duration: document.getElementById('class_duration').value,
            teaching_style: document.getElementById('teaching_style').value,
            homework_level: document.getElementById('homework_level').value
        };
        
        console.log('Sending form data:', formData);
        
        // Make API call
        const response = await fetch('https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/lesson-plan/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Backend response:', data);
        
        // Check for different possible response structures
        let planText = '';
        if (data.generated_plan) {
            planText = data.generated_plan;
        } else if (data.plan) {
            planText = data.plan;
        } else if (data.content) {
            planText = data.content;
        } else if (data.message) {
            planText = data.message;
        } else if (typeof data === 'string') {
            planText = data;
        } else {
            console.log('Full response data:', JSON.stringify(data, null, 2));
            planText = 'No lesson plan content found in response. Please check the backend response format.';
        }
        
        // Display the generated plan
        displayGeneratedPlan(planText);
        
    } catch (error) {
        console.error('Error:', error);
        showError(`Failed to generate lesson plan: ${error.message}. Please try again.`);
    } finally {
        // Reset loading state
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Handle file selection
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        displayFileInfo(file);
        extractTextFromPDF(file);
    } else if (file) {
        showError('Please select a valid PDF file.');
        e.target.value = '';
    }
}

// Handle drag and drop
function handleDragOver(e) {
    e.preventDefault();
    fileUploadArea.style.borderColor = 'var(--accent-orange)';
    fileUploadArea.style.background = 'rgba(234, 88, 12, 0.05)';
}

function handleFileDrop(e) {
    e.preventDefault();
    fileUploadArea.style.borderColor = 'var(--gray-300)';
    fileUploadArea.style.background = 'var(--gray-50)';
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        const file = files[0];
        if (file.type === 'application/pdf') {
            pdfFileInput.files = files;
            displayFileInfo(file);
            extractTextFromPDF(file);
        } else {
            showError('Please drop a valid PDF file.');
        }
    }
}

// Display file information
function displayFileInfo(file) {
    fileName.textContent = file.name;
    fileInfo.style.display = 'flex';
}

// Remove selected file
function removeSelectedFile() {
    pdfFileInput.value = '';
    fileInfo.style.display = 'none';
    extractedText = '';
}

// Extract text from PDF using PDF.js
async function extractTextFromPDF(file) {
    try {
        showSuccess('Extracting text from PDF...');
        
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        let fullText = '';
        
        // Extract text from each page
        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            fullText += pageText + '\n';
        }
        
        // Store extracted text globally
        extractedText = fullText.trim();
        
        // Show success message
        showSuccess('PDF text extracted successfully! You can now generate your lesson plan.');
        
    } catch (error) {
        console.error('Error extracting PDF text:', error);
        showError('Failed to extract text from PDF. Please try a different PDF file.');
        // Reset file input
        pdfFileInput.value = '';
        fileInfo.style.display = 'none';
    }
}

// Use sample PDF
function useSamplePDF() {
    // Set sample content
    extractedText = `Mathematics curriculum covering algebra fundamentals including linear equations, inequalities, and graphing. Students will learn to solve equations, graph linear functions, and apply algebraic concepts to real-world problems. The curriculum includes hands-on activities, problem-solving exercises, and real-world applications to make learning engaging and practical.`;
    
    // Set default values
    document.getElementById('number_of_classes').value = '1';
    document.getElementById('class_duration').value = '45 minutes';
    document.getElementById('teaching_style').value = 'Interactive';
    document.getElementById('homework_level').value = 'Moderate';
    
    // Show success message
    showSuccess('Sample content loaded! You can now generate your lesson plan.');
}

// Test function for debugging lesson plan display
function testLessonPlanDisplay() {
    const samplePlan = `Grade 3 Mathematics Lesson Plan

Lesson Overview:
* **Topic:** Understanding Place Value: Hundreds, Tens, and Ones (up to 999)
* **Number of Classes:** 1
* **Class Duration:** 45 minutes
* **Teaching Style:** Interactive

1. LESSON STRUCTURE AND ACTIVITIES

1. 5 min | Engage & Hook:
* **Activity:** "Number Mystery"
* **Description:** The teacher displays a large two-digit number (e.g., 87, 95) and asks about the meaning of the digits (tens, ones). This is followed by introducing a "mystery number" like 123 and asking what's new and what the '1' means.
* **Student Engagement Strategies:** Whole-class discussion, quick turn-and-talk (pair-share) for the mystery number.
* **Resources:** Whiteboard/Projector, Marker.

2. 15 min | Explore & Explain:
* **Activity:** Introduction to Hundreds (Focus: Concrete-Pictorial-Abstract - CPA)
* **Description:**
1. **Concrete:** Introduce the hundreds flat base ten block, demonstrating that 10 tens rods form a flat (100).
2. **Modeling:** Model representing various 3-digit numbers (e.g., 234, 405, 570) using base ten blocks, emphasizing hundreds, tens, and ones places, and counting out blocks for each.
3. **Connecting:** Write the numeral on the board and connect it to the block representation (e.g., "Two hundreds, three tens, four ones makes 234.").
* **Student Engagement Strategies:** Hands-on demonstration by the teacher, students observe and verbalize counts, interactive questioning (e.g., "How many hundreds do I need for 300?", "What happens if there are no tens?").
* **Resources:** Large demonstration Base Ten Blocks, Whiteboard/Projector, Place Value Chart (large).

3. 15 min | Elaborate & Practice:
* **Activity:** "Build a Number"
* **Description:** Students work in pairs or small groups (3-4). Each group receives a set of base ten blocks and a place value mat. The teacher calls out a 3-digit number (e.g., 152, 381, 206), and groups must use their base ten blocks to represent the number on their mat. The teacher circulates, observes, provides immediate feedback, and selects groups to share their representation and explain their choices.
* **Student Engagement Strategies:** Collaborative group work, hands-on manipulation, peer discussion, random selection for sharing to ensure participation.
* **Resources:** Student Base Ten Block sets (small), Place Value Mats (laminated or printed), Mini-whiteboards (optional for drawing blocks).`;

    console.log('Testing lesson plan display with sample data...');
    displayGeneratedPlan(samplePlan);
}

// Display generated plan
function displayGeneratedPlan(planText) {
    // Convert markdown-like text to HTML
    const htmlContent = convertMarkdownToHTML(planText);
    
    planContent.innerHTML = htmlContent;
    
    // Show modal
    planModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    // Scroll to top of modal
    planModal.scrollTop = 0;
}

// Convert markdown-like text to HTML
function convertMarkdownToHTML(text) {
    if (!text) return '<p>No content generated.</p>';
    
    let html = text;
    
    // First, handle the main lesson plan title
    html = html.replace(/^(Grade \d+.*?Lesson Plan.*?)$/gim, '<h1 class="main-heading">$1</h1>');
    
    // Handle lesson overview section
    html = html.replace(/^(Lesson Overview:?)$/gim, '<h2 class="sub-heading">$1</h2>');
    
    // Handle topic, number of classes, class duration, teaching style
    html = html.replace(/^\*\s+\*\*(Topic|Number of Classes|Class Duration|Teaching Style):\*\*\s*(.*?)$/gim, 
        '<div class="metadata-item"><strong class="metadata-key">$1:</strong> <span class="metadata-value">$2</span></div>');
    
    // Handle lesson structure section
    html = html.replace(/^(\d+\.\s+LESSON STRUCTURE.*?)$/gim, '<h2 class="sub-heading">$1</h2>');
    
    // Handle activity sections with time (e.g., "1. 5 min | Engage & Hook:")
    html = html.replace(/^(\d+\.\s+\d+\s*min\s*\|\s+.*?):$/gim, '<h3 class="section-title">$1</h3>');
    
    // Handle activity names
    html = html.replace(/^\*\s+\*\*(Activity):\*\*\s*(.*?)$/gim, 
        '<div class="metadata-item"><strong class="metadata-key">$1:</strong> <span class="metadata-value">$2</span></div>');
    
    // Handle description sections
    html = html.replace(/^\*\s+\*\*(Description):\*\*\s*(.*?)$/gim, '<h4 class="activity-subtitle">$1</h4>');
    
    // Handle numbered description items (e.g., "1. Concrete: Introduce the hundreds...")
    html = html.replace(/^(\d+\.\s+\*\*.*?\*\*:?\s*.*?)$/gim, '<li>$1</li>');
    
    // Handle student engagement strategies
    html = html.replace(/^\*\s+\*\*(Student Engagement Strategies):\*\*\s*(.*?)$/gim, 
        '<h4 class="activity-subtitle">$1</h4>');
    
    // Handle resources
    html = html.replace(/^\*\s+\*\*(Resources):\*\*\s*(.*?)$/gim, 
        '<h4 class="activity-subtitle">$1</h4>');
    
    // Handle markdown headers
    html = html.replace(/^###\s+(.*$)/gim, '<h2 class="sub-heading">$1</h2>');
    html = html.replace(/^##\s+(.*$)/gim, '<h1 class="main-heading">$1</h1>');
    html = html.replace(/^#\s+(.*$)/gim, '<h1 class="main-heading">$1</h1>');
    
    // Handle other major headers (all caps words ending with colon)
    html = html.replace(/^([A-Z\s]{3,}):$/gim, '<h2 class="sub-heading">$1</h2>');
    
    // Handle bold text (**text**)
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Handle separators (dashed lines)
    html = html.replace(/^---$/gim, '<hr class="plan-separator">');
    
    // Handle bullet points and lists
    html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
    html = html.replace(/^- (.*$)/gim, '<li>$1</li>');
    
    // Handle roman numerals
    html = html.replace(/^(I\.|II\.|III\.|IV\.|V\.|VI\.|VII\.|VIII\.|IX\.|X\.)\s*(.*$)/gim, '<li>$1 $2</li>');
    
    // Wrap consecutive list items in ul tags
    html = html.replace(/(<li>.*<\/li>)/gs, '<ul class="plan-list">$1</ul>');
    
    // Handle introductory paragraphs with special styling
    html = html.replace(/^(This comprehensive lesson plan.*?\.)/gim, '<p class="plan-paragraph plan-intro">$1</p>');
    
    // Handle table headers and content
    html = html.replace(/^\|(.*)\|$/gim, '<div class="table-header">$1</div>');
    html = html.replace(/^\|:----------\|:----------\|:----------\|:----------\|$/gim, '<hr class="table-separator">');
    
    // Convert remaining paragraphs (text that's not already wrapped in tags)
    html = html.replace(/^(?!<[h|u|o|d|h|t|p|d])([^<].*$)/gim, '<p class="plan-paragraph">$1</p>');
    
    // Clean up empty paragraphs
    html = html.replace(/<p class="plan-paragraph"><\/p>/g, '');
    
    // Clean up multiple consecutive line breaks
    html = html.replace(/\n\s*\n/g, '\n');
    
    // Remove extra spaces at the beginning of lines
    html = html.replace(/^\s+/gm, '');
    
    // Handle any remaining markdown formatting
    html = html.replace(/\n/g, '<br>');
    
    return html;
}

// Close plan modal
function closePlanModal() {
    planModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Download plan as PDF
function downloadPlan() {
    const content = planContent.innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Lesson Plan</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; margin: 20px; }
                h1 { color: #2d3748; border-bottom: 2px solid #667eea; padding-bottom: 10px; }
                h2, h3 { color: #4a5568; margin-top: 20px; }
                p { margin-bottom: 10px; }
                ul { margin: 10px 0; padding-left: 20px; }
                li { margin-bottom: 5px; }
                @media print { body { margin: 0; } }
            </style>
        </head>
        <body>
            ${content}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    printWindow.focus();
    
    // Wait for content to load then print
    setTimeout(() => {
        printWindow.print();
        printWindow.close();
    }, 500);
}

// Show success message
function showSuccess(message) {
    showNotification(message, 'success');
}

// Show error message
function showError(message) {
    showNotification(message, 'error');
}

// Show notification
function showNotification(message, type) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">${type === 'success' ? '✅' : '❌'}</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : '#ef4444'};
        color: white;
        padding: 1rem;
        border-radius: 8px;
        box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
        z-index: 10000;
        max-width: 400px;
        animation: slideInRight 0.3s ease;
    `;
    
    // Add notification content styles
    const content = notification.querySelector('.notification-content');
    content.style.cssText = `
        display: flex;
        align-items: center;
        gap: 0.5rem;
    `;
    
    // Add close button styles
    const closeBtn = notification.querySelector('.notification-close');
    closeBtn.style.cssText = `
        background: none;
        border: none;
        color: white;
        font-size: 1.2rem;
        cursor: pointer;
        margin-left: auto;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 50%;
        transition: all 0.3s ease;
    `;
    
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Add CSS animation for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style); 