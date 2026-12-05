/* PhotoshopSlave — Direct Photoshop-MCP Action Interface (Clean UI, No Emojis, No Preview) */

// ── DOM References ──────────────────────────────────────────────────────────
const messagesContainer  = document.getElementById('messagesContainer');
const welcomeScreen      = document.getElementById('welcomeScreen');
const messageInput       = document.getElementById('messageInput');
const sendBtn            = document.getElementById('sendBtn');
const attachBtn          = document.getElementById('attachBtn');
const fileInput          = document.getElementById('fileInput');
const attachmentsPreview = document.getElementById('attachmentsPreview');
const newChatBtn         = document.getElementById('newChatBtn');
const typingTemplate     = document.getElementById('typingTemplate');
const chatStatus         = document.getElementById('chatStatus');
const psDot              = document.getElementById('psDot');
const psStatusText       = document.getElementById('psStatusText');
const psDocInfo          = document.getElementById('psDocInfo');
const launchPsBtn        = document.getElementById('launchPsBtn');
const togglePanelBtn     = document.getElementById('togglePanelBtn');

// AI Settings DOM References
const settingsModal          = document.getElementById('settingsModal');
const openSettingsBtn        = document.getElementById('openSettingsBtn');
const modelBadge             = document.getElementById('modelBadge');
const modelName              = document.getElementById('modelName');
const providerTag            = document.getElementById('providerTag');
const closeSettingsBtn       = document.getElementById('closeSettingsBtn');
const cancelSettingsBtn      = document.getElementById('cancelSettingsBtn');
const saveSettingsBtn        = document.getElementById('saveSettingsBtn');
const testSettingsBtn        = document.getElementById('testSettingsBtn');
const testSpinner            = document.getElementById('testSpinner');
const testBtnText            = document.getElementById('testBtnText');
const testConnectionStatus   = document.getElementById('testConnectionStatus');
const settingProvider        = document.getElementById('settingProvider');
const settingApiKey          = document.getElementById('settingApiKey');
const settingModel           = document.getElementById('settingModel');
const settingCustomModel     = document.getElementById('settingCustomModel');
const customModelGroup       = document.getElementById('customModelGroup');
const settingApiUrl          = document.getElementById('settingApiUrl');
const resetApiUrlBtn         = document.getElementById('resetApiUrlBtn');
const toggleApiKeyVisibility = document.getElementById('toggleApiKeyVisibility');
const eyeIcon                = document.getElementById('eyeIcon');
const keyStatusIndicator     = document.getElementById('keyStatusIndicator');
const apiKeyHint             = document.getElementById('apiKeyHint');

