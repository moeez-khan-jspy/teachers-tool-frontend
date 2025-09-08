// DOM Elements
const homeworkForm = document.getElementById('homeworkForm');
const homeworkModal = document.getElementById('homeworkModal');
const homeworkContent = document.getElementById('homeworkContent');
const closeModal = document.getElementById('closeModal');
const downloadBtn = document.getElementById('downloadBtn');
const pdfUpload = document.getElementById('pdf_upload');
const pdfContainer = document.querySelector('.pdf-upload-container');

// PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

// Track extracted text
let extractedPdfText = '';

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    homeworkForm.addEventListener('submit', handleFormSubmit);
    closeModal.addEventListener('click', closeHomeworkModal);
    downloadBtn.addEventListener('click', downloadHomework);
    
    // PDF Upload Handler
    if (pdfUpload) {
        pdfUpload.addEventListener('change', handlePDFUpload);
    }
    
    // Drag and drop for PDF
    if (pdfContainer) {
        pdfContainer.addEventListener('dragover', handleDragOver);
        pdfContainer.addEventListener('dragleave', handleDragLeave);
        pdfContainer.addEventListener('drop', handleDrop);
    }
    
    // Close modal when clicking overlay
    homeworkModal.querySelector('.modal-overlay').addEventListener('click', closeHomeworkModal);
    
    // Close modal when pressing Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && homeworkModal.style.display === 'block') {
            closeHomeworkModal();
        }
    });
});

// PDF Upload Functions
function handlePDFUpload(event) {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
        extractTextFromPDF(file);
    } else {
        showError('Please select a valid PDF file.');
    }
}

function handleDragOver(event) {
    event.preventDefault();
    pdfContainer.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    pdfContainer.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    pdfContainer.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0 && files[0].type === 'application/pdf') {
        pdfUpload.files = files;
        extractTextFromPDF(files[0]);
    } else {
        showError('Please drop a valid PDF file.');
    }
}

async function extractTextFromPDF(file) {
    try {
        showSuccess('Extracting text from PDF... Please wait.');
        
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;
        
        let extractedText = '';
        
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            extractedText += pageText + '\n\n';
        }
        
        // Store extracted text
        extractedPdfText = extractedText.trim();
        
        // Add to additional requirements field
        const additionalReq = document.getElementById('additional_requirements');
        const currentText = additionalReq.value;
        const finalText = currentText ? `${currentText}\n\nExtracted from PDF:\n${extractedPdfText}` : extractedPdfText;
        additionalReq.value = finalText;
        
        showSuccess(`PDF text extracted successfully! ${pdf.numPages} page(s) processed.`);
        
    } catch (error) {
        console.error('PDF extraction error:', error);
        extractedPdfText = '';
        showError('Failed to extract text from PDF. Please try again or manually type the content.');
    }
}

// Function to download sample PDF
function downloadSamplePDF() {
    try {
        // Create a link to download the sample PDF
        const link = document.createElement('a');
        link.href = 'Math Trig Syllabus.pdf';
        link.download = 'Math Trig Syllabus.pdf';
        
        // Append to body, click, and remove
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        // Show success message
        showSuccess('Sample PDF downloaded! You can now upload it to extract content.');
        
    } catch (error) {
        showError('Failed to download sample PDF. Please try again.');
    }
}

