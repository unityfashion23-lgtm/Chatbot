document.addEventListener('DOMContentLoaded', () => {
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const chatMessages = document.getElementById('chat-messages');

    function addMessage(text, sender, imageUrl = null) {
        const messageDiv = document.createElement('div');
        messageDiv.classList.add('message');
        messageDiv.classList.add(sender === 'user' ? 'user-message' : 'bot-message');

        const textNode = document.createTextNode(text);
        messageDiv.appendChild(textNode);

        if (imageUrl) {
            const img = document.createElement('img');
            img.src = imageUrl;
            img.classList.add('chat-image');
            img.onload = () => scrollToBottom();
            messageDiv.appendChild(img);
        }

        chatMessages.appendChild(messageDiv);
        scrollToBottom();
    }

    function scrollToBottom() {
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    async function handleSend() {
        const text = userInput.value.trim();
        if (!text) return;

        // Add user message
        addMessage(text, 'user');
        userInput.value = '';

        try {
            // Fetch the list of images
            const response = await fetch('images.json');
            if (!response.ok) {
                throw new Error('Failed to load image list');
            }
            const images = await response.json();
            
            // **FIXED LOGIC START**
            const requestedName = text.toLowerCase();

            // Function to get the file name without extension
            function getFileNameWithoutExtension(fileName) {
                const lastDot = fileName.lastIndexOf('.');
                return lastDot === -1 ? fileName : fileName.substring(0, lastDot);
            }

            // Client-side search for EXACT match of file name (ignoring extension)
            const foundFile = images.find(file => {
                const baseName = getFileNameWithoutExtension(file).toLowerCase();
                // Check if the base file name is exactly equal to the search term
                return baseName === requestedName;
            });
            // **FIXED LOGIC END**

            if (foundFile) {
                addMessage(`Here is the image for "${text}":`, 'bot', `images/${foundFile}`);
            } else {
                addMessage(`Sorry, I couldn't find any image matching "${text}".`, 'bot');
            }
        } catch (error) {
            console.error('Error:', error);
            addMessage("Sorry, I couldn't check the image list. Make sure you ran 'npm run build'.", 'bot');
        }
    }

    sendBtn.addEventListener('click', handleSend);

    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    });

    // Lightbox Logic (No change needed here)
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const closeBtn = document.querySelector('.close-btn');

    // Open lightbox on image click
    chatMessages.addEventListener('click', (e) => {
        if (e.target.classList.contains('chat-image')) {
            lightbox.style.display = 'block';
            lightboxImg.src = e.target.src;
            lightboxImg.classList.remove('zoomed'); // Reset zoom
        }
    });

    // Close lightbox
    closeBtn.addEventListener('click', () => {
        lightbox.style.display = 'none';
        lightboxImg.src = ''; // Clear source
    });

    lightbox.addEventListener('click', (e) => {
        if (e.target !== lightboxImg) {
            lightbox.style.display = 'none';
            lightboxImg.src = '';
        }
    });

    // Zoom functionality
    lightboxImg.addEventListener('click', (e) => {
        e.stopPropagation(); // Prevent closing when clicking the image
        lightboxImg.classList.toggle('zoomed');
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.style.display === 'block') {
            lightbox.style.display = 'none';
            lightboxImg.src = '';
        }
    });
});