const STORAGE_KEY = "gemma-personal-conversations-v1";
const THEME_KEY = "gemma-personal-theme";
const API_BASE_URL_KEY = "kairo-api-base-url";

function getApiBaseUrl() {
    const metaElement = document.querySelector('meta[name="kairo-api-base-url"]');
    const configuredMetaUrl = metaElement?.content.trim();
    const localOverride = localStorage.getItem(API_BASE_URL_KEY)?.trim();
    const globalOverride = typeof window.KAIRO_API_BASE_URL === "string"
        ? window.KAIRO_API_BASE_URL.trim()
        : "";
    const configuredUrl =
        globalOverride ||
        (configuredMetaUrl && !configuredMetaUrl.includes("YOUR_BACKEND_URL")
            ? configuredMetaUrl
            : "") ||
        localOverride ||
        "";

    if (configuredUrl) {
        try {
            const url = new URL(configuredUrl, window.location.href);
            if (url.protocol !== "http:" && url.protocol !== "https:") {
                throw new Error("Invalid protocol");
            }
            return url.href.replace(/\/+$/, "");
        } catch {
            throw new Error("The configured backend URL is invalid. Set the Kairo API base URL to the public Express backend URL.");
        }
    }

    const isLocalhost = ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
    if (isLocalhost) return "";

    throw new Error("The backend URL is not configured. Set Kairo's API base URL to your separately hosted Express backend.");
}

function getChatUrl() {
    const baseUrl = getApiBaseUrl();
    return baseUrl ? `${baseUrl}/chat` : "/chat";
}

const elements = {
    appShell: document.getElementById("appShell"),
    sidebar: document.getElementById("sidebar"),
    sidebarToggle: document.getElementById("sidebarToggle"),
    mobileMenu: document.getElementById("mobileMenu"),
    sidebarBackdrop: document.getElementById("sidebarBackdrop"),
    newChatButton: document.getElementById("newChatButton"),
    newChatBrand: document.getElementById("newChatBrand"),
    clearAllButton: document.getElementById("clearAllButton"),
    conversationSearch: document.getElementById("conversationSearch"),
    conversationList: document.getElementById("conversationList"),
    chatScroll: document.getElementById("chatScroll"),
    welcome: document.getElementById("welcome"),
    messages: document.getElementById("messages"),
    chatForm: document.getElementById("chatForm"),
    messageInput: document.getElementById("messageInput"),
    sendButton: document.getElementById("sendButton"),
    themeToggle: document.getElementById("themeToggle"),
    settingsButton: document.getElementById("settingsButton"),
    settingsModal: document.getElementById("settingsModal"),
    closeSettings: document.getElementById("closeSettings"),
    themeSelect: document.getElementById("themeSelect"),
    themeSelectLabel: document.getElementById("themeSelectLabel")
};

let conversations = loadConversations();
let activeConversationId = conversations[0]?.id || null;
let isGenerating = false;

function createId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadConversations() {
    try {
        const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(stored) ? stored : [];
    } catch {
        return [];
    }
}

function saveConversations() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(conversations));
}

function getActiveConversation() {
    return conversations.find((conversation) => conversation.id === activeConversationId) || null;
}

function createConversation(firstMessage = "") {
    const conversation = {
        id: createId(),
        title: firstMessage ? makeTitle(firstMessage) : "New conversation",
        messages: [],
        updatedAt: Date.now()
    };
    conversations.unshift(conversation);
    activeConversationId = conversation.id;
    saveConversations();
    renderConversationList();
    return conversation;
}

function makeTitle(text) {
    const clean = text.replace(/\s+/g, " ").trim();
    return clean.length > 34 ? `${clean.slice(0, 34)}…` : clean;
}

function deleteConversation(id) {
    conversations = conversations.filter((conversation) => conversation.id !== id);
    if (activeConversationId === id) {
        activeConversationId = conversations[0]?.id || null;
    }
    saveConversations();
    renderConversationList();
    renderMessages();
}