// Handle form submission (updated to include PDF text)
async function handleFormSubmit(e) {
    e.preventDefault();
    console.log('Form submission started');
    
    const submitBtn = homeworkForm.querySelector('.btn-generate');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoading = submitBtn.querySelector('.btn-loading');
    
    console.log('Submit button elements found:', { submitBtn, btnText, btnLoading });
    
    // Show loading state
    btnText.style.display = 'none';
    btnLoading.style.display = 'flex';
    submitBtn.disabled = true;
    
    try {
        // Get form data
        const additionalRequirements = document.getElementById('additional_requirements').value || "";
        
        const formData = {
            curriculum: document.getElementById('curriculum').value,
            subject: document.getElementById('subject').value,
            grade: document.getElementById('grade').value,
            topic: document.getElementById('topic').value,
            difficulty_level: document.getElementById('difficulty_level').value,
            additional_requirements: additionalRequirements,
            pdf_text: extractedPdfText // Include extracted PDF text
        };
        
        console.log('Sending homework generation request:', formData);
        
        // Make API call
        const response = await fetch('https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/homework-generator/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        if (!response.ok) {
            if (response.status === 500) {
                throw new Error('Server error: The backend service is currently experiencing issues. Please try again later.');
            } else {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
        }
        
        const data = await response.json();
        console.log('Homework Generator API response:', data);
        console.log('Response type:', typeof data);
        console.log('Response keys:', Object.keys(data));
        
        // Quick check - if data is a string, use it directly
        if (typeof data === 'string' && data.trim()) {
            console.log('Data is a string, using directly');
            displayGeneratedHomework(data);
            return;
        }
        
        // If data is an object, check its structure
        if (typeof data === 'object' && data !== null) {
            console.log('Data is an object, checking fields...');
            // Log the first few characters of each field to see what we have
            Object.keys(data).forEach(key => {
                if (typeof data[key] === 'string') {
                    console.log(`Field "${key}":`, data[key].substring(0, 100) + '...');
                } else {
                    console.log(`Field "${key}":`, typeof data[key], data[key]);
                }
            });
        }
        
        // Get the generated homework content
        let homeworkText = '';
        
        console.log('Response data structure:', {
            type: typeof data,
            keys: Object.keys(data),
            hasContent: !!data.content,
            hasResponse: !!data.response,
            hasMessage: !!data.message,
            hasText: !!data.text,
            hasResult: !!data.result,
            hasHomework: !!data.homework,
            hasAssignment: !!data.assignment,
            hasGeneratedContent: !!data.generated_content,
            hasAnswer: !!data.answer
        });
        
        // Check for various possible response fields
        if (data.content && typeof data.content === 'string' && data.content.trim()) {
            homeworkText = data.content;
            console.log('Found content field:', homeworkText.substring(0, 100) + '...');
        } else if (data.response && typeof data.response === 'string' && data.response.trim()) {
            homeworkText = data.response;
            console.log('Found response field:', homeworkText.substring(0, 100) + '...');
        } else if (data.message && typeof data.message === 'string' && data.message.trim()) {
            homeworkText = data.message;
            console.log('Found message field:', homeworkText.substring(0, 100) + '...');
        } else if (data.text && typeof data.text === 'string' && data.text.trim()) {
            homeworkText = data.text;
            console.log('Found text field:', homeworkText.substring(0, 100) + '...');
        } else if (data.result && typeof data.result === 'string' && data.result.trim()) {
            homeworkText = data.result;
            console.log('Found result field:', homeworkText.substring(0, 100) + '...');
        } else if (data.homework && typeof data.homework === 'string' && data.homework.trim()) {
            homeworkText = data.homework;
            console.log('Found homework field:', homeworkText.substring(0, 100) + '...');
        } else if (data.assignment && typeof data.assignment === 'string' && data.assignment.trim()) {
            homeworkText = data.assignment;
            console.log('Found assignment field:', homeworkText.substring(0, 100) + '...');
        } else if (data.generated_content && typeof data.generated_content === 'string' && data.generated_content.trim()) {
            homeworkText = data.generated_content;
            console.log('Found generated_content field:', homeworkText.substring(0, 100) + '...');
        } else if (data.answer && typeof data.answer === 'string' && data.answer.trim()) {
            homeworkText = data.answer;
            console.log('Found answer field:', homeworkText.substring(0, 100) + '...');
        } else if (typeof data === 'string' && data.trim()) {
            homeworkText = data;
            console.log('Data is a string:', homeworkText.substring(0, 100) + '...');
        } else {
            console.log('Full response data:', JSON.stringify(data, null, 2));
            
            // Try to find any field that might contain the homework
            const possibleFields = ['homework', 'content', 'response', 'answer', 'message', 'text', 'result', 'generated_content', 'assignment'];
            for (const field of possibleFields) {
                if (data[field] && typeof data[field] === 'string' && data[field].trim()) {
                    homeworkText = data[field];
                    console.log(`Found field "${field}":`, homeworkText.substring(0, 100) + '...');
                    break;
                }
            }
            
            if (!homeworkText) {
                // If still no content, check if the response itself contains the homework text
                const responseString = JSON.stringify(data);
                if (responseString.includes('homework') || responseString.includes('assignment') || responseString.includes('mathematics')) {
                    // The response might be nested differently, try to extract it
                    console.log('Response contains homework-related keywords, attempting to extract...');
                    
                    // Look for the actual content in the response
                    const lines = responseString.split('\\n');
                    let foundContent = false;
                    for (let i = 0; i < lines.length; i++) {
                        const line = lines[i];
                        if (line.includes('fantastic mathematics homework') || line.includes('Learning Objectives') || line.includes('Homework Tasks')) {
                            // Found the start of content, collect from here
                            const contentStart = i;
                            let extractedContent = '';
                            for (let j = contentStart; j < lines.length; j++) {
                                extractedContent += lines[j].replace(/\\"/g, '"').replace(/\\\\/g, '\\') + '\n';
                            }
                            homeworkText = extractedContent;
                            console.log('Extracted content from response:', homeworkText.substring(0, 200) + '...');
                            foundContent = true;
                            break;
                        }
                    }
                    
                    if (!foundContent) {
                        homeworkText = 'No homework content generated. Please try again with different parameters.';
                        console.log('No homework content found in response');
                    }
                } else {
                    homeworkText = 'No homework content generated. Please try again with different parameters.';
                    console.log('No homework content found in response');
                }
            }
        }
        
        console.log('Final homework text to display:', homeworkText);
        
        // Display the generated homework
        console.log('About to call displayGeneratedHomework with:', homeworkText);
        displayGeneratedHomework(homeworkText);
        
    } catch (error) {
        console.error('Error:', error);
        showError(`Failed to generate homework: ${error.message}. Please try again.`);
    } finally {
        // Reset loading state
        btnText.style.display = 'inline';
        btnLoading.style.display = 'none';
        submitBtn.disabled = false;
    }
}

// Display generated homework
function displayGeneratedHomework(homeworkText) {
    console.log('displayGeneratedHomework called with:', homeworkText);
    
    if (!homeworkText || homeworkText.trim() === '') {
        console.log('No homework text to display');
        showError('No homework content received from the server. Please try again.');
        return;
    }
    
    // Convert markdown-like text to HTML
    const htmlContent = convertMarkdownToHTML(homeworkText);
    console.log('Converted HTML content:', htmlContent);
    
    // Check if DOM elements exist
    if (!homeworkContent) {
        console.error('homeworkContent element not found!');
        showError('Error: Could not find display element. Please refresh the page.');
        return;
    }
    
    if (!homeworkModal) {
        console.error('homeworkModal element not found!');
        showError('Error: Could not find modal element. Please refresh the page.');
        return;
    }
    
    // Set the content
    homeworkContent.innerHTML = htmlContent;
    console.log('Content set to homeworkContent element');
    console.log('homeworkContent element:', homeworkContent);
    console.log('homeworkContent.innerHTML length:', homeworkContent.innerHTML.length);
    
    // Show modal
    homeworkModal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    console.log('Modal display style set to:', homeworkModal.style.display);
    console.log('Modal should now be visible');
    
    // Force modal to be visible
    homeworkModal.style.visibility = 'visible';
    homeworkModal.style.opacity = '1';
    
    // Scroll to top of modal
    homeworkModal.scrollTop = 0;
    
    // Additional verification
    setTimeout(() => {
        console.log('Modal visibility check after 100ms:');
        console.log('- Modal display:', homeworkModal.style.display);
        console.log('- Modal visibility:', homeworkModal.style.visibility);
        console.log('- Modal opacity:', homeworkModal.style.opacity);
        console.log('- Modal z-index:', homeworkModal.style.zIndex);
        console.log('- Modal position:', homeworkModal.style.position);
        console.log('- Modal content length:', homeworkContent.innerHTML.length);
        
        // Check if modal is actually visible
        const rect = homeworkModal.getBoundingClientRect();
        console.log('Modal bounding rect:', rect);
        console.log('Modal is in viewport:', rect.width > 0 && rect.height > 0);
    }, 100);
}

// Convert markdown-like text to HTML
function convertMarkdownToHTML(text) {
    if (!text) return '<p>No content generated.</p>';
    
    console.log('Converting markdown text:', text.substring(0, 200) + '...');
    
    let html = text;
    
    // Handle main homework title
    html = html.replace(/^(Grade \d+.*?Homework.*?)$/gim, '<h1>$1</h1>');
    
    // Handle markdown headers
    html = html.replace(/^###\s+(.*$)/gim, '<h3>$1</h3>');
    html = html.replace(/^##\s+(.*$)/gim, '<h2>$1</h2>');
    html = html.replace(/^#\s+(.*$)/gim, '<h1>$1</h1>');
    
    // Handle other major headers (all caps words ending with colon)
    html = html.replace(/^([A-Z\s]{3,}):$/gim, '<h2>$1</h2>');
    
    // Handle specific headers from the homework content
    html = html.replace(/^(Learning Objectives):$/gim, '<h2>$1</h2>');
    html = html.replace(/^(Instructions for Students):$/gim, '<h2>$1</h2>');
    html = html.replace(/^(Homework Tasks):$/gim, '<h2>$1</h2>');
    html = html.replace(/^(Integration with National Curriculum Standards):$/gim, '<h2>$1</h2>');
    html = html.replace(/^(Extension Activities for Advanced Students):$/gim, '<h2>$1</h2>');
    html = html.replace(/^(Answer Key \/ Solution Guide for Teachers):$/gim, '<h2>$1</h2>');
    
    // Handle sub-headers
    html = html.replace(/^(Part [A-Z]:\s+.*?)$/gim, '<h3>$1</h3>');
    
    // Handle bold text (**text**)
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Handle italic text (*text*)
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Handle separators (dashed lines)
    html = html.replace(/^---$/gim, '<hr>');
    
    // Handle bullet points and lists
    html = html.replace(/^\* (.*$)/gim, '<li>$1</li>');
    html = html.replace(/^- (.*$)/gim, '<li>$1</li>');
    
    // Handle numbered list items
    html = html.replace(/^(\d+\.\s+.*$)/gim, '<li>$1</li>');
    
    // Handle roman numerals
    html = html.replace(/^(I\.|II\.|III\.|IV\.|V\.|VI\.|VII\.|VIII\.|IX\.|X\.)\s*(.*$)/gim, '<li>$1 $2</li>');
    
    // Handle table headers
    html = html.replace(/^(\|.*\|)$/gim, '<div class="table-header">$1</div>');
    
    // Wrap consecutive list items in ul tags
    html = html.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    
    // Handle line breaks
    html = html.replace(/\n/g, '<br>');
    
    // Convert remaining paragraphs (text that's not already wrapped in tags)
    html = html.replace(/^(?!<[h|u|o|d|h|t|p|d])([^<].*$)/gim, '<p>$1</p>');
    
    // Clean up empty paragraphs
    html = html.replace(/<p><\/p>/g, '');
    
    // Clean up multiple consecutive line breaks
    html = html.replace(/\n\s*\n/g, '\n');
    
    // Remove extra spaces at the beginning of lines
    html = html.replace(/^\s+/gm, '');
    
    console.log('Converted HTML:', html.substring(0, 200) + '...');
    
    return html;
}

// Close homework modal
function closeHomeworkModal() {
    homeworkModal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Download homework as PDF
function downloadHomework() {
    const content = homeworkContent.innerHTML;
    const printWindow = window.open('', '_blank');
    
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Homework Assignment</title>
            <style>
                body { 
                    font-family: Arial, sans-serif; 
                    line-height: 1.6; 
                    margin: 20px; 
                    color: #2d3748;
                }
                h1 { 
                    color: #2d3748; 
                    border-bottom: 2px solid #ea580c; 
                    padding-bottom: 10px; 
                    text-align: center;
                    font-size: 28px;
                }
                h2, h3 { 
                    color: #4a5568; 
                    margin-top: 20px; 
                    border-bottom: 1px solid #e2e8f0;
                    padding-bottom: 5px;
                }
                p { margin-bottom: 10px; }
                ul { margin: 10px 0; padding-left: 20px; }
                li { margin-bottom: 5px; }
                strong { color: #2d3748; }
                hr { border: none; border-top: 1px solid #e2e8f0; margin: 20px 0; }
                @media print { 
                    body { margin: 0; }
                    h1 { font-size: 24px; }
                }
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
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification notification-success';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">✅</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #10b981;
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

// Show error message
function showError(message) {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification notification-error';
    notification.innerHTML = `
        <div class="notification-content">
            <span class="notification-icon">❌</span>
            <span class="notification-message">${message}</span>
            <button class="notification-close">&times;</button>
        </div>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #ef4444;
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

// Test modal function
function testModal() {
    console.log('Testing modal functionality...');
    const testContent = `
        <h1>Test Homework Assignment</h1>
        <h2>Grade 5 Mathematics</h2>
        <h3>Fractions and Decimals</h3>
        <p>This is a <strong>test homework assignment</strong> to verify that the modal is working correctly.</p>
        <ul>
            <li>Problem 1: Add the fractions 1/4 + 1/3</li>
            <li>Problem 2: Convert 0.75 to a fraction</li>
            <li>Problem 3: Solve: 2.5 × 0.4</li>
        </ul>
        <p>This test should help us identify any issues with the modal display.</p>
    `;
    
    displayGeneratedHomework(testContent);
}

// Force show modal function
function forceShowModal() {
    console.log('Force showing modal...');
    
    // Check if elements exist
    if (!homeworkModal || !homeworkContent) {
        console.error('Modal elements not found!');
        alert('Modal elements not found! Check console for details.');
        return;
    }
    
    // Set some test content
    const forceContent = `
        <h1>FORCED MODAL DISPLAY</h1>
        <h2>This is a forced test</h2>
        <p>If you can see this, the modal is working!</p>
        <ul>
            <li>Modal is visible</li>
            <li>Content is displayed</li>
            <li>Everything is working</li>
        </ul>
        <p><strong>This confirms the modal system is functional.</strong></p>
    `;
    
    // Set content
    homeworkContent.innerHTML = forceContent;
    
    // Force modal to show
    homeworkModal.style.display = 'block';
    homeworkModal.style.visibility = 'visible';
    homeworkModal.style.opacity = '1';
    homeworkModal.style.zIndex = '9999';
    
    // Log modal state
    console.log('Modal forced to show:');
    console.log('- Display:', homeworkModal.style.display);
    console.log('- Visibility:', homeworkModal.style.visibility);
    console.log('- Opacity:', homeworkModal.style.opacity);
    console.log('- Z-index:', homeworkModal.style.zIndex);
    
    alert('Modal should now be visible! Check if you can see it.');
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