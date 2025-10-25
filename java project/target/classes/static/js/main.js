'use strict';

let stompClient = null;
const usernamePage = document.querySelector('#username-page');
const chatPage = document.querySelector('#chat-page');
const usernameForm = document.querySelector('#usernameForm');
const messageForm = document.querySelector('#messageForm');
const messageInput = document.querySelector('#message');
const messageArea = document.querySelector('#messageArea');
const nameInput = document.querySelector('#name');
const currentUserEl = document.querySelector('#current-user');
const leaveBtn = document.querySelector('#leaveBtn');
const connectingEl = document.querySelector('#connecting');
const themeToggle = document.querySelector('#themeToggle');

// Deterministic color generator for a username -> HSL hue
function usernameToHue(name) {
    if (!name) return 210; // default hue
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
        hash = hash & hash; // convert to 32bit int
    }
    return Math.abs(hash) % 360;
}

function hsl(h, s, l) { return `hsl(${h}, ${s}%, ${l}%)`; }

// Local persistence key
const STORAGE_KEY = 'chat_messages_v1';

function saveMessages(messages) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(messages || []));
    } catch (e) { /* storage may be disabled */ }
}

function loadMessages() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch (e) { return []; }
}

// Theme handling
function applyTheme(theme) {
    if (theme === 'dark') document.documentElement.setAttribute('data-theme', 'dark');
    else document.documentElement.removeAttribute('data-theme');
    try { localStorage.setItem('chat_theme', theme); } catch (e) {}
}

function loadTheme() {
    try {
        const t = localStorage.getItem('chat_theme');
        applyTheme(t === 'dark' ? 'dark' : 'light');
    } catch (e) { }
}

// Render a single message object into the DOM
function renderMessage(message, options = {}) {
    if (!messageArea.classList.contains('message-list')) messageArea.classList.add('message-list');
    const { prepend = false } = options;

    const li = document.createElement('li');
    if (message.type === 'JOIN' || message.type === 'LEAVE') {
        li.className = 'event-message';
        li.textContent = message.sender + (message.type === 'JOIN' ? ' joined the chat' : ' left the chat');
        if (prepend) messageArea.insertBefore(li, messageArea.firstChild); else messageArea.appendChild(li);
        return;
    }

    const isSelf = message.sender === nameInput.value.trim();
    li.className = 'message-item' + (isSelf ? ' message-right' : '');

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    const initial = (message.sender || '?').slice(0,1).toUpperCase();
    avatar.textContent = initial;
    const hue = usernameToHue(message.sender || initial);
    avatar.style.background = hsl(hue, 62, 48);

    const bodyWrap = document.createElement('div');
    bodyWrap.className = 'body-wrap';

    const bubble = document.createElement('div');
    bubble.className = 'message-bubble';
    bubble.textContent = message.content;
    if (!isSelf) {
        bubble.style.background = hsl(hue, 62, 94);
        bubble.style.color = '#0b2540';
    }

    const meta = document.createElement('div');
    meta.className = 'message-meta';
    const ts = message.timestamp ? new Date(message.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) : new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    meta.textContent = message.sender + ' • ' + ts;

    bodyWrap.appendChild(bubble);
    bodyWrap.appendChild(meta);

    li.appendChild(avatar);
    li.appendChild(bodyWrap);

    if (prepend) messageArea.insertBefore(li, messageArea.firstChild); else messageArea.appendChild(li);
    messageArea.scrollTop = messageArea.scrollHeight;
}


function connect(event) {
    event.preventDefault();
    const name = nameInput.value.trim();
    if (!name) {
        return;
    }

    const socket = new SockJS('/ws');
    stompClient = Stomp.over(socket);
    stompClient.connect({}, function (frame) {
        // hide username page, show chat page
        usernamePage.classList.add('hidden');
        chatPage.classList.remove('hidden');
        currentUserEl.textContent = name;
        connectingEl.classList.remove('hidden');

        // notify server that user joined
        const joinMessage = {
            sender: name,
            type: 'JOIN'
        };
        stompClient.send('/app/chat.addUser', {}, JSON.stringify(joinMessage));

        // subscribe to public topic
        stompClient.subscribe('/topic/public', function (message) {
            onMessageReceived(JSON.parse(message.body));
        });
        // hide connecting once subscribed
        connectingEl.classList.add('hidden');
    }, function (error) {
        console.error('STOMP error', error);
        alert('Could not connect to WebSocket server. Please refresh the page and try again.');
    });
}

function sendMessage(event) {
    event.preventDefault();
    const messageContent = messageInput.value.trim();
    if (!messageContent || !stompClient) {
        return;
    }
    const chatMessage = {
        sender: nameInput.value.trim(),
        content: messageContent,
        type: 'CHAT'
    };
    stompClient.send('/app/chat.sendMessage', {}, JSON.stringify(chatMessage));
    messageInput.value = '';
}

function onMessageReceived(message) {
    // add timestamp if missing
    if (!message.timestamp) message.timestamp = Date.now();
    renderMessage(message);

    // persist messages locally (keep last 200)
    try {
        const messages = loadMessages();
        messages.push(message);
        if (messages.length > 200) messages.splice(0, messages.length - 200);
        saveMessages(messages);
    } catch (e) { /* ignore */ }
}

if (usernameForm) {
    usernameForm.addEventListener('submit', connect, true);
}
if (messageForm) {
    messageForm.addEventListener('submit', sendMessage, true);
}

if (leaveBtn) {
    leaveBtn.addEventListener('click', function () {
        if (stompClient) {
            try { stompClient.disconnect(); } catch (e) {}
        }
        // show username page again
        chatPage.classList.add('hidden');
        usernamePage.classList.remove('hidden');
        // clear messages
        messageArea.innerHTML = '';
        nameInput.value = '';
    });
}

// Theme toggle handler
if (themeToggle) {
    themeToggle.addEventListener('click', function () {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        applyTheme(isDark ? 'light' : 'dark');
    });
}

// load saved messages on startup (render but don't send)
document.addEventListener('DOMContentLoaded', function () {
    loadTheme();
    const saved = loadMessages();
    if (saved && saved.length) {
        saved.forEach(m => renderMessage(m, { prepend: false }));
    }
});

// expose for debugging
window.stompClient = () => stompClient;