// ── Provider Presets & AI Configuration ───────────────────────────────────────
const PROVIDER_PRESETS = {
    openrouter: {
        name: 'OpenRouter',
        defaultUrl: 'https://openrouter.ai/api/v1/chat/completions',
        needsKey: true,
        keyPlaceholder: 'sk-or-v1-...',
        models: [
            { id: 'nvidia/nemotron-3-super-120b-a12b:free', name: 'Nemotron 3 Super 120B (مجاني / نشط)' },
            { id: 'nvidia/nemotron-3-ultra-550b-a55b:free', name: 'Nemotron 3 Ultra 550B (مجاني)' },
            { id: 'nvidia/nemotron-3.5-lightning:free', name: 'Nemotron 3.5 Lightning (مجاني)' },
            { id: 'deepseek/deepseek-chat', name: 'DeepSeek Chat (V3)' },
            { id: 'meta-llama/llama-3.3-70b-instruct', name: 'Llama 3.3 70B Instruct' },
            { id: 'anthropic/claude-3.5-sonnet', name: 'Claude 3.5 Sonnet' },
            { id: 'openai/gpt-4o-mini', name: 'GPT-4o Mini' },
            { id: 'openai/gpt-4o', name: 'GPT-4o' }
        ]
    },
    openai: {
        name: 'OpenAI',
        defaultUrl: 'https://api.openai.com/v1/chat/completions',
        needsKey: true,
        keyPlaceholder: 'sk-...',
        models: [
            { id: 'gpt-4o-mini', name: 'GPT-4o Mini (سريع واقتصادي)' },
            { id: 'gpt-4o', name: 'GPT-4o (الأقوى والأذكى)' },
            { id: 'gpt-4-turbo', name: 'GPT-4 Turbo' },
            { id: 'o3-mini', name: 'o3-mini (استدلال متقدم)' }
        ]
    },
    gemini: {
        name: 'Google Gemini',
        defaultUrl: 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
        needsKey: true,
        keyPlaceholder: 'AIzaSy...',
        models: [
            { id: 'gemini-3.8-flash', name: 'Gemini 3.8 Flash (موصى به للوكلاء والأدوات)' },
            { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash (سريع واقتصادي)' },
            { id: 'gemini-3.5-flash-lite', name: 'Gemini 3.5 Flash Lite (فائق السرعة)' },
            { id: 'gemini-4-hydrogen', name: 'Gemini 4 Hydrogen (متوازن للمهام المتقدمة)' },
            { id: 'gemini-4-neon', name: 'Gemini 4 Neon (متخصص في تنفيذ الأوامر)' },
            { id: 'gemini-4-argon', name: 'Gemini 4 Argon (دقة عالية في التنفيذ)' },
            { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon (الأقوى في الاستدلال)' }
        ]
    },
    groq: {
        name: 'Groq',
        defaultUrl: 'https://api.groq.com/openai/v1/chat/completions',
        needsKey: true,
        keyPlaceholder: 'gsk_...',
        models: [
            { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile' },
            { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant (فائق السرعة)' },
            { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' }
        ]
    },
    deepseek: {
        name: 'DeepSeek',
        defaultUrl: 'https://api.deepseek.com/chat/completions',
        needsKey: true,
        keyPlaceholder: 'sk-...',
        models: [
            { id: 'deepseek-chat', name: 'DeepSeek V3 (Chat)' },
            { id: 'deepseek-reasoner', name: 'DeepSeek R1 (Reasoner)' }
        ]
    },
    custom: {
        name: 'مخصص / محلي',
        defaultUrl: 'http://localhost:11434/v1/chat/completions',
        needsKey: false,
        keyPlaceholder: 'اختياري في النماذج المحلية (Optional)',
        models: [
            { id: 'llama3.2', name: 'Ollama: llama3.2' },
            { id: 'qwen2.5-coder:7b', name: 'Ollama: qwen2.5-coder' },
            { id: 'mistral', name: 'Ollama: mistral' }
        ]
    }
};

let currentAiSettings = {
    provider: 'openrouter',
    apiKeyMasked: '',
    hasApiKey: false,
    model: 'nex-agi/nex-n2.5-pro:free',
    apiUrl: 'https://openrouter.ai/api/v1/chat/completions'
};

// ── State (Side Panel Enabled by Default, Preview Removed) ──────────────────
let messageHistory     = [];
let pendingAttachments = []; // {url, data_url, name}
let sidePanelVisible   = true;
const MCP_HISTORY_KEY  = 'psslave_mcp_action_history';

// ── Input helpers ─────────────────────────────────────────────────────────────
messageInput.addEventListener('input', () => {
    messageInput.style.height = 'auto';
    messageInput.style.height = Math.min(messageInput.scrollHeight, 180) + 'px';
});

messageInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        sendMessage();
    }
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        sendMessage();
    }
});

sendBtn.addEventListener('click', sendMessage);

// File attach
attachBtn.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', handleFileUpload);

// Drag and drop
messageInput.addEventListener('dragover', (e) => { e.preventDefault(); e.stopPropagation(); });
messageInput.addEventListener('drop', (e) => {
    e.preventDefault(); e.stopPropagation();
    Array.from(e.dataTransfer.files).filter(f => f.type.startsWith('image/')).forEach(uploadFile);
});

// Paste image
messageInput.addEventListener('paste', (e) => {
    Array.from(e.clipboardData.items).forEach(item => {
        if (item.type.startsWith('image/')) {
            const file = item.getAsFile();
            if (file) uploadFile(file);
        }
    });
});

// New chat
newChatBtn.addEventListener('click', () => {
    if (confirm('هل تريد بدء محادثة جديدة ومسح المحادثة الحالية؟')) {
        messageHistory = [];
        pendingAttachments = [];
        messagesContainer.innerHTML = '';
        messagesContainer.appendChild(welcomeScreen);
        welcomeScreen.style.display = 'block';
        attachmentsPreview.innerHTML = '';
        messageInput.value = '';
        messageInput.style.height = 'auto';
    }
});

// Suggestion cards & quick tools
document.addEventListener('click', (e) => {
    const el = e.target.closest('.suggestion-card, .qt-pill');
    if (el && el.dataset.prompt) {
        messageInput.value = el.dataset.prompt;
        messageInput.focus();
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(messageInput.scrollHeight, 180) + 'px';
    }
});

// ── File upload ───────────────────────────────────────────────────────────────
async function handleFileUpload(e) {
    for (const file of Array.from(e.target.files)) await uploadFile(file);
    fileInput.value = '';
}

function uploadFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (ev) => {
            const data_url = ev.target.result;
            fetch('/upload', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name: file.name, data_url })
            })
            .then(r => r.json())
            .then(data => {
                if (data.error) { console.error('Upload error:', data.error); reject(data.error); return; }
                pendingAttachments.push(data);
                renderAttachments();
                resolve(data);
            })
            .catch(err => { console.error('Upload failed:', err); reject(err); });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function renderAttachments() {
    attachmentsPreview.innerHTML = '';
    pendingAttachments.forEach((att, idx) => {
        const chip = document.createElement('div');
        chip.className = 'attachment-chip';
        chip.innerHTML = `<img src="${att.url || att.data_url}" alt="${att.name}"><button class="attachment-remove" data-idx="${idx}">&times;</button>`;
        attachmentsPreview.appendChild(chip);
    });
    document.querySelectorAll('.attachment-remove').forEach(btn => {
        btn.addEventListener('click', (e) => {
            pendingAttachments.splice(parseInt(e.target.dataset.idx), 1);
            renderAttachments();
        });
    });
}

