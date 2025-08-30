// DOM Elements
const chatForm = document.getElementById('chatForm');
const chatMessages = document.getElementById('chatMessages');
const questionInput = document.getElementById('question');
const sendBtn = document.getElementById('sendBtn');
const curriculumSelect = document.getElementById('curriculum');
const subjectSelect = document.getElementById('subject');
const gradeSelect = document.getElementById('grade');

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    chatForm.addEventListener('submit', handleChatSubmit);
    
    // Auto-scroll to bottom when new messages arrive
    const observer = new MutationObserver(() => {
        scrollToBottom();
    });
    
    observer.observe(chatMessages, {
        childList: true,
        subtree: true
    });
});

// Handle chat form submission
async function handleChatSubmit(e) {
    e.preventDefault();
    
    const question = questionInput.value.trim();
    if (!question) return;
    
    // Get form data
    const formData = {
        curriculum: curriculumSelect.value,
        subject: subjectSelect.value,
        grade: gradeSelect.value,
        question: question,
        input_method: "text"
    };
    
    // Add user message to chat
    addMessage('user', question);
    
    // Clear input
    questionInput.value = '';
    
    // Disable send button and show typing indicator
    sendBtn.disabled = true;
    showTypingIndicator();
    
    try {
        // Make API call to teacher assistant
        const response = await fetch('https://eadteacherstoolbackendfastapi-production.up.railway.app/api/v1/teacher-assistant/ask', {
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
        console.log('Teacher Assistant API response:', data);
        
        // Remove typing indicator
        hideTypingIndicator();
        
        // Get the response text
        let responseText = '';
        if (data.response) {
            responseText = data.response;
        } else if (data.answer) {
            responseText = data.answer;
        } else if (data.message) {
            responseText = data.message;
        } else if (data.advice) {
            responseText = data.advice;
        } else if (typeof data === 'string') {
            responseText = data;
        } else {
            console.log('Full response data:', JSON.stringify(data, null, 2));
            responseText = 'I apologize, but I couldn\'t generate a proper response. Please try rephrasing your question.';
        }
        
        // Add bot response to chat
        addMessage('bot', responseText);
        
    } catch (error) {
        console.error('Error:', error);
        hideTypingIndicator();
        
        // Show error message
        addMessage('bot', `I'm sorry, I encountered an error while processing your request: ${error.message}. Please try again.`);
    } finally {
        // Re-enable send button
        sendBtn.disabled = false;
    }
}

// Add message to chat
function addMessage(sender, content) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = sender === 'bot' ? '👨‍🏫' : '👤';
    
    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    
    // Handle different content types
    if (typeof content === 'string') {
        // Simple text content
        messageContent.innerHTML = formatMessageContent(content);
    } else if (content.html) {
        // HTML content
        messageContent.innerHTML = content.html;
    } else {
        // Fallback
        messageContent.textContent = content;
    }
    
    const messageTime = document.createElement('div');
    messageTime.className = 'message-time';
    messageTime.textContent = getCurrentTime();
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(messageContent);
    messageDiv.appendChild(messageTime);
    
    chatMessages.appendChild(messageDiv);
    
    // Scroll to bottom
    scrollToBottom();
}

// Format message content (handle markdown-like formatting)
function formatMessageContent(content) {
    if (!content) return '';
    
    let formatted = content;
    
    // Handle bold text (**text**)
    formatted = formatted.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    
    // Handle italic text (*text*)
    formatted = formatted.replace(/\*(.*?)\*/g, '<em>$1</em>');
    
    // Handle line breaks
    formatted = formatted.replace(/\n/g, '<br>');
    
    // Handle bullet points
    formatted = formatted.replace(/^[-*]\s+(.+)$/gm, '<li>$1</li>');
    
    // Wrap consecutive list items in ul tags
    formatted = formatted.replace(/(<li>.*<\/li>)/gs, '<ul>$1</ul>');
    
    return formatted;
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message bot-message typing-indicator-message';
    typingDiv.id = 'typingIndicator';
    
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    avatar.textContent = '👨‍🏫';
    
    const typingContent = document.createElement('div');
    typingContent.className = 'message-content typing-indicator';
    
    for (let i = 0; i < 3; i++) {
        const dot = document.createElement('div');
        dot.className = 'typing-dot';
        typingContent.appendChild(dot);
    }
    
    typingDiv.appendChild(avatar);
    typingDiv.appendChild(typingContent);
    
    chatMessages.appendChild(typingDiv);
    scrollToBottom();
}

// Hide typing indicator
function hideTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Get current time for message timestamp
function getCurrentTime() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
}

// Scroll chat to bottom
function scrollToBottom() {
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Add keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Ctrl+Enter or Cmd+Enter to send message
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        chatForm.dispatchEvent(new Event('submit'));
    }
    
    // Escape to clear input
    if (e.key === 'Escape') {
        questionInput.value = '';
        questionInput.blur();
    }
});

 