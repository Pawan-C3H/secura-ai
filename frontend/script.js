/* ELEMENTS */

const sidebar = document.getElementById("sidebar");
const collapseButton = document.getElementById("collapse-sidebar");
const openButton = document.getElementById("open-sidebar");

const newChatButton = document.getElementById("new-chat");
const searchButton = document.getElementById("search-chats");
const searchBox = document.getElementById("search-box");
const historySearch = document.getElementById("history-search");
const chatHistory = document.getElementById("chat-history");

const welcomeScreen = document.getElementById("welcome-screen");
const conversation = document.getElementById("conversation");
const mainWorkspace = document.querySelector(".main-workspace");

const chatForm = document.getElementById("chat-form");
const userInput = document.getElementById("user-input");
const sendButton = document.getElementById("send-button");

const toast = document.getElementById("toast");

const attachButton = document.getElementById("attach-button");
const composerMenu = document.getElementById("composer-menu");
const fileInput = document.getElementById("file-input");

const fileChip = document.getElementById("file-chip");
let pendingFile = null;

function setPendingFile(file) {
    pendingFile = file;
    fileChip.hidden = !file;
    fileChip.textContent = file ? `📎 ${file.name}  ×` : "";
}

fileChip.addEventListener("click", () => setPendingFile(null));

const modeChip = document.getElementById("mode-chip");
let mode = null;

function setMode(value) {
    mode = value;
    modeChip.hidden = !value;
    modeChip.textContent = value ? `${{ study: "Study and learn", code: "Code", web: "Search the web" }[value]}  ×` : "";
}

modeChip.addEventListener("click", () => setMode(null));

function toJpeg(source, width, height, max = 1600) {
    const scale = Math.min(1, max / Math.max(width, height));
    const picture = document.createElement("canvas");
    picture.width = width * scale;
    picture.height = height * scale;
    picture.getContext("2d").drawImage(source, 0, 0, picture.width, picture.height);
    return picture.toDataURL("image/jpeg", 0.85).split(",")[1];
}

async function takeScreenshot() {
    let stream;
    try {
        stream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const video = document.createElement("video");
        video.muted = true;
        video.srcObject = stream;
        await video.play();
        await sleep(300);
        setPendingFile({ name: "screenshot.jpg", image: toJpeg(video, video.videoWidth, video.videoHeight), thumb: toJpeg(video, video.videoWidth, video.videoHeight, 240) });
        showToast("Screenshot attached. Type your question.");
    } catch (error) {
        console.error(error);
        showToast("Screenshot cancelled or not supported.");
    } finally {
        stream?.getTracks().forEach(track => track.stop());
    }
}


/* HELPERS */

function sleep(milliseconds) {
    return new Promise(resolve => setTimeout(resolve, milliseconds));
}

let toastTimeout;

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("visible");

    clearTimeout(toastTimeout);

    toastTimeout = setTimeout(() => {
        toast.classList.remove("visible");
    }, 2500);
}


/* SIDEBAR */

function isMobile() {
    return window.innerWidth <= 750;
}

function setSidebarCollapsed(collapsed) {
    sidebar.classList.toggle("collapsed", collapsed && !isMobile());
    sidebar.classList.toggle("mobile-open", !collapsed && isMobile());
    openButton.style.display = collapsed || isMobile() ? "inline-flex" : "none";

    if (collapsed) closeSearch();
}

collapseButton.addEventListener("click", () => setSidebarCollapsed(true));

openButton.addEventListener("click", () => {
    setSidebarCollapsed(sidebar.classList.contains("mobile-open"));
});

mainWorkspace.addEventListener("click", event => {
    if (sidebar.classList.contains("mobile-open") && !event.target.closest("#open-sidebar")) {
        setSidebarCollapsed(true);
    }
});

let wasMobile = isMobile();

window.addEventListener("resize", () => {
    if (isMobile() !== wasMobile) {
        wasMobile = isMobile();
        setSidebarCollapsed(wasMobile);
    }
});


/* WELCOME HEADING TYPING */

const welcomeHeading = document.querySelector(".signal-heading");
const firstLine = document.getElementById("type-line-one");
const secondLine = document.getElementById("type-line-two");