// ── Message rendering (No JSX code blocks, No Emojis) ────────────────────────
function hideWelcome() {
    if (welcomeScreen && welcomeScreen.parentNode) welcomeScreen.style.display = 'none';
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatMessageText(text) {
    // Strip any <mcp_calls> and raw code blocks so the user never gets raw JSX scripts
    let cleanText = String(text || '')
        .replace(/<mcp_calls>[\s\S]*?<\/mcp_calls>/gi, '')
        .replace(/```(?:jsx|javascript|js|json|mcp_json)?\s*\n?[\s\S]*?```/gi, '')
        .trim();

    if (!cleanText) {
        cleanText = 'تم تنفيذ الأمر المطلوب مباشرة في الفوتوشوب.';
    }

    let html = escapeHtml(cleanText);

    // Inline code
    html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
    // Bold / italic
    html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
    // Headings
    html = html.replace(/###(.+)/g, '<h4>$1</h4>');
    html = html.replace(/##(.+)/g, '<h3>$1</h3>');
    // Line breaks
    html = html.replace(/\n/g, '<br>');
    html = html.replace(/<br><br>/g, '</p><p>');
    html = '<p>' + html + '</p>';
    html = html.replace(/<p><\/p>/g, '');

    // Lists
    html = html.replace(/(<p>)?((?:[-•] .+?<br>)+)(<\/p>)?/g, (match, p1, listContent) => {
        const items = listContent.split(/<br>/).filter(s => s.trim().match(/^[-•] /))
            .map(s => '<li>' + s.trim().replace(/^[-•] /, '') + '</li>').join('');
        return items ? '<ul>' + items + '</ul>' : match;
    });
    html = html.replace(/(<p>)?((?:\d+\. .+?<br>)+)(<\/p>)?/g, (match, p1, listContent) => {
        const items = listContent.split(/<br>/).filter(s => s.trim().match(/^\d+\. /))
            .map(s => '<li>' + s.trim().replace(/^\d+\. /, '') + '</li>').join('');
        return items ? '<ol>' + items + '</ol>' : match;
    });

    return html;
}

function renderMcpActionsHtml(actions = []) {
    if (!Array.isArray(actions) || actions.length === 0) return '';
    const cards = actions.map(act => {
        const statusClass = act.success ? 'success' : 'error';
        const summary = escapeHtml(act.summary || (act.success ? 'تم التنفيذ بنجاح' : (act.error || 'تعذر التنفيذ')));
        const toolName = escapeHtml(act.tool || 'photoshop-mcp');
        return `<div class="mcp-action-card ${statusClass}">
            <span class="mcp-action-dot"></span>
            <span class="mcp-action-tool">${toolName}</span>
            <span class="mcp-action-text">${summary}</span>
        </div>`;
    }).join('');
    return `<div class="mcp-actions-box">${cards}</div>`;
}

function addMessage(role, text, images = [], actionsExecuted = []) {
    hideWelcome();
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}-message`;

    const avatarHtml = role === 'assistant'
        ? `<div class="avatar ai-avatar"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><rect x="2" y="2" width="20" height="20" rx="5" fill="#1e293b"/><path d="M7 17V7h4c1.8 0 3 1.1 3 2.8s-1.2 2.9-3 2.9H9V17H7zm2-6h1.7c.8 0 1.3-.4 1.3-1.1s-.5-1.1-1.3-1.1H9V11z" fill="#38bdf8"/></svg></div>`
        : `<div class="avatar user-avatar"><svg width="15" height="15" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="5" r="3" stroke="currentColor" stroke-width="1.3"/><path d="M2.5 14c0-2.8 2.5-4.5 5.5-4.5s5.5 1.7 5.5 4.5" stroke="currentColor" stroke-width="1.3"/></svg></div>`;

    let imagesHtml = '';
    if (images && images.length > 0) {
        imagesHtml = '<div class="message-images">';
        images.forEach(img => { imagesHtml += `<div class="message-image-wrapper"><img src="${img.url || img.data_url}" alt="image"></div>`; });
        imagesHtml += '</div>';
    }

    const actionsHtml = role === 'assistant' ? renderMcpActionsHtml(actionsExecuted) : '';
    const metaLabel = role === 'assistant' ? 'PhotoshopSlave' : 'أنت';
    msgDiv.innerHTML = `
        ${avatarHtml}
        <div class="message-content">
            <div class="message-meta">${metaLabel}</div>
            ${imagesHtml}
            <div class="message-bubble">
                <div class="message-text">${role === 'assistant' ? formatMessageText(text) : escapeHtml(text).replace(/\n/g, '<br>')}</div>
                ${actionsHtml}
            </div>
        </div>`;
    messagesContainer.appendChild(msgDiv);
    scrollToBottom();
    return msgDiv;
}

function showTyping() {
    const node = typingTemplate.content.cloneNode(true);
    node.firstElementChild.id = 'typingIndicator';
    messagesContainer.appendChild(node);
    scrollToBottom();
}

function removeTyping() {
    document.getElementById('typingIndicator')?.remove();
}

function scrollToBottom() {
    const outer = document.getElementById('messagesOuter');
    if (outer) outer.scrollTop = outer.scrollHeight;
}

// ── Send message (Direct MCP Execution) ──────────────────────────────────────
async function sendMessage() {
    const text = messageInput.value.trim();
    const attachments = [...pendingAttachments];
    if (!text && attachments.length === 0) return;

    const contentParts = [];
    if (text) contentParts.push({ type: 'text', text });
    attachments.forEach(att => contentParts.push({ type: 'image_url', image_url: { url: att.data_url || att.url } }));

    addMessage('user', text || '(صورة مرفقة)', attachments);

    const userMsg = { role: 'user', content: contentParts.length > 1 || attachments.length > 0 ? contentParts : text };
    messageHistory.push(userMsg);

    messageInput.value = '';
    messageInput.style.height = 'auto';
    pendingAttachments = [];
    attachmentsPreview.innerHTML = '';
    sendBtn.disabled = true;
    showTyping();

    try {
        const resp = await fetch('/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ messages: messageHistory.slice(0, -1), message: text, content_parts: contentParts }),
        });
        const data = await resp.json();
        removeTyping();

        if (data.error) {
            addMessage('assistant', `[تنبيه] ${data.detail || data.error}\n\nيرجى التأكد من اتصال الفوتوشوب والمحاولة مرة أخرى.`);
        } else {
            if (data.model) {
                updateModelBadge(currentAiSettings.provider, data.model);
            }
            const actions = Array.isArray(data.actions_executed) ? data.actions_executed : [];
            addMessage('assistant', data.reply, [], actions);
            messageHistory.push({ role: 'assistant', content: data.reply });

            if (actions.length > 0) {
                actions.forEach(act => addActionToHistory(act));
                const okCount = actions.filter(a => a.success).length;
                if (okCount > 0) {
                    showToast(`تم تنفيذ ${okCount} إجراء في الفوتوشوب بنجاح`, 'success');
                } else {
                    showToast(`تعذر تنفيذ الإجراء — تأكد من وجود مستند نشط`, 'error');
                }
                setTimeout(refreshLayers, 500);
                setTimeout(updatePsStatus, 500);
            }
        }
    } catch (err) {
        removeTyping();
        addMessage('assistant', `[خطأ في الاتصال] ${err.message}. يرجى التأكد من تشغيل السيرفر.`);
    } finally {
        sendBtn.disabled = false;
        messageInput.focus();
    }
}

// ── Photoshop Status & Launch ─────────────────────────────────────────────────
launchPsBtn.addEventListener('click', async () => {
    launchPsBtn.textContent = 'جارٍ التشغيل...';
    launchPsBtn.disabled = true;
    try {
        await fetch('/api/ps/launch', { method: 'POST' });
        setTimeout(updatePsStatus, 4000);
        setTimeout(updatePsStatus, 8000);
    } catch (e) { console.error(e); }
    finally {
        setTimeout(() => { launchPsBtn.textContent = 'تشغيل الفوتوشوب'; launchPsBtn.disabled = false; }, 3000);
    }
});

async function updatePsStatus() {
    try {
        const r = await fetch('/api/ps/status');
        const data = await r.json();
        psDot.classList.remove('connected', 'disconnected', 'error');
        launchPsBtn.style.display = 'none';

        if (data.photoshop_running || data.running) {
            if (data.document && data.document.status === 'open') {
                psDot.classList.add('connected');
                psStatusText.textContent = 'متصل بالفوتوشوب';
                psDocInfo.style.display = 'block';
                const d = data.document;
                psDocInfo.textContent = `${d.name} ${d.zoom ? '· ' + d.zoom : ''} ${d.layer ? '· ' + d.layer : ''}`;
                chatStatus.textContent = 'جاهز للتحكم المباشر عبر photoshop-mcp';
            } else {
                psDot.classList.add('connected');
                psStatusText.textContent = 'الفوتوشوب مفتوح';
                psDocInfo.style.display = 'none';
                chatStatus.textContent = 'الفوتوشوب نشط وجاهز للأوامر المباشرة';
            }
        } else {
            psDot.classList.add('disconnected');
            psStatusText.textContent = 'الفوتوشوب غير مشغّل';
            psDocInfo.style.display = 'none';
            launchPsBtn.style.display = 'inline-flex';
            chatStatus.textContent = 'شغّل الفوتوشوب لتفعيل التحكم المباشر';
        }
    } catch (e) {
        psDot.classList.add('error');
        psStatusText.textContent = 'الاتصال غير متوفر';
        psDocInfo.style.display = 'none';
    }
}

// ── Quick Action Recipes (via photoshop-mcp) ─────────────────────────────────
document.querySelectorAll('.recipe-btn').forEach(btn => {
    btn.addEventListener('click', () => runRecipe(btn.dataset.recipe, btn));
});

async function runRecipe(recipe, btn) {
    const originalText = btn.textContent.trim();
    btn.disabled = true;
    btn.classList.add('recipe-running');

    showToast(`جارٍ تنفيذ: ${originalText}`, 'info');

    try {
        const r = await fetch('/api/ps/recipe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ recipe }),
        });
        const data = await r.json();

        const actEntry = {
            tool: data.tool || `recipe:${recipe}`,
            args: data.args || { recipe },
            success: Boolean(data.success),
            summary: data.result || data.error || originalText
        };
        addActionToHistory(actEntry);

        if (data.success) {
            showToast(`تم إنجاز: ${originalText}`, 'success');
            addMessage('assistant', `تم تنفيذ **${originalText}** في الفوتوشوب بنجاح.`, [], [actEntry]);
            setTimeout(refreshLayers, 600);
        } else {
            const errMsg = data.error || 'تعذر تنفيذ الإجراء';
            showToast(`تعذر تنفيذ: ${originalText}`, 'error');
            addMessage('assistant', `تعذر تنفيذ **${originalText}**.\n\nتأكد أن الفوتوشوب مفتوح ويحتوي على مستند نشط.`, [], [actEntry]);
        }
    } catch (e) {
        showToast(`خطأ في الاتصال: ${e.message}`, 'error');
    } finally {
        btn.disabled = false;
        btn.classList.remove('recipe-running');
        updatePsStatus();
    }
}

// ── Side Panel Toggle ─────────────────────────────────────────────────────────
if (togglePanelBtn) {
    togglePanelBtn.addEventListener('click', () => {
        sidePanelVisible = !sidePanelVisible;
        const panel = document.getElementById('sidePanel');
        if (panel) {
            panel.style.display = sidePanelVisible ? 'flex' : 'none';
        }
        togglePanelBtn.classList.toggle('panel-toggle-active', sidePanelVisible);
    });
}

// ── Layer Browser (Clean typography, no emojis) ──────────────────────────────
document.getElementById('refreshLayersBtn')?.addEventListener('click', refreshLayers);

async function refreshLayers() {
    const list = document.getElementById('layersList');
    if (!list) return;
    try {
        const r = await fetch('/api/ps/layers');
        const data = await r.json();
        list.innerHTML = '';
        if (!data.success || !data.layers || data.layers.length === 0) {
            list.innerHTML = '<div class="layers-empty"><span>لا توجد طبقات أو لا يوجد مستند نشط</span></div>';
            return;
        }
        data.layers.forEach((layer) => {
            const item = document.createElement('div');
            item.className = 'layer-item';

            const isGroup = layer.kind === 'Group' || String(layer.kind).toLowerCase().includes('group') || String(layer.kind).toLowerCase().includes('layerset');
            const isText = String(layer.kind).toLowerCase().includes('text');
            const kindBadge = isGroup ? 'مجموعة' : (isText ? 'نص' : 'طبقة');

            const isVisible = layer.visible !== false;
            const eyeSvg = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M1 8s3-5 7-5 7 5 7 5-3 5-7 5-7-5-7-5z" stroke="currentColor" stroke-width="1.3"/><circle cx="8" cy="8" r="2" stroke="currentColor" stroke-width="1.3"/></svg>`;
            const eyeOffSvg = `<svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2 2l12 12M5.5 5.5A6.9 6.9 0 0 0 1 8s3 5 7 5c1.7 0 3.2-.6 4.4-1.6M8 3c3.2 0 6 3.5 7 5a9.5 9.5 0 0 1-3 3.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>`;

            const opacityText = typeof layer.opacity === 'number' && layer.opacity < 100 ? `${Math.round(layer.opacity)}%` : '';

            item.innerHTML = `
                <span class="layer-vis ${isVisible ? 'vis-on' : 'vis-off'}" title="${isVisible ? 'مرئية' : 'مخفية'}">${isVisible ? eyeSvg : eyeOffSvg}</span>
                <span class="layer-badge">${kindBadge}</span>
                <span class="layer-name" title="${escapeHtml(layer.name)}">${escapeHtml(layer.name)}</span>
                ${opacityText ? `<span class="layer-opacity">${opacityText}</span>` : ''}
            `;

            item.addEventListener('click', async () => {
                try {
                    await fetch('/api/ps/tool', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ tool: 'photoshop_select_layer_by_name', args: { name: layer.name } })
                    });
                    showToast(`تم تحديد الطبقة: ${layer.name}`, 'info');
                } catch {}
                messageInput.value = `عدّل طبقة "${layer.name}": `;
                messageInput.focus();
            });
            list.appendChild(item);
        });
    } catch (e) {
        list.innerHTML = '<div class="layers-empty"><span>تعذر تحميل الطبقات حالياً</span></div>';
    }
}

