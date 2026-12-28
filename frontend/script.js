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
    selected.messages.forEach(message => addMessageToScreen(message.role, message.text));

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


function addMessageToScreen(role, text) {
    const message = document.createElement("div");
    message.className = `message ${role}`;

    const label = document.createElement("div");
    label.className = "message-label";
    label.textContent = role === "user" ? "YOU" : "SECURAAI";

    const content = document.createElement("div");
    content.className = "message-content";

    if (role === "user") {
        // User messages remain plain text.
        content.textContent = text;
    } else {
        // Safely render Markdown in AI responses.
        const markdownHTML = marked.parse(text);

        content.innerHTML = DOMPurify.sanitize(markdownHTML);

        // Add syntax highlighting and copy buttons.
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

    message.appendChild(label);
    message.appendChild(content);

    conversation.appendChild(message);
    conversation.scrollTop = conversation.scrollHeight;

    return message;
}




/* REAL AI RESPONSE */


async function generateAIResponse(message, history = []) {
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
                    history: history
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Backend request failed");
        }

        if (data.status !== "success") {
            throw new Error(data.response || "AI response failed");
        }

        return data.response;

    } catch (error) {
        console.error("SecuraAI API Error:", error);

        throw new Error(
            "Unable to connect to SecuraAI. Check that FastAPI and Ollama are running."
        );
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
        .map(message => ({ role: message.role, content: message.text }));

    chat.messages.push({ role: "user", text: messageText });
    showChatScreen(true);
    addMessageToScreen("user", messageText);
    userInput.value = "";
    resizeInput();
    pendingChats.add(chat.id);
    persistConversations();
    showTyping();
    updateSendButton();

    let reply;
    let failure;

    try {
        reply = await generateAIResponse(messageText, history);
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

        if (isOpen) addMessageToScreen("assistant", reply);
        else showToast(`Reply ready in "${chat.title}"`);
    } else if (isOpen) {
        addMessageToScreen("assistant", `ERROR: ${failure.message}`);
        showToast("AI connection failed. Check the backend.");
    } else {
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
            showToast("Screenshot capture is not implemented yet");
            return;
        }

        showToast(`${tool} is not implemented yet`);
    });
});

fileInput.addEventListener("change", () => {
    const files = Array.from(fileInput.files);

    if (files.length) {
        showToast(`${files.length} file(s) selected`);
    }

    fileInput.value = "";
});


/* SIDEBAR PLACEHOLDERS */

document.querySelectorAll("[data-feature]").forEach(button => {
    button.addEventListener("click", () => {
        showToast(`${button.dataset.feature} is not available yet`);
    });
});

document.getElementById("profile-button").addEventListener("click", () => {
    showToast("Account features will be added later");
});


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