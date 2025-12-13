document.addEventListener('DOMContentLoaded', () => {
    const chatbotToggleBtn = document.getElementById('chatbot-toggle-button');
    const chatbotWindow = document.getElementById('chatbot-window');
    const chatbotCloseBtn = document.getElementById('chatbot-close-button');
    const chatbotMessages = document.getElementById('chatbot-messages');
    const chatbotInputField = document.getElementById('chatbot-input-field');
    const chatbotSendBtn = document.getElementById('chatbot-send-button');

    // Function to toggle chatbot window visibility
    chatbotToggleBtn.addEventListener('click', () => {
        chatbotWindow.classList.toggle('open');
    });

    chatbotCloseBtn.addEventListener('click', () => {
        chatbotWindow.classList.remove('open');
    });

    // Function to add a message to the chat window
    function addMessage(message, sender) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('chat-message');
        messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');
        messageDiv.textContent = message;
        chatbotMessages.appendChild(messageDiv);
        chatbotMessages.scrollTop = chatbotMessages.scrollHeight; // Scroll to bottom
    }

    // Keyword-based responses
    function getBotResponse(userMessage) {
        const lowerCaseMessage = userMessage.toLowerCase();

        if (lowerCaseMessage.includes('hello') || lowerCaseMessage.includes('hi')) {
            return 'Hello there! How can I assist you today?';
        } else if (lowerCaseMessage.includes('course') || lowerCaseMessage.includes('program')) {
            return 'We offer various courses like Advanced Excel, Python Development, Web Development, DTP, and more. What are you interested in?';
        } else if (lowerCaseMessage.includes('contact') || lowerCaseMessage.includes('reach us')) {
            return 'You can find our contact information on the "Contact Us" page or call us at [Your Phone Number].';
        } else if (lowerCaseMessage.includes('admission')) {
            return 'For admission details, please visit our campus or check the admissions section on our website.';
        } else if (lowerCaseMessage.includes('thank you') || lowerCaseMessage.includes('thanks')) {
            return 'You\'re welcome! Is there anything else I can help you with?';
        } else if (lowerCaseMessage.includes('placement')) {
            return 'We provide placement assistance to our students. Please check our "Placement Assistance" page for more details.';
        } else if (lowerCaseMessage.includes('fees')) {
            return 'Course fees vary. Please contact us directly or visit our center for detailed fee structures.';
        }
         else {
            return 'I am a simple chatbot and can only answer basic questions. Please try rephrasing your question or visit our website for more information.';
        }
    }

    // Event listener for sending messages
    function sendMessage() {
        const userMessage = chatbotInputField.value.trim();
        if (userMessage === '') return;

        addMessage(userMessage, 'user');
        chatbotInputField.value = '';

        // Simulate bot response
        setTimeout(() => {
            const botResponse = getBotResponse(userMessage);
            addMessage(botResponse, 'bot');
        }, 500);
    }

    chatbotSendBtn.addEventListener('click', sendMessage);

    chatbotInputField.addEventListener('keypress', (event) => {
        if (event.key === 'Enter') {
            sendMessage();
        }
    });
});