// ── Undo / Redo ───────────────────────────────────────────────────────────────
document.getElementById('undoBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('undoBtn');
    btn.disabled = true;
    try {
        const r = await fetch('/api/ps/history', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'undo', steps: 1 }),
        });
        const data = await r.json();
        showToast(data.success ? 'تم التراجع خطوة واحدة' : (data.error || 'تعذر التراجع'), data.success ? 'info' : 'error');
        setTimeout(refreshLayers, 500);
    } catch (e) { showToast(e.message, 'error'); }
    finally { btn.disabled = false; }
});

document.getElementById('redoBtn')?.addEventListener('click', async () => {
    const btn = document.getElementById('redoBtn');
    btn.disabled = true;
    try {
        const r = await fetch('/api/ps/history', {
            method: 'POST', headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ action: 'redo', steps: 1 }),
        });
        const data = await r.json();
        showToast(data.success ? 'تمت الإعادة خطوة واحدة' : (data.error || 'تعذر الإعادة'), data.success ? 'info' : 'error');
        setTimeout(refreshLayers, 500);
    } catch (e) { showToast(e.message, 'error'); }
    finally { btn.disabled = false; }
});

// ── MCP Action History ────────────────────────────────────────────────────────
function addActionToHistory(act) {
    let history = getActionHistory();
    const entry = {
        tool: act.tool || 'photoshop-mcp',
        args: act.args || {},
        summary: act.summary || act.tool || 'إجراء مباشر',
        ts: Date.now()
    };
    history.unshift(entry);
    if (history.length > 15) history = history.slice(0, 15);
    localStorage.setItem(MCP_HISTORY_KEY, JSON.stringify(history));
    renderActionHistory();
}