const welcomeLines = [firstLine, secondLine];

async function typeWelcomeHeading() {
    if (!firstLine || !secondLine) return;

    for (const line of welcomeLines) {
        const text = line.dataset.text;

        line.classList.add("typing");

        for (const character of text) {
            line.textContent += character;
            await sleep(55);
        }

        line.classList.remove("typing");
        await sleep(250);
    }

    startCyberGlitch();
}


/* CYBER GLITCH */

function startCyberGlitch() {
    if (!welcomeHeading) return;

    triggerCyberGlitch();

    setInterval(() => {
        triggerCyberGlitch();
    }, 5000);
}

function triggerCyberGlitch() {
    if (!welcomeHeading) return;

    welcomeHeading.classList.remove("glitch-active");

    void welcomeHeading.offsetWidth;

    welcomeHeading.classList.add("glitch-active");

    setTimeout(() => {
        welcomeHeading.classList.remove("glitch-active");
    }, 700);
}

typeWelcomeHeading();


/* NETWORK BACKGROUND */

const canvas = document.getElementById("network-bg");
const ctx = canvas.getContext("2d");

let particles = [];
let width = 0;
let height = 0;
let animationFrame;

function resizeCanvas() {
    const workspace = document.querySelector(".main-workspace");
    const rect = workspace.getBoundingClientRect();

    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    width = rect.width;
    height = rect.height;

    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;

    canvas.style.width = width + "px";
    canvas.style.height = height + "px";

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    createParticles();
}

function createParticles() {
    particles = [];

    const count = Math.min(
        90,
        Math.floor((width * height) / 14000)
    );

    for (let i = 0; i < count; i++) {
        particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: (Math.random() - 0.5) * 0.35,
            radius: Math.random() * 1.8 + 0.5
        });
    }
}

function drawGrid() {
    const gridSize = 55;

    ctx.strokeStyle = "rgba(75, 170, 130, 0.035)";
    ctx.lineWidth = 1;

    for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
    }

    for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
    }
}

function drawParticles() {
    for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < 0 || particle.x > width) {
            particle.vx *= -1;
        }

        if (particle.y < 0 || particle.y > height) {
            particle.vy *= -1;
        }

        ctx.beginPath();

        ctx.arc(
            particle.x,
            particle.y,
            particle.radius,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "rgba(76, 235, 163, 0.75)";
        ctx.fill();
    }
}

function drawConnections() {
    const maxDistance = 125;

    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const first = particles[i];
            const second = particles[j];

            const dx = first.x - second.x;
            const dy = first.y - second.y;

            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < maxDistance) {
                const opacity =
                    0.13 * (1 - distance / maxDistance);

                ctx.beginPath();
                ctx.moveTo(first.x, first.y);
                ctx.lineTo(second.x, second.y);

                ctx.strokeStyle =
                    `rgba(76, 235, 163, ${opacity})`;

                ctx.lineWidth = 0.7;
                ctx.stroke();
            }
        }
    }
}

function animateBackground() {
    ctx.clearRect(0, 0, width, height);

    drawGrid();
    drawConnections();
    drawParticles();

    animationFrame = requestAnimationFrame(animateBackground);
}

resizeCanvas();
animateBackground();

window.addEventListener("resize", () => {
    cancelAnimationFrame(animationFrame);
    resizeCanvas();
    animateBackground();
});


/* CHAT STATE */

const STORAGE_KEY = "securaAI_conversations";

function loadSavedConversations() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (!saved) return [];

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) return [];

        return parsed.filter(chat =>
            chat &&
            typeof chat.id === "number" &&
            typeof chat.title === "string" &&
            Array.isArray(chat.messages)
        );

    } catch (error) {
        console.error("Unable to load saved conversations:", error);
        return [];
    }
}

let conversations = loadSavedConversations();
let currentConversation = [];
let currentConversationId = null;

/* CHAT STATE HELPERS */

const pendingChats = new Set();

function persistConversations() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
    } catch (error) {
        console.error("Unable to save conversations:", error);
        showToast("Unable to save chat history in this browser.");
    }

    renderChatHistory(historySearch.value);
}

function updateSendButton() {
    sendButton.disabled = !userInput.value.trim() || pendingChats.has(currentConversationId);
}

