const form = document.getElementById('chat-form');
const input = document.getElementById('user-input');
const chatBox = document.getElementById('chat-box');
const themeToggle = document.getElementById('theme-toggle');

const conversation = [];

initTheme();

form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const userMessage = input.value.trim();
  if (!userMessage) return;

  appendMessage('user', userMessage);
  input.value = '';
  input.focus();

  const thinkingMessageElement = appendMessage('bot', 'Thinking...');

  conversation.push({ role: 'user', text: userMessage });

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ conversation })
    });

    if (!response.ok) {
      throw new Error(`Server returned ${response.status}`);
    }

    const data = await response.json();
    const aiReply = data?.result;

    if (!aiReply || typeof aiReply !== 'string') {
      thinkingMessageElement.textContent = 'Sorry, no response received.';
      return;
    }

    thinkingMessageElement.textContent = normalizeMarkdown(aiReply);
    conversation.push({ role: 'model', text: aiReply });
  } catch (error) {
    console.error('Chat request failed:', error);
    thinkingMessageElement.textContent = 'Failed to get response from server.';
  }
});

themeToggle.addEventListener('click', function () {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('chatTheme', document.body.classList.contains('dark-mode') ? 'dark' : 'light');
});

function initTheme() {
  const savedTheme = localStorage.getItem('chatTheme');
  if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
  }
}

function appendMessage(sender, text) {
  const message = document.createElement('div');
  message.classList.add('message', sender);
  message.textContent = sender === 'bot' ? normalizeMarkdown(text) : text;
  chatBox.appendChild(message);
  chatBox.scrollTop = chatBox.scrollHeight;
  return message;
}

function normalizeMarkdown(text) {
  return text
    .replace(/```[\s\S]*?```/g, match => match.replace(/```/g, ''))
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/\*(.*?)\*/g, '$1')
    .replace(/_(.*?)_/g, '$1')
    .replace(/\[(.*?)\]\((.*?)\)/g, '$1 ($2)')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/^>\s*/gm, '')
    .replace(/^\s*[-*+]\s*/gm, '- ')
    .replace(/^\s*\d+\.\s*/gm, '- ')
    .replace(/\r\n|\r/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