function getActionHistory() {
    try { return JSON.parse(localStorage.getItem(MCP_HISTORY_KEY) || '[]'); }
    catch { return []; }
}

function renderActionHistory() {
    const list = document.getElementById('scriptHistoryList');
    if (!list) return;
    const history = getActionHistory();
    if (!history.length) {
        list.innerHTML = '<div class="layers-empty">لا توجد إجراءات سابقة</div>';
        return;
    }
    list.innerHTML = '';
    history.forEach((entry, idx) => {
        const item = document.createElement('div');
        item.className = 'script-history-item';
        const label = `${entry.tool}`;
        item.innerHTML = `
            <span class="sh-preview" title="${escapeHtml(entry.summary || label)}">${escapeHtml(label)}</span>
            <button class="sh-run-btn" data-idx="${idx}" title="إعادة تشغيل هذا الإجراء">إعادة</button>
        `;
        list.appendChild(item);
    });
    list.querySelectorAll('.sh-run-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const entry = getActionHistory()[parseInt(btn.dataset.idx)];
            if (!entry) return;
            btn.textContent = '...';
            btn.disabled = true;
            try {
                const r = await fetch('/api/ps/tool', {
                    method: 'POST', headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ tool: entry.tool, args: entry.args || {} }),
                });
                const data = await r.json();
                showToast(data.success ? `تم تنفيذ ${entry.tool}` : (data.error || 'فشل التنفيذ'), data.success ? 'success' : 'error');
                setTimeout(refreshLayers, 500);
            } catch (e) {
                showToast(e.message, 'error');
            } finally {
                btn.textContent = 'إعادة';
                btn.disabled = false;
            }
        });
    });
}

