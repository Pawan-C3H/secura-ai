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

function setSidebarCollapsed(collapsed) {
    if (window.innerWidth <= 750) {
        sidebar.classList.toggle("mobile-open", !collapsed);
        openButton.style.display = collapsed ? "inline-flex" : "none";
        return;
    }

    sidebar.classList.toggle("collapsed", collapsed);
    openButton.style.display = collapsed ? "inline-flex" : "none";
}

collapseButton.addEventListener("click", () => {
    setSidebarCollapsed(true);
});

openButton.addEventListener("click", () => {
    if (window.innerWidth <= 750) {
        sidebar.classList.toggle("mobile-open");
    } else {
        setSidebarCollapsed(false);
    }
});

window.addEventListener("resize", () => {
    if (window.innerWidth > 750) {
        sidebar.classList.remove("mobile-open");

        openButton.style.display =
            sidebar.classList.contains("collapsed")
                ? "inline-flex"
                : "none";
    } else {
        sidebar.classList.remove("collapsed");
        openButton.style.display = "inline-flex";
    }
});

setSidebarCollapsed(false);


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

let conversations = [];
let currentConversation = [];
let currentConversationId = null;


/* SAVE OR UPDATE CURRENT CHAT */

function saveCurrentConversation() {
    if (currentConversation.length === 0) return;

    if (!currentConversationId) {
        currentConversationId = Date.now();
    }

    const title = currentConversation[0].text
        .replace(/\s+/g, " ")
        .slice(0, 35);

    const existingIndex = conversations.findIndex(
        item => item.id === currentConversationId
    );

    const chatData = {
        id: currentConversationId,
        title: title || "New conversation",
        messages: [...currentConversation]
    };

    if (existingIndex >= 0) {
        conversations[existingIndex] = chatData;
    } else {
        conversations.unshift(chatData);
    }

    renderChatHistory(historySearch.value);
}


/* NEW CHAT */

function startNewChat() {
    saveCurrentConversation();

    currentConversation = [];
    currentConversationId = null;

    conversation.innerHTML = "";
    conversation.classList.remove("active");

    welcomeScreen.style.display = "";
    mainWorkspace.classList.remove("chat-active");

    userInput.value = "";
    resizeInput();

    sendButton.disabled = true;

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
        item.title.toLowerCase().includes(filter.toLowerCase())
    );

    if (filtered.length === 0) {
        chatHistory.innerHTML =
            '<p class="empty-history">Your conversations will appear here</p>';
        return;
    }

    filtered.forEach(item => {
        const row = document.createElement("div");
        row.className = "history-row";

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

    conversations = conversations.filter(item => item.id !== id);

    if (currentConversationId === id) {
        currentConversation = [];
        currentConversationId = null;

        conversation.innerHTML = "";
        conversation.classList.remove("active");

        welcomeScreen.style.display = "";
        mainWorkspace.classList.remove("chat-active");

        userInput.value = "";
        resizeInput();

        sendButton.disabled = true;
    }

    renderChatHistory(historySearch.value);

    showToast("Conversation deleted");
}


/* LOAD CHAT */

function loadConversation(id) {
    const selected = conversations.find(item => item.id === id);

    if (!selected) return;

    currentConversationId = selected.id;
    currentConversation = [...selected.messages];

    conversation.innerHTML = "";
    welcomeScreen.style.display = "none";

    mainWorkspace.classList.add("chat-active");
    conversation.classList.add("active");

    currentConversation.forEach(message => {
        addMessageToScreen(message.role, message.text);
    });

    if (window.innerWidth <= 750) {
        setSidebarCollapsed(true);
    }

    userInput.focus();
}


/* SEARCH */

searchButton.addEventListener("click", () => {
    searchBox.classList.toggle("visible");

    if (searchBox.classList.contains("visible")) {
        historySearch.focus();
    }
});

historySearch.addEventListener("input", () => {
    renderChatHistory(historySearch.value);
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
    content.textContent = text;

    message.appendChild(label);
    message.appendChild(content);

    conversation.appendChild(message);

    conversation.scrollTop = conversation.scrollHeight;

    return message;
}


/* DEMO AI RESPONSE */

function generateDemoResponse(message) {
    const text = message.toLowerCase();

    if (text.includes("nmap")) {
        return `Nmap is a network discovery and security auditing tool

A few useful commands:

1. nmap -sn 192.168.1.0/24
   Discovers active hosts on your local network

2. nmap -sV 192.168.1.10
   Attempts to identify service versions

3. nmap -sC 192.168.1.10
   Runs default NSE scripts

4. nmap -p- 192.168.1.10
   Scans all TCP ports

Only scan systems you own or have explicit permission to test

This is a demonstration response. Real AI integration has not been connected yet`;
    }

    if (text.includes("burp")) {
        return `Burp Suite is a web application security testing platform

Start by understanding these components:

1. Proxy — Intercept and inspect HTTP traffic
2. Repeater — Modify and resend requests
3. Intruder — Automate customized request testing
4. Decoder — Encode and decode data
5. HTTP history — Review captured requests

For practice, use authorized PortSwigger Web Security Academy labs

This is a demonstration response. Real AI integration has not been connected yet`;
    }

    if (text.includes("xss")) {
        return `Cross-Site Scripting (XSS) is a web security vulnerability where an application allows untrusted input to execute as script in another user's browser

Common categories:

1. Reflected XSS
2. Stored XSS
3. DOM-based XSS

Defensive measures include:

- Context-aware output encoding
- Safe DOM APIs
- Input validation
- Content Security Policy

Practice only in your own applications or authorized labs

This is a demonstration response. Real AI integration has not been connected yet`;
    }

    return `I received your question:

"${message}"

SecuraAI's interface is working, but its real AI engine has not been connected yet

The next development stage is to connect the FastAPI backend to a local Ollama model. That will allow SecuraAI to generate real responses instead of these demonstration messages`;
}


/* SEND MESSAGE */

async function sendMessage(text) {
    const messageText = text.trim();

    if (!messageText) return;

    welcomeScreen.style.display = "none";
    mainWorkspace.classList.add("chat-active");

    conversation.classList.add("active");

    const userMessage = {
        role: "user",
        text: messageText
    };

    currentConversation.push(userMessage);
    addMessageToScreen("user", messageText);

    userInput.value = "";
    resizeInput();

    sendButton.disabled = true;

    const loadingMessage = document.createElement("div");
    loadingMessage.className = "message assistant";

    loadingMessage.innerHTML = `
        <div class="message-label">SECURAAI</div>
        <div class="typing-indicator">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;

    conversation.appendChild(loadingMessage);
    conversation.scrollTop = conversation.scrollHeight;

    await sleep(900);

    loadingMessage.remove();

    const responseText = generateDemoResponse(messageText);

    const assistantMessage = {
        role: "assistant",
        text: responseText
    };

    currentConversation.push(assistantMessage);
    addMessageToScreen("assistant", responseText);

    saveCurrentConversation();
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
    sendButton.disabled = !userInput.value.trim();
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

renderChatHistory();
userInput.focus();