function showChatScreen(isChat) {
    welcomeScreen.style.display = isChat ? "none" : "";
    mainWorkspace.classList.toggle("chat-active", isChat);
    conversation.classList.toggle("active", isChat);
}

function showTyping() {
    const typing = document.createElement("div");
    typing.className = "message assistant typing-message";
    typing.innerHTML = '<div class="message-label">SECURAAI</div><div class="typing-indicator"><span></span><span></span><span></span></div>';
    conversation.appendChild(typing);
    conversation.scrollTop = conversation.scrollHeight;
}


/* NEW CHAT */

function startNewChat() {
    currentConversation = [];
    currentConversationId = null;
    setPendingFile(null);
    setMode(null);
    conversation.innerHTML = "";
    showChatScreen(false);
    userInput.value = "";
    resizeInput();
    updateSendButton();
    composerMenu.classList.remove("visible");
    attachButton.setAttribute("aria-expanded", "false");
    renderChatHistory(historySearch.value);
    userInput.focus();
}


newChatButton.addEventListener("click", () => {
    startNewChat();

    if (window.innerWidth <= 750) {
        setSidebarCollapsed(true);
    }
});


/* CHAT HISTORY */

function renderChatHistory(filter = "") {
    chatHistory.innerHTML = "";

    const filtered = conversations.filter(item =>
        item.title.toLowerCase().includes(filter.trim().toLowerCase()) ||
        item.messages.some(message => message.text.toLowerCase().includes(filter.trim().toLowerCase()))
    );

    if (filtered.length === 0) {
        chatHistory.innerHTML =
            `<p class="empty-history">${filter.trim() ? "No chats match your search" : "Your conversations will appear here"}</p>`;
        return;
    }

    filtered.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-row";
        row.classList.toggle("active", item.id === currentConversationId);

        const chatButton = document.createElement("button");
        chatButton.className = "history-item";
        chatButton.textContent = item.title;
        chatButton.title = item.title;

        chatButton.addEventListener("click", () => {
            loadConversation(item.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-chat-button";
        deleteButton.type = "button";
        deleteButton.textContent = "×";
        deleteButton.title = "Delete conversation";
        deleteButton.setAttribute("aria-label", `Delete ${item.title}`);

        deleteButton.addEventListener("click", event => {
            event.stopPropagation();
            deleteConversation(item.id);
        });

        row.appendChild(chatButton);
        row.appendChild(deleteButton);

        chatHistory.appendChild(row);
    });
}


/* DELETE CHAT */


function deleteConversation(id) {
    const chatToDelete = conversations.find(item => item.id === id);

    if (!chatToDelete) return;
    if (!confirm(`Delete "${chatToDelete.title}"? This cannot be undone.`)) return;

    conversations = conversations.filter(item => item.id !== id);

    try {
        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(conversations)
        );
    } catch (error) {
        console.error("Unable to update saved conversations:", error);
        showToast("Unable to update saved chat history.");
        return;
    }

    if (currentConversationId === id) startNewChat();

    renderChatHistory(historySearch.value);

    showToast("Conversation deleted");
}



/* LOAD CHAT */

function loadConversation(id) {
    const selected = conversations.find(item => item.id === id);

    if (!selected) return;

    currentConversationId = id;
    currentConversation = selected.messages;
    conversation.innerHTML = "";
    showChatScreen(true);
   selected.messages.forEach(message =>
    addMessageToScreen(message.role, message.text, message.mode)
);

    if (pendingChats.has(id)) showTyping();

    updateSendButton();
    renderChatHistory(historySearch.value);

    if (isMobile()) setSidebarCollapsed(true);

    userInput.focus();
}


/* SEARCH */

function closeSearch() {
    searchBox.classList.remove("visible");
    historySearch.value = "";
    renderChatHistory();
}

searchButton.addEventListener("click", () => {
    if (searchBox.classList.contains("visible")) {
        closeSearch();
        return;
    }

    if (sidebar.classList.contains("collapsed")) setSidebarCollapsed(false);

    searchBox.classList.add("visible");
    historySearch.focus();
});

historySearch.addEventListener("input", () => renderChatHistory(historySearch.value));