document.getElementById('clearHistoryBtn')?.addEventListener('click', () => {
    localStorage.removeItem(MCP_HISTORY_KEY);
    renderActionHistory();
});

// ── Setup watcher modal ───────────────────────────────────────────────────────
document.getElementById('setupWatcherBtn')?.addEventListener('click', async () => {
    const r = await fetch('/api/ps/watcher');
    const data = await r.json();
    showModal('ربط يدوي احتياطي بالفوتوشوب',
        `<p>في حال رغبت بتشغيل قناة المجلد الساخن الاحتياطية:</p>
        <ol style="margin:10px 0 10px 20px; line-height:1.8; direction:rtl; text-align:right;">
            <li>افتح <strong>Adobe Photoshop</strong></li>
            <li>اذهب إلى <code>File &gt; Scripts &gt; Browse...</code></li>
            <li>اختر هذا الملف:<br><code style="background:var(--bg-card); padding:4px 8px; border-radius:4px; display:block; margin-top:4px; word-break:break-all; font-size:11.5px; direction:ltr; text-align:left;">${data.watcher_path}</code></li>
            <li>اضغط <strong>Open</strong> وسيتصل البرنامج مباشرة.</li>
        </ol>`
    );
});

document.getElementById('checkStatusBtn')?.addEventListener('click', () => {
    updatePsStatus();
    refreshLayers();
    showToast('تم فحص وتحديث قائمة الطبقات', 'info');
});

// ── Toast notifications (Clean text, colored indicator dot) ───────────────────
function showToast(message, type = 'info', duration = 3200) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<span class="toast-indicator"></span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.classList.add('toast-visible'); }, 10);
    setTimeout(() => {
        toast.classList.remove('toast-visible');
        setTimeout(() => toast.remove(), 250);
    }, duration);
}

// ── Modal helper ──────────────────────────────────────────────────────────────
function showModal(title, htmlContent) {
    document.getElementById('psModal')?.remove();
    const modal = document.createElement('div');
    modal.id = 'psModal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;z-index:1000;padding:20px;backdrop-filter:blur(3px);';
    modal.innerHTML = `
        <div style="background:var(--bg-secondary);border:1px solid var(--border-color);border-radius:var(--r-md);max-width:500px;width:100%;max-height:80vh;overflow-y:auto;box-shadow:0 8px 30px rgba(0,0,0,0.4);">
            <div style="padding:14px 18px;border-bottom:1px solid var(--border-color);display:flex;justify-content:space-between;align-items:center;">
                <h3 style="font-size:14px;font-weight:600;margin:0;color:var(--text-primary);">${title}</h3>
                <button id="psModalClose" style="background:none;border:none;color:var(--text-muted);font-size:18px;cursor:pointer;line-height:1;">&times;</button>
            </div>
            <div style="padding:18px;font-size:13px;line-height:1.6;color:var(--text-secondary);">${htmlContent}</div>
            <div style="padding:12px 18px;border-top:1px solid var(--border-color);text-align:right;">
                <button id="psModalOk" style="background:var(--accent-blue);color:white;border:none;padding:7px 16px;border-radius:6px;font-family:inherit;font-size:12.5px;font-weight:500;cursor:pointer;">إغلاق</button>
            </div>
        </div>`;
    document.body.appendChild(modal);
    const close = () => modal.remove();
    document.getElementById('psModalClose').addEventListener('click', close);
    document.getElementById('psModalOk').addEventListener('click', close);
    modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
}

