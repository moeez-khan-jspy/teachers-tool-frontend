document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('termPlanForm');
    const modal = document.getElementById('termPlanModal');
    const modalContent = document.getElementById('generatedPlanContent');
    const generateBtn = document.querySelector('.btn-generate');
    const btnText = document.querySelector('.btn-text');
    const btnLoading = document.querySelector('.btn-loading');

    // Form submission handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        // Show loading state
        btnText.style.display = 'none';
        btnLoading.style.display = 'flex';
        generateBtn.disabled = true;
        
        // Get form data
        const formData = {
            curriculum: document.getElementById('curriculum').value,
            subject: document.getElementById('subject').value,
            grade: document.getElementById('grade').value,
            additional_notes: document.getElementById('additional_notes').value
        };
        
        try {
            // Make API call to backend
            const response = await fetch('https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/term-plan/generate', {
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
            
            // Display the generated plan in modal
            displayGeneratedPlan(data);
            
        } catch (error) {
            console.error('Error:', error);
            showError('Failed to generate term plan. Please try again.');
        } finally {
            // Reset button state
            btnText.style.display = 'inline';
            btnLoading.style.display = 'none';
            generateBtn.disabled = false;
        }
    });
    
    // Function to display generated plan in modal
    function displayGeneratedPlan(data) {
        // Format the generated plan content
        let planHTML = '';
        
        if (data.generated_plan) {
            // Process the markdown content
            planHTML = processMarkdown(data.generated_plan);
        } else {
            planHTML = '<p class="plan-text">No plan generated. Please try again.</p>';
        }
        
        // Update modal content
        modalContent.innerHTML = planHTML;
        
        // Show modal
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
    
    // Function to process markdown content
    function processMarkdown(content) {
        let html = content;
        
        // Process headers (## and ###)
        html = html.replace(/^##\s+(.+)$/gm, '<h2 class="main-heading">$1</h2>');
        html = html.replace(/^###\s+(.+)$/gm, '<h3 class="sub-heading">$1</h3>');
        
        // Process bold text (**text**)
        html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        
        // Process bullet points
        html = html.replace(/^\s*[-•*]\s*(.+)$/gm, '<li>$1</li>');
        
        // Process numbered lists
        html = html.replace(/^\s*(\d+)\.\s*(.+)$/gm, '<li>$2</li>');
        
        // Wrap consecutive list items in ul tags
        html = html.replace(/(<li>.*<\/li>)(\s*<li>.*<\/li>)*/gs, function(match) {
            return '<ul class="plan-list">' + match + '</ul>';
        });
        
        // Process separators (---)
        html = html.replace(/^---$/gm, '<hr class="plan-separator">');
        
        // Process paragraphs (text separated by double newlines)
        const paragraphs = html.split('\n\n');
        html = paragraphs.map(para => {
            para = para.trim();
            if (para && !para.startsWith('<') && !para.includes('<li>')) {
                return `<p class="plan-paragraph">${para}</p>`;
            }
            return para;
        }).join('\n\n');
        
        // Convert remaining single newlines to <br> tags
        html = html.replace(/\n/g, '<br>');
        
        return html;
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
});

// Function to close modal
function closeModal() {
    const modal = document.getElementById('termPlanModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

// Function to download term plan as PDF
function downloadTermPlan() {
    const modalContent = document.getElementById('generatedPlanContent');
    const content = modalContent.innerHTML;
    
    // Create a new window with the content
    const printWindow = window.open('', '_blank');
    printWindow.document.write(`
        <!DOCTYPE html>
        <html>
        <head>
            <title>Term Plan - Download</title>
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
                .plan-paragraph {
                    font-size: 15px;
                    line-height: 1.6;
                    margin-bottom: 12px;
                }
                .plan-list {
                    margin: 12px 0;
                    padding-left: 20px;
                }
                .plan-list li {
                    font-size: 15px;
                    line-height: 1.5;
                    margin-bottom: 6px;
                }
                .plan-separator {
                    border: none;
                    height: 1px;
                    background: linear-gradient(90deg, transparent, #ea580c, transparent);
                    margin: 16px 0;
                }
                @media print {
                    body { margin: 0; padding: 20px; }
                }
            </style>
        </head>
        <body>
            <h1 style="text-align: center; font-size: 28px; margin-bottom: 30px;">Generated Term Plan</h1>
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