historySearch.addEventListener("keydown", event => {
    if (event.key === "Escape") closeSearch();
});


/* MESSAGE RENDERING */



function renderAssistantContent(content, text) {
    const markdownHTML = marked.parse(text);

    content.innerHTML = DOMPurify.sanitize(markdownHTML);

    const codeBlocks = content.querySelectorAll("pre code");

    codeBlocks.forEach(code => {
        const pre = code.parentElement;

        const wrapper = document.createElement("div");
        wrapper.className = "code-block-wrapper";

        const header = document.createElement("div");
        header.className = "code-block-header";

        const language = document.createElement("span");
        language.className = "code-language";

        const match = code.className.match(/language-(\w+)/);
        language.textContent = match ? match[1].toUpperCase() : "CODE";

        const copyButton = document.createElement("button");
        copyButton.className = "copy-code-button";
        copyButton.type = "button";
        copyButton.textContent = "Copy";

        copyButton.addEventListener("click", async () => {
            try {
                await navigator.clipboard.writeText(code.textContent);
                copyButton.textContent = "Copied";
                showToast("Code copied to clipboard.");

                setTimeout(() => {
                    copyButton.textContent = "Copy";
                }, 2000);
            } catch (error) {
                console.error("Clipboard error:", error);
                showToast("Unable to copy code.");
            }
        });

        header.appendChild(language);
        header.appendChild(copyButton);

        wrapper.appendChild(header);

        const parent = pre.parentNode;
        parent.replaceChild(wrapper, pre);

        wrapper.appendChild(pre);

        if (window.hljs) {
            hljs.highlightElement(code);
        }
    });
}


function addMessageToScreen(role, text, messageMode = null) {
    const message = document.createElement("div");
    message.className = `message ${role}`;

    const label = document.createElement("div");
    label.className = "message-label";
    label.textContent = role === "user" ? "YOU" : "SECURAAI";

    const content = document.createElement("div");
    content.className = "message-content";

    if (role === "user") {
        if (messageMode) {
            const modeLabel = document.createElement("div");

            modeLabel.textContent = {
                study: "STUDY AND LEARN",
                code: "CODE",
                web: "SEARCH THE WEB"
            }[messageMode] || "";

            modeLabel.style.cssText =
                "font-size:11px;font-weight:700;letter-spacing:1px;color:#42e6a4;margin-bottom:8px;";

            if (modeLabel.textContent) {
                content.appendChild(modeLabel);
            }
        }

        const messageText = document.createElement("div");
        messageText.textContent = text;
        content.appendChild(messageText);

    } else {
        renderAssistantContent(content, text);
    }

    message.appendChild(label);
    message.appendChild(content);

    conversation.appendChild(message);
    conversation.scrollTop = conversation.scrollHeight;

    return message;
}



/* REAL AI RESPONSE */



async function generateAIResponse(message, history = [], extra = {}, onChunk = null) {
    try {
        const response = await fetch(
            "http://127.0.0.1:8000/api/chat",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    message: message,
                    history: history,
                    ...extra
                })
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(
                `Backend error ${response.status}: ${errorText}`
            );
        }

        if (!response.body) {
            throw new Error("Streaming is not supported by this browser.");
        }

        const reader = response.body.getReader();
        const decoder = new TextDecoder();

        let buffer = "";
        let fullResponse = "";
        let completed = false;

        function processEvent(eventText) {
            const lines = eventText.split("\n");

            for (const line of lines) {
                if (!line.startsWith("data:")) continue;

                const rawData = line.slice(5).trim();
                if (!rawData) continue;

                const event = JSON.parse(rawData);

                if (event.type === "token") {
                    fullResponse += event.content;

                    if (onChunk) {
                        onChunk(event.content);
                    }
                }

                if (event.type === "done") {
                    completed = true;
                }

                if (event.type === "error") {
                    throw new Error(event.message || "Streaming failed.");
                }
            }
        }

        while (true) {
            const { value, done } = await reader.read();

            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            buffer = buffer.replace(/\r\n/g, "\n");

            const events = buffer.split("\n\n");
            buffer = events.pop();

            for (const eventText of events) {
                processEvent(eventText);
            }
        }

        buffer += decoder.decode();

        if (buffer.trim()) {
            processEvent(buffer);
        }

        if (!completed) {
            throw new Error("The response stream ended unexpectedly.");
        }

        if (!fullResponse) {
            throw new Error("The model returned an empty answer.");
        }

        return fullResponse;

    } catch (error) {
        console.error("SecuraAI API Error:", error);

        if (error instanceof TypeError) {
            throw new Error(
                "Unable to connect to SecuraAI. Check that FastAPI is running."
            );
        }

        throw error;
    }
}