// ── AI Settings Management ───────────────────────────────────────────────────
function formatModelDisplay(modelId) {
    if (!modelId) return 'ذكاء اصطناعي نشط';
    const parts = modelId.split('/');
    let name = parts[parts.length - 1];
    name = name.replace(':free', '');
    return name;
}

function updateModelBadge(provider, model) {
    if (providerTag) {
        const provPreset = PROVIDER_PRESETS[provider];
        providerTag.textContent = provPreset ? provPreset.name : provider;
    }
    if (modelName) {
        modelName.textContent = formatModelDisplay(model);
        modelName.title = `المزود: ${provider} | النموذج: ${model}`;
    }
}

async function loadAiSettings() {
    try {
        const res = await fetch('/api/settings');
        if (!res.ok) return;
        const data = await res.json();
        currentAiSettings = {
            provider: data.provider || 'openrouter',
            apiKeyMasked: data.apiKeyMasked || '',
            hasApiKey: Boolean(data.hasApiKey),
            model: data.model || 'nex-agi/nex-n2.5-pro:free',
            apiUrl: data.apiUrl || 'https://openrouter.ai/api/v1/chat/completions'
        };
        updateModelBadge(currentAiSettings.provider, currentAiSettings.model);
    } catch (err) {
        console.warn('Could not load AI settings:', err);
    }
}

function populateModelOptions(provider, selectedModel) {
    const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.openrouter;
    settingModel.innerHTML = '';

    let matched = false;
    preset.models.forEach(m => {
        const opt = document.createElement('option');
        opt.value = m.id;
        opt.textContent = m.name;
        if (m.id === selectedModel) {
            opt.selected = true;
            matched = true;
        }
        settingModel.appendChild(opt);
    });

    const customOpt = document.createElement('option');
    customOpt.value = '__custom__';
    customOpt.textContent = 'أخرى / إدخال نموذج مخصص...';
    settingModel.appendChild(customOpt);

    if (!matched && selectedModel) {
        customOpt.selected = true;
        customModelGroup.style.display = 'flex';
        settingCustomModel.value = selectedModel;
    } else {
        customModelGroup.style.display = 'none';
        settingCustomModel.value = '';
    }
}

function openSettingsModal() {
    if (!settingsModal) return;
    const s = currentAiSettings;
    settingProvider.value = s.provider || 'openrouter';

    populateModelOptions(s.provider, s.model);

    settingApiUrl.value = s.apiUrl || (PROVIDER_PRESETS[s.provider] || {}).defaultUrl || '';

    const preset = PROVIDER_PRESETS[s.provider] || {};
    settingApiKey.placeholder = preset.keyPlaceholder || 'أدخل مفتاح الـ API...';
    settingApiKey.value = s.apiKeyMasked || '';
    settingApiKey.type = 'password';

    if (s.hasApiKey) {
        keyStatusIndicator.className = 'key-status-indicator saved';
        keyStatusIndicator.textContent = 'مفتاح محفوظ';
        apiKeyHint.textContent = 'المفتاح مخزن حالياً في .env. اتركه كما هو للاحتفاظ به، أو أدخل مفتاحاً جديداً لتحديثه.';
    } else {
        keyStatusIndicator.className = 'key-status-indicator none';
        keyStatusIndicator.textContent = s.provider === 'custom' ? 'اختياري' : 'لم يُدخل مفتاح';
        apiKeyHint.textContent = s.provider === 'custom'
            ? 'النماذج المحلية (مثل Ollama) لا تتطلب مفتاح API في العادة.'
            : 'أدخل مفتاح الـ API الخاص بهذا المزود للبدء.';
    }

    testConnectionStatus.style.display = 'none';
    testConnectionStatus.className = 'test-status-box';
    testConnectionStatus.textContent = '';

    settingsModal.style.display = 'flex';
}

function closeSettingsModal() {
    if (settingsModal) settingsModal.style.display = 'none';
}

// Provider change handler
settingProvider?.addEventListener('change', () => {
    const prov = settingProvider.value;
    const preset = PROVIDER_PRESETS[prov] || PROVIDER_PRESETS.openrouter;

    populateModelOptions(prov, preset.models[0]?.id);

    const currentUrl = settingApiUrl.value.trim();
    const isOtherPreset = Object.values(PROVIDER_PRESETS).some(p => p.defaultUrl === currentUrl);
    if (!currentUrl || isOtherPreset) {
        settingApiUrl.value = preset.defaultUrl;
    }

    settingApiKey.placeholder = preset.keyPlaceholder;
    if (prov === currentAiSettings.provider) {
        settingApiKey.value = currentAiSettings.apiKeyMasked || '';
        if (currentAiSettings.hasApiKey) {
            keyStatusIndicator.className = 'key-status-indicator saved';
            keyStatusIndicator.textContent = 'مفتاح محفوظ';
        }
    } else {
        settingApiKey.value = '';
        keyStatusIndicator.className = 'key-status-indicator none';
        keyStatusIndicator.textContent = prov === 'custom' ? 'اختياري' : 'لم يُدخل مفتاح';
    }
});

