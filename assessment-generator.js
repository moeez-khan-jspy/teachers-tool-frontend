document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('assessmentForm');
    const modal = document.getElementById('assessmentModal');
    const modalContent = document.getElementById('generatedAssessmentContent');
    const generateBtn = document.querySelector('.btn-generate');
    const btnText = document.querySelector('.btn-text');
    const btnLoading = document.querySelector('.btn-loading');
    const pdfUpload = document.getElementById('pdf_upload');
    const pdfContainer = document.querySelector('.pdf-upload-container');

    // PDF Upload Handler
    pdfUpload.addEventListener('change', handlePDFUpload);
    
    // Drag and drop functionality
    pdfContainer.addEventListener('dragover', handleDragOver);
    pdfContainer.addEventListener('dragleave', handleDragLeave);
    pdfContainer.addEventListener('drop', handleDrop);

    // Form submission handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Validate required fields
        const requiredFields = ['curriculum', 'grade', 'class_level', 'subject', 'mcq_count', 'short_question_count', 'text_content'];
        const missingFields = requiredFields.filter(field => !document.getElementById(field).value);
        
        if (missingFields.length > 0) {
            showError('Please fill in all required fields.');
            return;
        }
        
        // Show loading state
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        generateBtn.disabled = true;
        
        try {
            // Prepare form data according to new schema
            const formData = {
                curriculum: document.getElementById('curriculum').value,
                grade: document.getElementById('grade').value,
                class_level: document.getElementById('class_level').value,
                subject: document.getElementById('subject').value,
                text_content: document.getElementById('text_content').value,
                mcq_count: parseInt(document.getElementById('mcq_count').value),
                short_question_count: parseInt(document.getElementById('short_question_count').value)
            };
            
            console.log('Sending data:', formData);
            
            // Make API call to backend
            const response = await fetch('https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/assessment/generate', {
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
            console.log('API Response:', data);
            
            // Display the generated assessment in modal
            displayGeneratedAssessment(data);
            
        } catch (error) {
            console.error('Error:', error);
            let errorMessage = 'Failed to generate assessment. Please try again.';
            
            if (error.message.includes('Server error:')) {
                errorMessage = error.message;
            } else if (error.message.includes('HTTP error! status: 400')) {
                errorMessage = 'Invalid request. Please check your input and try again.';
            } else if (error.message.includes('Failed to fetch')) {
                errorMessage = 'Network error. Please check your connection and try again.';
            }
            
            showError(errorMessage);
        } finally {
            // Reset button state
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            generateBtn.disabled = false;
        }
    });
    
    // Function to display generated assessment in modal
    function displayGeneratedAssessment(data) {
        console.log('Displaying assessment data:', data);
        
        // Format the generated assessment content
        let assessmentHTML = '';
        
        // Check for various possible response fields
        if (data.generated_assessment) {
            assessmentHTML = processMarkdown(data.generated_assessment);
        } else if (data.assessment) {
            assessmentHTML = processMarkdown(data.assessment);
        } else if (data.content) {
            assessmentHTML = processMarkdown(data.content);
        } else if (data.response) {
            assessmentHTML = processMarkdown(data.response);
        } else if (data.message) {
            assessmentHTML = processMarkdown(data.message);
        } else if (data.text) {
            assessmentHTML = processMarkdown(data.text);
        } else if (data.result) {
            assessmentHTML = processMarkdown(data.result);
        } else if (typeof data === 'string') {
            assessmentHTML = processMarkdown(data);
        } else {
            console.log('Full response data:', JSON.stringify(data, null, 2));
            assessmentHTML = '<p class="assessment-text">No assessment generated. Please try again.</p>';
        }
        
        // Update assessment content
        modalContent.innerHTML = assessmentHTML;
        
        // Hide the form section and show the assessment section
        document.querySelector('.assessment-section').style.display = 'none';
        document.getElementById('generatedAssessmentSection').style.display = 'block';
        
        // Scroll to the top of the assessment section
        document.getElementById('generatedAssessmentSection').scrollIntoView({ behavior: 'smooth' });
        
        console.log('Assessment HTML generated:', assessmentHTML);
    }
    
    // Function to process markdown content
    function processMarkdown(content) {
        console.log('Processing markdown content:', content);
        
        if (!content || typeof content !== 'string') {
            return '<p class="assessment-text">No content to process.</p>';
        }
        
        let html = content;
        
        // Handle specific assessment patterns
        html = html.replace(/^\[(.+?)\]/gm, '<div class="assessment-note">[$1]</div>');
        
        // Process main headers (all caps with decorative lines)
        html = html.replace(/^=+\s*([A-Z\s]+)\s*=+/gm, '<h1 class="assessment-title">$1</h1>');
        
        // Process headers (## and ###)
        html = html.replace(/^##\s+(.+)$/gm, '<h2 class="main-heading">$1</h2>');
        html = html.replace(/^###\s+(.+)$/gm, '<h3 class="sub-heading">$1</h3>');
        
        // Process other major headers (all caps words ending with colon)
        html = html.replace(/^([A-Z\s]{3,}):$/gm, '<h2 class="section-header">$1</h2>');
        
        // Process bold text (**text**)
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong class="bold-text">$1</strong>');
        
        // Process bullet points
        html = html.replace(/^\s*[-•*]\s*(.+)$/gm, '<li class="list-item">$1</li>');
        
        // Process numbered lists
        html = html.replace(/^\s*(\d+)\.\s*(.+)$/gm, '<li class="list-item">$2</li>');
        
        // Wrap consecutive list items in ul tags
        html = html.replace(/(<li[^>]*>.*<\/li>)(\s*<li[^>]*>.*<\/li>)*/gs, function(match) {
            return '<ul class="assessment-list">' + match + '</ul>';
        });
        
        // Process separators (---)
        html = html.replace(/^---$/gm, '<hr class="assessment-separator">');
        
        // Process equal sign separators
        html = html.replace(/^=+$/gm, '<hr class="assessment-separator">');
        
        // Process paragraphs (text separated by double newlines)
        const paragraphs = html.split('\n\n');
        html = paragraphs.map(para => {
            para = para.trim();
            if (para && !para.startsWith('<') && !para.includes('<li>') && !para.includes('<h')) {
                return `<p class="assessment-paragraph">${para}</p>`;
            }
            return para;
        }).join('\n\n');
        
        // Convert remaining single newlines to <br> tags
        html = html.replace(/\n/g, '<br>');
        
        // Clean up empty elements
        html = html.replace(/<p><\/p>/g, '');
        html = html.replace(/<div><\/div>/g, '');
        
        console.log('Processed HTML:', html);
        return html;
    }
    
    // Function to hide generated assessment and show form
    function hideGeneratedAssessment() {
        console.log('hideGeneratedAssessment function called');
        
        try {
            // Hide the generated assessment section
            const generatedSection = document.getElementById('generatedAssessmentSection');
            if (generatedSection) {
                generatedSection.style.display = 'none';
                console.log('Generated assessment section hidden');
            }
            
            // Show the assessment form section
            const formSection = document.querySelector('.assessment-section');
            if (formSection) {
                formSection.style.display = 'block';
                console.log('Assessment form section shown');
                
                // Scroll to the very top of the page for a fresh start
                window.scrollTo({ top: 0, behavior: 'smooth' });
                console.log('Scrolled to top of page');
            }
            
            // Clear the form fields for new input
            clearAssessmentForm();
            
            // Show success message
            showSuccess('Assessment form ready for new input!');
            
            // Optional: Add a small delay to ensure smooth transition
            setTimeout(() => {
                // Focus on the first form field for better UX
                const firstField = document.getElementById('curriculum');
                if (firstField) {
                    firstField.focus();
                }
            }, 500);
            
        } catch (error) {
            console.error('Error in hideGeneratedAssessment:', error);
            // If there's an error, reload the page for a fresh start
            window.location.reload();
        }
    }
    
    // Function to clear the assessment form
    function clearAssessmentForm() {
        // Reset all form fields to their default values
        document.getElementById('curriculum').value = '';
        document.getElementById('grade').value = '';
        document.getElementById('class_level').value = '';
        document.getElementById('subject').value = '';
        document.getElementById('mcq_count').value = '';
        document.getElementById('short_question_count').value = '';
        document.getElementById('text_content').value = '';
        document.getElementById('pdf_upload').value = '';
        
        // Reset any validation styling
        const formInputs = document.querySelectorAll('.form-group input, .form-group select, .form-group textarea');
        formInputs.forEach(input => {
            input.style.borderColor = '#e2e8f0';
            input.classList.remove('error');
        });
        
        // Reset any error messages
        const errorMessages = document.querySelectorAll('.error-notification');
        errorMessages.forEach(error => error.remove());
        
        // Reset any success messages
        const successMessages = document.querySelectorAll('.success-notification');
        successMessages.forEach(success => success.remove());
        
        console.log('Assessment form completely reset to original state');
    }
    


    // Function to show error message
    function showError(message) {
        // Create error notification
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-notification';
        errorDiv.innerHTML = `
            <div class="error-content">
                <span class="error-icon">⚠️</span>
                <span class="error-message">${message}</span>
                <button class="error-close" onclick="this.parentElement.parentElement.remove()">&times;</button>
            </div>
        `;
        
        document.body.appendChild(errorDiv);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            if (errorDiv.parentElement) {
                errorDiv.remove();
            }
        }, 5000);
    }
    
    // Close modal when clicking overlay
    modal.querySelector('.modal-overlay').addEventListener('click', closeModal);
    
    // Close modal when pressing Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && modal.style.display === 'block') {
            closeModal();
        }
    });

    // Add form validation feedback
    const requiredInputs = document.querySelectorAll('input[required], select[required], textarea[required]');
    requiredInputs.forEach(input => {
        input.addEventListener('blur', function() {
            if (!this.value.trim()) {
                this.style.borderColor = '#ef4444';
            } else {
                this.style.borderColor = '#e2e8f0';
            }
        });
        
        input.addEventListener('input', function() {
            if (this.value.trim()) {
                this.style.borderColor = '#e2e8f0';
            }
        });
    });

    // Add checkbox validation feedback
    const questionTypeCheckboxes = document.querySelectorAll('input[name="question_types"]');
    questionTypeCheckboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const selectedTypes = document.querySelectorAll('input[name="question_types"]:checked');
            const checkboxGroup = document.querySelector('.checkbox-group');
            
            if (selectedTypes.length === 0) {
                checkboxGroup.style.border = '2px solid #ef4444';
                checkboxGroup.style.borderRadius = '12px';
                checkboxGroup.style.padding = '16px';
            } else {
                checkboxGroup.style.border = 'none';
                checkboxGroup.style.padding = '0';
            }
        });
    });
});