/* SEND MESSAGE */

async function sendMessage(text) {
    const messageText = text.trim();

    if (!messageText) return;

    if (pendingChats.has(currentConversationId)) {
        showToast("Wait for the current reply first.");
        return;
    }

    let chat = conversations.find(item => item.id === currentConversationId);

    if (!chat) {
        chat = { id: Date.now(), title: messageText.replace(/\s+/g, " ").slice(0, 35), messages: [] };
        conversations.unshift(chat);
        currentConversationId = chat.id;
    }

    currentConversation = chat.messages;

    const history = chat.messages
        .slice(-20)
        .map(message => ({ role: message.role, content: message.context || message.text }));

  const selectedMode = mode;

const extra = {
    mode: selectedMode === "web" ? null : selectedMode,
    search: selectedMode === "web" ? messageText.slice(0, 300) : null,
    images: pendingFile?.image ? [pendingFile.image] : []
};

setMode(null);

const userMessage = {
    role: "user",
    text: messageText,
    mode: selectedMode
};

    if (pendingFile) {
        userMessage.text = `📎 ${pendingFile.name}\n${messageText}`;
        if (pendingFile.content) userMessage.context =
            `Attached file "${pendingFile.name}":\n---\n${pendingFile.content}\n---\n\n${messageText}`;
        if (pendingFile.thumb) userMessage.thumb = pendingFile.thumb;
        setPendingFile(null);
    }

    chat.messages.push(userMessage);
    showChatScreen(true);
    addMessageToScreen("user", userMessage.text, userMessage.mode);
    userInput.value = "";
    resizeInput();
    pendingChats.add(chat.id);

    persistConversations();
    showTyping();
    updateSendButton();

    let reply;
    let failure;
    let streamingMessage = null;
    let streamedText = "";

    try {
        reply = await generateAIResponse(
            userMessage.context || messageText,
            history,
            extra,
(chunk) => {
    streamedText += chunk;

    if (currentConversationId === chat.id) {
        if (!streamingMessage) {
            streamingMessage = addMessageToScreen("assistant", "");
        }

        const content = streamingMessage.querySelector(".message-content");

        if (content) {
            renderAssistantContent(content, streamedText);
            conversation.scrollTop = conversation.scrollHeight;
        }
    }
}

        );

        if (!reply) throw new Error("The model returned an empty answer.");

    } catch (error) {
        failure = error;
    }

    pendingChats.delete(chat.id);


    // The chat may have been deleted while waiting.
    if (!conversations.includes(chat)) return;

    const isOpen = currentConversationId === chat.id;

    if (isOpen) conversation.querySelector(".typing-message")?.remove();



if (!failure) {
    chat.messages.push({ role: "assistant", text: reply });
    persistConversations();

    if (isOpen) {
        if (streamingMessage) {
            const content = streamingMessage.querySelector(".message-content");

            if (content) {
                renderAssistantContent(content, reply);
            }
        } else {
            addMessageToScreen("assistant", reply);
        }
    } else {
        showToast(`Reply ready in "${chat.title}"`);
    }
}
 else if (isOpen) {
    streamingMessage?.remove();
    addMessageToScreen("assistant", `ERROR: ${failure.message}`);
    showToast("AI connection failed. Check the backend.");
} else {
    streamingMessage?.remove();
    showToast(`The reply in "${chat.title}" failed.`);
}


    updateSendButton();
}


/* FORM SUBMISSION */

chatForm.addEventListener("submit", async event => {
    event.preventDefault();
    await sendMessage(userInput.value);
});


/* INPUT HANDLING */

function resizeInput() {
    userInput.style.height = "auto";

    userInput.style.height =
        Math.min(userInput.scrollHeight, 180) + "px";
}