// Model select change handler
settingModel?.addEventListener('change', () => {
    if (settingModel.value === '__custom__') {
        customModelGroup.style.display = 'flex';
        settingCustomModel.focus();
    } else {
        customModelGroup.style.display = 'none';
    }
});

// Reset API URL button
resetApiUrlBtn?.addEventListener('click', () => {
    const prov = settingProvider.value;
    const preset = PROVIDER_PRESETS[prov];
    if (preset) {
        settingApiUrl.value = preset.defaultUrl;
    }
});

// Toggle password visibility
let apiKeyVisible = false;
toggleApiKeyVisibility?.addEventListener('click', () => {
    apiKeyVisible = !apiKeyVisible;
    settingApiKey.type = apiKeyVisible ? 'text' : 'password';
    if (apiKeyVisible) {
        eyeIcon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"></path>
            <line x1="1" y1="1" x2="23" y2="23"></line>
        `;
    } else {
        eyeIcon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
            <circle cx="12" cy="12" r="3"></circle>
        `;
    }
});

// Test Connection
testSettingsBtn?.addEventListener('click', async () => {
    const prov = settingProvider.value;
    const rawKey = settingApiKey.value.trim();
    const model = settingModel.value === '__custom__' ? settingCustomModel.value.trim() : settingModel.value;
    const apiUrl = settingApiUrl.value.trim();

    if (!model) {
        showToast('يرجى تحديد أو إدخال معرف النموذج أولاً', 'error');
        return;
    }
    if (!apiUrl) {
        showToast('يرجى تحديد رابط الـ API أولاً', 'error');
        return;
    }

    testSpinner.style.display = 'inline-block';
    testBtnText.textContent = 'جارٍ الاختبار...';
    testSettingsBtn.disabled = true;
    testConnectionStatus.style.display = 'none';

    try {
        const resp = await fetch('/api/settings/test', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                provider: prov,
                apiKey: rawKey,
                model: model,
                apiUrl: apiUrl
            })
        });

        const data = await resp.json();
        testConnectionStatus.style.display = 'block';

        if (data.success) {
            testConnectionStatus.className = 'test-status-box success';
            testConnectionStatus.textContent = data.message || 'الاتصال ناجح!';
        } else {
            testConnectionStatus.className = 'test-status-box error';
            testConnectionStatus.textContent = data.error || 'فشل الاتصال بالواجهة';
        }
    } catch (err) {
        testConnectionStatus.style.display = 'block';
        testConnectionStatus.className = 'test-status-box error';
        testConnectionStatus.textContent = `خطأ في الاتصال: ${err.message}`;
    } finally {
        testSpinner.style.display = 'none';
        testBtnText.textContent = 'اختبار الاتصال';
        testSettingsBtn.disabled = false;
    }
});

// Save Settings
saveSettingsBtn?.addEventListener('click', async () => {
    const prov = settingProvider.value;
    const rawKey = settingApiKey.value.trim();
    const model = settingModel.value === '__custom__' ? settingCustomModel.value.trim() : settingModel.value;
    const apiUrl = settingApiUrl.value.trim();

    if (!model) {
        showToast('يرجى تحديد أو إدخال معرف النموذج', 'error');
        return;
    }
    if (!apiUrl) {
        showToast('يرجى تحديد رابط واجهة الـ API', 'error');
        return;
    }

    saveSettingsBtn.disabled = true;
    saveSettingsBtn.textContent = 'جارٍ الحفظ...';

    try {
        const resp = await fetch('/api/settings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                provider: prov,
                apiKey: rawKey,
                model: model,
                apiUrl: apiUrl
            })
        });

        const data = await resp.json();
        if (data.success) {
            currentAiSettings = {
                provider: data.settings.provider,
                apiKeyMasked: data.settings.apiKeyMasked,
                hasApiKey: data.settings.hasApiKey,
                model: data.settings.model,
                apiUrl: data.settings.apiUrl
            };
            updateModelBadge(currentAiSettings.provider, currentAiSettings.model);
            closeSettingsModal();
            showToast('تم حفظ إعدادات الذكاء الاصطناعي وتطبيقها بنجاح', 'success');
        } else {
            showToast(data.error || 'تعذر حفظ الإعدادات', 'error');
        }
    } catch (err) {
        showToast(`فشل الحفظ: ${err.message}`, 'error');
    } finally {
        saveSettingsBtn.disabled = false;
        saveSettingsBtn.textContent = 'حفظ وتطبيق';
    }
});

// Open modal triggers
openSettingsBtn?.addEventListener('click', openSettingsModal);
modelBadge?.addEventListener('click', openSettingsModal);
closeSettingsBtn?.addEventListener('click', closeSettingsModal);
cancelSettingsBtn?.addEventListener('click', closeSettingsModal);
settingsModal?.addEventListener('click', (e) => {
    if (e.target === settingsModal) closeSettingsModal();
});

// ── Initialise ────────────────────────────────────────────────────────────────
loadAiSettings();
updatePsStatus();
refreshLayers();
renderActionHistory();

// Background polling intervals (No preview polling)
setInterval(updatePsStatus, 5000);
setInterval(refreshLayers, 7000);

messageInput?.focus();