function renderConversationList() {
    const query = elements.conversationSearch.value.trim().toLowerCase();
    const visible = conversations
        .slice()
        .sort((a, b) => b.updatedAt - a.updatedAt)
        .filter((conversation) => conversation.title.toLowerCase().includes(query));

    elements.conversationList.replaceChildren();

    for (const conversation of visible) {
        const item = document.createElement("div");
        item.className = "conversation-item";
        if (conversation.id === activeConversationId) item.classList.add("active");

        const openButton = document.createElement("button");
        openButton.className = "conversation-open";
        openButton.type = "button";
        openButton.textContent = conversation.title;
        openButton.addEventListener("click", () => {
            activeConversationId = conversation.id;
            renderConversationList();
            renderMessages();
            closeMobileSidebar();
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "conversation-delete";
        deleteButton.type = "button";
        deleteButton.title = "Delete conversation";
        deleteButton.setAttribute("aria-label", `Delete ${conversation.title}`);
        deleteButton.innerHTML = '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M8 7l1 13h6l1-13M10 11v5M14 11v5"/></svg>';
        deleteButton.addEventListener("click", () => deleteConversation(conversation.id));

        item.append(openButton, deleteButton);
        elements.conversationList.append(item);
    }
}

function escapeHtml(text) {
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function highlightCode(code, language) {
    const escaped = escapeHtml(code);
    const highlightedLanguages = ["js", "javascript", "ts", "typescript", "jsx", "tsx", "json", "py", "python", "html", "css", "java", "c", "cpp", "go", "rust", "bash", "shell"];
    if (!highlightedLanguages.includes(language)) return escaped;

    const keywords = "function|const|let|var|return|if|else|for|while|class|new|import|from|export|def|async|await|in|of|try|catch|throw|public|private|static|void|int|string|bool|fn|use|package";
    const tokenPattern = new RegExp(`(\\/\\/.*?$|#.*?$|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\\\\\`])*\`|\\b(?:${keywords})\\b|\\b\\d+(?:\\.\\d+)?\\b)`, "gm");

    return escaped.replace(tokenPattern, (token) => {
        if (token.startsWith("//") || token.startsWith("#")) {
            return `<span class="token-comment">${token}</span>`;
        }
        if (/^["'`]/.test(token)) {
            return `<span class="token-string">${token}</span>`;
        }
        if (/^\d/.test(token)) {
            return `<span class="token-number">${token}</span>`;
        }
        return `<span class="token-keyword">${token}</span>`;
    });
}

function renderInline(text) {
    let html = escapeHtml(text);
    html = html.replace(/`([^`]+)`/g, "<code>$1</code>");
    html = html.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    html = html.replace(/__([^_]+)__/g, "<strong>$1</strong>");
    html = html.replace(/\*([^*]+)\*/g, "<em>$1</em>");
    return html;
}

function renderMarkdown(markdown) {
    if (!markdown) return "";

    const parts = [];
    const codeFence = /```([\w-]*)\n?([\s\S]*?)```/g;
    let lastIndex = 0;
    let match;

    while ((match = codeFence.exec(markdown)) !== null) {
        parts.push(renderMarkdownText(markdown.slice(lastIndex, match.index)));
        const language = (match[1] || "text").toLowerCase();
        const code = match[2].replace(/\n$/, "");
        const block = document.createElement("div");
        block.className = "code-block";
        block.innerHTML = `
            <div class="code-header">
                <span>${escapeHtml(language)}</span>
                <button class="code-copy" type="button">Copy</button>
            </div>
            <pre><code>${highlightCode(code, language)}</code></pre>
        `;
        block.querySelector(".code-copy").addEventListener("click", async (event) => {
            await copyText(code);
            event.currentTarget.textContent = "Copied";
            setTimeout(() => { event.currentTarget.textContent = "Copy"; }, 1400);
        });
        parts.push(block.outerHTML);
        lastIndex = codeFence.lastIndex;
    }
    parts.push(renderMarkdownText(markdown.slice(lastIndex)));

    return parts.join("");
}

function renderMarkdownText(text) {
    const lines = text.replace(/\r/g, "").split("\n");
    let html = "";
    let listType = null;
    let paragraph = [];

    const flushParagraph = () => {
        if (paragraph.length) {
            html += `<p>${renderInline(paragraph.join(" "))}</p>`;
            paragraph = [];
        }
    };

    const closeList = () => {
        if (listType) {
            html += `</${listType}>`;
            listType = null;
        }
    };

    for (const line of lines) {
        if (!line.trim()) {
            flushParagraph();
            closeList();
            continue;
        }

        const heading = line.match(/^(#{1,3})\s+(.+)$/);
        if (heading) {
            flushParagraph();
            closeList();
            const level = heading[1].length;
            html += `<h${level}>${renderInline(heading[2])}</h${level}>`;
            continue;
        }

        const unordered = line.match(/^[-*]\s+(.+)$/);
        const ordered = line.match(/^\d+\.\s+(.+)$/);
        if (unordered || ordered) {
            flushParagraph();
            const nextType = unordered ? "ul" : "ol";
            if (listType !== nextType) {
                closeList();
                html += `<${nextType}>`;
                listType = nextType;
            }
            html += `<li>${renderInline((unordered || ordered)[1])}</li>`;
            continue;
        }

        closeList();
        paragraph.push(line.trim());
    }

    flushParagraph();
    closeList();
    return html;
}

function createMessageElement(role, content, options = {}) {
    const message = document.createElement("article");
    message.className = `message ${role}`;

    const avatar = document.createElement("div");
    avatar.className = "avatar";
    avatar.textContent = role === "user" ? "Y" : "G";

    const body = document.createElement("div");
    body.className = "message-body";

    const meta = document.createElement("div");
    meta.className = "message-meta";
    meta.textContent = role === "user" ? "You" : "Gemma";

    const contentElement = document.createElement("div");
    contentElement.className = "message-content";
    contentElement.innerHTML = role === "assistant" ? renderMarkdown(content) : escapeHtml(content).replace(/\n/g, "<br>");

    body.append(meta, contentElement);

    if (role === "assistant" && content && !options.loading) {
        const actions = document.createElement("div");
        actions.className = "message-actions";
        const copyButton = document.createElement("button");
        copyButton.className = "copy-button";
        copyButton.type = "button";
        copyButton.innerHTML = '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V5H5v11h3"/></svg><span>Copy</span>';
        copyButton.addEventListener("click", async () => {
            await copyText(content);
            copyButton.querySelector("span").textContent = "Copied";
            setTimeout(() => { copyButton.querySelector("span").textContent = "Copy"; }, 1400);
        });
        actions.append(copyButton);
        body.append(actions);
    }

    message.append(avatar, body);
    return message;
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
    } catch {
        const textarea = document.createElement("textarea");
        textarea.value = text;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";
        document.body.append(textarea);
        textarea.select();
        document.execCommand("copy");
        textarea.remove();
    }
}

function renderMessages() {
    elements.messages.replaceChildren();
    const conversation = getActiveConversation();
    const hasMessages = Boolean(conversation?.messages.length);
    elements.welcome.hidden = hasMessages;

    if (!conversation) return;
    for (const message of conversation.messages) {
        elements.messages.append(createMessageElement(message.role, message.content));
    }
    requestAnimationFrame(() => {
        elements.chatScroll.scrollTop = elements.chatScroll.scrollHeight;
    });
}

function setGenerating(value) {
    isGenerating = value;
    elements.sendButton.disabled = value || !elements.messageInput.value.trim();
    elements.messageInput.disabled = false;
}

function resizeTextarea() {
    elements.messageInput.style.height = "38px";
    elements.messageInput.style.height = `${Math.min(elements.messageInput.scrollHeight, 160)}px`;
    elements.sendButton.disabled = isGenerating || !elements.messageInput.value.trim();
}

async function sendMessage() {
    if (isGenerating) return;
    const message = elements.messageInput.value.trim();
    if (!message) return;

    let conversation = getActiveConversation();
    if (!conversation) conversation = createConversation(message);
    if (conversation.messages.length === 0) {
        conversation.title = makeTitle(message);
    }

    conversation.messages.push({ role: "user", content: message });
    conversation.updatedAt = Date.now();
    saveConversations();
    renderConversationList();
    renderMessages();

    elements.messageInput.value = "";
    resizeTextarea();
    setGenerating(true);

    const loadingMessage = document.createElement("article");
    loadingMessage.className = "message assistant";
    loadingMessage.innerHTML = `
        <div class="avatar">G</div>
        <div class="message-body">
            <div class="message-meta">Gemma</div>
            <div class="message-content"><div class="loading-dots" aria-label="Gemma is thinking"><span></span><span></span><span></span></div></div>
        </div>
    `;
    elements.messages.append(loadingMessage);
    elements.chatScroll.scrollTop = elements.chatScroll.scrollHeight;

    try {
        let chatUrl;
        try {
            chatUrl = getChatUrl();
        } catch (error) {
            throw error;
        }

        const response = await fetch(chatUrl, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                message,
                history: conversation.messages.slice(-21, -1)
            })
        });

        const contentType = response.headers.get("content-type") || "";
        let data;
        if (!contentType.toLowerCase().includes("application/json")) {
            const responseText = await response.text();
            const looksLikeHtml =
                contentType.toLowerCase().includes("text/html") ||
                /^\s*<!doctype html/i.test(responseText) ||
                /<html[\s>]/i.test(responseText);

            if (looksLikeHtml) {
                throw new Error(
                    "The backend URL or deployment configuration is incorrect: the server returned HTML instead of JSON. Verify that the configured URL points to the Express backend and that /chat is available."
                );
            }
            throw new Error(`The backend returned a non-JSON response (${response.status}). Check the backend URL and deployment configuration.`);
        }

        try {
            data = await response.json();
        } catch {
            throw new Error("The backend returned invalid JSON. Verify the Express /chat response and deployment configuration.");
        }

        if (!response.ok) throw new Error(data.error || "Request failed.");
        if (!data || typeof data.reply !== "string" || !data.reply.trim()) {
            throw new Error("The backend returned an invalid response because the JSON did not contain a reply.");
        }

        conversation.messages.push({ role: "assistant", content: data.reply });
        conversation.updatedAt = Date.now();
        saveConversations();
        renderConversationList();
        renderMessages();
    } catch (error) {
        loadingMessage.querySelector(".message-content").innerHTML =
            `<div class="error-message">${escapeHtml(error.message || "Unable to reach Gemma.")}</div>`;
        elements.chatScroll.scrollTop = elements.chatScroll.scrollHeight;
    } finally {
        setGenerating(false);
        elements.messageInput.focus();
    }
}

function startNewChat() {
    activeConversationId = null;
    elements.messageInput.value = "";
    resizeTextarea();
    renderConversationList();
    renderMessages();
    elements.welcome.hidden = false;
    elements.messages.replaceChildren();
    closeMobileSidebar();
    elements.messageInput.focus();
}

function applyTheme(theme) {
    const isLight = theme === "light";
    document.body.classList.toggle("light", isLight);
    elements.themeSelectLabel.textContent = isLight ? "Light" : "Dark";
    elements.themeToggle.setAttribute("aria-label", isLight ? "Switch to dark theme" : "Switch to light theme");
    localStorage.setItem(THEME_KEY, theme);
}

function toggleTheme() {
    applyTheme(document.body.classList.contains("light") ? "dark" : "light");
}

function closeMobileSidebar() {
    elements.appShell.classList.remove("mobile-sidebar-open");
}

elements.chatForm.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage();
});

elements.messageInput.addEventListener("input", resizeTextarea);
elements.messageInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        if (!elements.sendButton.disabled) sendMessage();
    }
});

elements.newChatButton.addEventListener("click", startNewChat);
elements.newChatBrand.addEventListener("click", startNewChat);
elements.sidebarToggle.addEventListener("click", () => {
    if (window.innerWidth <= 640) {
        closeMobileSidebar();
    } else {
        elements.appShell.classList.toggle("sidebar-collapsed");
    }
});
elements.mobileMenu.addEventListener("click", () => {
    elements.appShell.classList.add("mobile-sidebar-open");
});
elements.sidebarBackdrop.addEventListener("click", closeMobileSidebar);

elements.conversationSearch.addEventListener("input", renderConversationList);
elements.clearAllButton.addEventListener("click", () => {
    if (!conversations.length) return;
    if (!window.confirm("Clear all saved conversations?")) return;
    conversations = [];
    activeConversationId = null;
    saveConversations();
    renderConversationList();
    renderMessages();
    elements.welcome.hidden = false;
});

elements.themeToggle.addEventListener("click", toggleTheme);
elements.themeSelect.addEventListener("click", toggleTheme);
elements.settingsButton.addEventListener("click", () => {
    elements.settingsModal.classList.add("open");
});
elements.closeSettings.addEventListener("click", () => {
    elements.settingsModal.classList.remove("open");
});
elements.settingsModal.addEventListener("click", (event) => {
    if (event.target === elements.settingsModal) {
        elements.settingsModal.classList.remove("open");
    }
});

document.querySelectorAll(".prompt-card").forEach((card) => {
    card.addEventListener("click", () => {
        elements.messageInput.value = card.dataset.prompt;
        resizeTextarea();
        elements.messageInput.focus();
    });
});

document.addEventListener("keydown", (event) => {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "n") {
        event.preventDefault();
        startNewChat();
    }
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        elements.conversationSearch.focus();
    }
    if (event.key === "Escape") {
        elements.settingsModal.classList.remove("open");
        closeMobileSidebar();
    }
});

applyTheme(localStorage.getItem(THEME_KEY) === "light" ? "light" : "dark");
renderConversationList();
renderMessages();