userInput.addEventListener("input", () => {
    resizeInput();
    updateSendButton();
});

userInput.addEventListener("keydown", event => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();

        if (userInput.value.trim()) {
            chatForm.requestSubmit();
        }
    }
});


/* SUGGESTION BUTTONS */

document.querySelectorAll(".suggestion-card").forEach(button => {
    button.addEventListener("click", () => {
        userInput.value = button.dataset.prompt;

        resizeInput();
        sendButton.disabled = false;

        chatForm.requestSubmit();
    });
});


/* COMPOSER TOOLS MENU */

attachButton.addEventListener("click", event => {
    event.stopPropagation();

    const isOpen = composerMenu.classList.toggle("visible");

    attachButton.setAttribute("aria-expanded", isOpen);
});

document.addEventListener("click", event => {
    if (!event.target.closest(".composer-plus-wrapper")) {
        composerMenu.classList.remove("visible");
        attachButton.setAttribute("aria-expanded", "false");
    }
});

composerMenu.querySelectorAll("[data-tool]").forEach(button => {
    button.addEventListener("click", () => {
        const tool = button.dataset.tool;

        composerMenu.classList.remove("visible");
        attachButton.setAttribute("aria-expanded", "false");

        if (tool === "Upload files") {
            fileInput.removeAttribute("accept");
            fileInput.click();
            return;
        }

        if (tool === "Add photos") {
            fileInput.setAttribute("accept", "image/*");
            fileInput.click();
            return;
        }

        if (tool === "Take screenshot") {
            takeScreenshot();
            return;
        }

        setMode({ "Study and learn": "study", "Code": "code", "Search the web": "web" }[tool]);
    });
});

fileInput.addEventListener("change", async () => {
    const file = fileInput.files[0];
    fileInput.value = "";
    if (!file) return;

    if (file.type.startsWith("image/")) {
        try {
            const bitmap = await createImageBitmap(file);
            setPendingFile({ name: file.name, image: toJpeg(bitmap, bitmap.width, bitmap.height), thumb: toJpeg(bitmap, bitmap.width, bitmap.height, 240) });
            showToast("Photo attached. Type your question.");
        } catch (error) {
            showToast("Could not read this image.");
        }
        return;
    }

    showToast(`Reading ${file.name}…`);

    const form = new FormData();
    form.append("file", file);

    try {
        const response = await fetch("http://127.0.0.1:8000/api/upload", {
            method: "POST",
            body: form
        });
        const data = await response.json();

        if (!response.ok) throw new Error(data.detail || "Upload failed.");

        setPendingFile({ name: data.filename, content: data.content });
        showToast(data.truncated
            ? "Attached. It's long, so only the first part will be read."
            : "Attached. Type your question and send.");
        userInput.focus();
    } catch (error) {
        console.error("Upload error:", error);
        showToast(error instanceof TypeError ? "The backend is not running." : error.message);
    }
});


/* SIDEBAR PANELS */

const panel = document.getElementById("panel");
const panelBody = document.getElementById("panel-body");
const PROJECTS_KEY = "securaAI_projects";

function el(tag, text, onClick) {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (onClick) {
        node.type = "button";
        node.addEventListener("click", onClick);
    }
    return node;
}

function card(...children) {
    const box = el("div");
    box.className = "panel-card";
    box.append(...children);
    panelBody.append(box);
}

function openChat(id) {
    panel.close();
    loadConversation(id);
}

function getProjects() {
    try { return JSON.parse(localStorage.getItem(PROJECTS_KEY)) || []; }
    catch { return []; }
}

function saveProjects(list) {
    try { localStorage.setItem(PROJECTS_KEY, JSON.stringify(list)); }
    catch { alert("Unable to save projects."); }
}