// Function to close modal
function closeModal() {
    const modal = document.getElementById('assessmentModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Function to download assessment as PDF
function downloadAssessment() {
    const modalContent = document.getElementById('generatedAssessmentContent');
    const content = modalContent.innerHTML;
    
    // Create a new window with the content
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Generated Assessment - Download</title>
            <style>
                body {
                    font-family: 'Inter', Arial, sans-serif;
                    line-height: 1.6;
                    color: #000;
                    max-width: 800px;
                    margin: 0 auto;
                    padding: 40px;
                    background: white;
                }
                .main-heading {
                    font-size: 24px;
                    font-weight: 800;
                    margin: 16px 0 12px 0;
                    padding-bottom: 8px;
                    border-bottom: 2px solid #ea580c;
                }
                .sub-heading {
                    font-size: 18px;
                    font-weight: 700;
                    margin: 16px 0 8px 0;
                    padding-bottom: 4px;
                    border-bottom: 1px solid #f97316;
                }
                .assessment-paragraph {
                    font-size: 15px;
                    line-height: 1.6;
                    margin-bottom: 12px;
                }
                .assessment-list {
                    margin: 12px 0;
                    padding-left: 20px;
                }
                .assessment-list li {
                    font-size: 15px;
                    line-height: 1.5;
                    margin-bottom: 6px;
                }
                .assessment-separator {
                    border: none;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #ea580c, transparent);
                    margin: 16px 0;
                }
                .question {
                    background: #f8fafc;
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    padding: 20px;
                    margin-bottom: 20px;
                }
                .question-number {
                    font-weight: 700;
                    color: #ea580c;
                    margin-bottom: 8px;
                }
                .question-text {
                    font-size: 16px;
                    font-weight: 600;
                    margin-bottom: 16px;
                    color: #1e293b;
                }
                .options {
                    margin-left: 20px;
                }
                .option {
                    margin-bottom: 8px;
                    padding: 8px 12px;
                    background: white;
                    border-radius: 6px;
                    border: 1px solid #e2e8f0;
                }
                @media print {
                    body { margin: 0; padding: 20px; }
                }
            </style>
        </head>
        <body>
            <h1 style="text-align: center; font-size: 28px; margin-bottom: 30px;">Generated Assessment</h1>
            ${content}
        </body>
        </html>
    `);
    
    printWindow.document.close();
    
    // Wait for content to load then print
    printWindow.onload = function() {
        printWindow.print();
        printWindow.close();
    };
}

// Add smooth scrolling for better UX
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    });
});

// Add interactive checkbox animations
document.addEventListener('DOMContentLoaded', function() {
    const checkboxes = document.querySelectorAll('.checkbox-item input[type="checkbox"]');
    
    checkboxes.forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            const checkboxItem = this.closest('.checkbox-item');
            const checkmark = this.nextElementSibling;
            
            if (this.checked) {
                checkboxItem.style.transform = 'scale(1.02)';
                checkmark.style.transform = 'scale(1.1)';
                
                setTimeout(() => {
                    checkboxItem.style.transform = 'scale(1)';
                    checkmark.style.transform = 'scale(1)';
                }, 200);
            }
        });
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
    event.currentTarget.classList.add('dragover');
}

function handleDragLeave(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
}

function handleDrop(event) {
    event.preventDefault();
    event.currentTarget.classList.remove('dragover');
    
    const files = event.dataTransfer.files;
    if (files.length > 0 && files[0].type === 'application/pdf') {
        extractTextFromPDF(files[0]);
    } else {
        showError('Please drop a valid PDF file.');
    }
}

async function extractTextFromPDF(file) {
    try {
        // Show loading state
        const textContent = document.getElementById('text_content');
        const originalText = textContent.value;
        textContent.value = 'Extracting text from PDF... Please wait.';
        textContent.disabled = true;
        
        // Use PDF.js library to extract text
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({data: arrayBuffer}).promise;
        
        let extractedText = '';
        
        // Extract text from each page
        for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => item.str).join(' ');
            extractedText += pageText + '\n\n';
        }
        
        // Update the text content field
        const finalText = originalText ? `${originalText}\n\nExtracted from PDF:\n${extractedText}` : extractedText;
        textContent.value = finalText;
        textContent.disabled = false;
        
        // Show success message
        showSuccess(`PDF text extracted successfully! ${pdf.numPages} page(s) processed.`);
        
    } catch (error) {
        console.error('PDF extraction error:', error);
        textContent.value = originalText;
        textContent.disabled = false;
        showError('Failed to extract text from PDF. Please try again or manually type the content.');
    }
}

function showSuccess(message) {
    // Create success notification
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