function download(name, text) {
    const link = el("a");
    link.href = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

const views = {
    Images() {
        conversations.forEach(chat => chat.messages.filter(m => m.thumb).forEach(m => {
            const image = el("img");
            image.src = `data:image/jpeg;base64,${m.thumb}`;
            image.alt = chat.title;
            card(image, el("button", chat.title, () => openChat(chat.id)));
        }));
        card(el("button", "Add a photo", () => {
            panel.close();
            fileInput.setAttribute("accept", "image/*");
            fileInput.click();
        }));
    },

    Projects() {
        const current = conversations.find(c => c.id === currentConversationId);
        card(el("button", "New project", () => {
            const name = prompt("Project name")?.trim();
            if (name && !getProjects().includes(name)) saveProjects([...getProjects(), name]);
            show("Projects");
        }), el("p", current ? "You can add the open chat to a project." : "Open a chat to add it to a project."));

        getProjects().forEach(name => {
            const items = [el("h3", name)];
            conversations.filter(c => c.project === name)
                .forEach(c => items.push(el("button", c.title, () => openChat(c.id))));
            if (current && current.project !== name) {
                items.push(el("button", "Add current chat", () => {
                    current.project = name;
                    persistConversations();
                    show("Projects");
                }));
            }
            items.push(el("button", "Delete project", () => {
                if (!confirm(`Delete project "${name}"? Its chats are kept.`)) return;
                conversations.forEach(c => { if (c.project === name) delete c.project; });
                persistConversations();
                saveProjects(getProjects().filter(p => p !== name));
                show("Projects");
            }));
            card(...items);
        });
    },

    Artifacts() {
        const extensions = { python: "py", bash: "sh", javascript: "js", powershell: "ps1" };
        conversations.forEach(chat => chat.messages.filter(m => m.role === "assistant").forEach(m => {
            for (const [, lang, code] of m.text.matchAll(/```([\w+-]*)[^\n]*\n([\s\S]*?)```/g)) {
                card(
                    el("h3", chat.title),
                    el("pre", code),
                    el("button", "Copy", event => {
                        const button = event.target;
                        navigator.clipboard.writeText(code).then(() => button.textContent = "Copied");
                    }),
                    el("button", "Download", () => download(`snippet.${extensions[lang] || lang || "txt"}`, code)),
                    el("button", "Open chat", () => openChat(chat.id))
                );
            }
        }));
        if (!panelBody.children.length) card(el("p", "Code from replies will appear here."));
    },

    Workspace() {
        card(
            el("button", "Export chats", () => download("securaai-chats.json", JSON.stringify(conversations, null, 2))),
            el("button", "Switch theme", () => toggleTheme()),
            el("button", "Delete all chats", () => {
                if (!confirm("Delete all chats? This cannot be undone.")) return;
                conversations = [];
                pendingChats.clear();
                persistConversations();
                startNewChat();
                panel.close();
            })
        );
    }
};

function show(name) {
    panelBody.innerHTML = "";
    document.getElementById("panel-title").textContent = name;
    views[name]();
    if (!panel.open) panel.showModal();
}

document.querySelectorAll("[data-feature]").forEach(button => {
    button.addEventListener("click", () => {
        if (isMobile()) setSidebarCollapsed(true);

        if (button.dataset.feature === "Code") {
            startNewChat();
            setMode("code");
            showToast("Code mode is on.");
        } else {
            show(button.dataset.feature);
        }
    });
});

document.getElementById("profile-button").addEventListener("click", () => show("Workspace"));


/* INITIAL STATE */

setSidebarCollapsed(isMobile());
renderChatHistory();
userInput.focus();

/* MODEL CARD: real model name and Ollama status */
async function updateModelCard() {
    let info = {};

    try {
        info = await (await fetch("http://127.0.0.1:8000/api/model")).json();
    } catch (error) {
        console.warn("Backend not reachable:", error);
    }

    const labels = { ready: "Ready", model_missing: "Model not installed", offline: "Ollama not running" };
    const status = document.getElementById("model-status");

    document.getElementById("model-name").textContent = info.model || "Unknown model";
    status.textContent = "● " + (labels[info.status] || "Backend offline");
    status.classList.toggle("off", info.status !== "ready");
}

updateModelCard();
setInterval(updateModelCard, 15000);

// Scroll the chat from the top bar and beside the input box
mainWorkspace.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.target.closest(".conversation, .composer-menu")) return;
    if (event.target === userInput && userInput.scrollHeight > userInput.clientHeight) return;
    conversation.scrollTop += event.deltaY;
}, { passive: true });