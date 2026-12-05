import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Dialog,
  Glass,
  ScrollArea,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
  Toolbar,
  ToolbarTitle,
} from 'glisse';
import {
  MCP_HISTORY_KEY,
  SUGGESTIONS,
  type AiSettings,
  type AttachmentItem,
  type ChatMessage,
  type LayerItem,
  type McpActionEntry,
  type ProviderKey,
  type PsStatusData,
  type QuickRecipeDef,
  type ToastItem,
} from './constants';
import { PsLogoMark, RecipeIcon, SparkIcon } from './icons';
import { formatModelDisplay } from './utils/format';
import { StudioBackdrop } from './components/StudioBackdrop';
import { AppSidebar } from './components/AppSidebar';
import { SettingsModal } from './components/SettingsModal';
import { WatcherModal } from './components/WatcherModal';
import { QuickActionsBar } from './components/QuickActionsBar';
import { MessageList } from './components/MessageList';
import { Composer, type ComposerHandle } from './components/Composer';

function readStoredHistory(): McpActionEntry[] {
  try {
    return JSON.parse(localStorage.getItem(MCP_HISTORY_KEY) || '[]');
  } catch {
    return [];
  }
}

export function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);

  const [psStatus, setPsStatus] = useState<PsStatusData | null>(null);
  const [launchingPs, setLaunchingPs] = useState(false);
  const [layers, setLayers] = useState<LayerItem[]>([]);
  const [selectedLayer, setSelectedLayer] = useState<string | null>(null);

  const [actionHistory, setActionHistory] = useState<McpActionEntry[]>(readStoredHistory);
  const [runningRecipe, setRunningRecipe] = useState<string | null>(null);
  const [undoing, setUndoing] = useState(false);
  const [redoing, setRedoing] = useState(false);
  const [rerunningIdx, setRerunningIdx] = useState<number | null>(null);

  const [aiSettings, setAiSettings] = useState<AiSettings>({
    provider: 'openrouter',
    apiKeyMasked: '',
    hasApiKey: false,
    model: 'nex-agi/nex-n2.5-pro:free',
    apiUrl: 'https://openrouter.ai/api/v1/chat/completions',
  });

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [watcherOpen, setWatcherOpen] = useState(false);
  const [watcherPath, setWatcherPath] = useState('');
  const [newChatDialogOpen, setNewChatDialogOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const composerRef = useRef<ComposerHandle>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const psRunningRef = useRef(false);

  const showToast = useCallback((message: string, type: 'info' | 'success' | 'error' = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const pushActionToHistory = useCallback((act: McpActionEntry) => {
    const entry: McpActionEntry = {
      tool: act.tool || 'photoshop-mcp',
      args: act.args || {},
      summary: act.summary || act.tool || 'إجراء مباشر',
      success: act.success,
      ts: Date.now(),
    };
    setActionHistory((prev) => {
      const next = [entry, ...prev].slice(0, 15);
      try {
        localStorage.setItem(MCP_HISTORY_KEY, JSON.stringify(next));
      } catch {
        /* ignore storage errors */
      }
      return next;
    });
  }, []);

  const refreshPsStatus = useCallback(async () => {
    try {
      const r = await fetch('/api/ps/status');
      const data: PsStatusData = await r.json();
      psRunningRef.current = Boolean(data.photoshop_running || data.running);
      setPsStatus(data);
    } catch {
      psRunningRef.current = false;
      setPsStatus({ running: false, photoshop_running: false });
    }
  }, []);

  const refreshLayers = useCallback(async (force = false) => {
    if (!force && !psRunningRef.current) return;
    try {
      const r = await fetch('/api/ps/layers');
      const data = await r.json();
      if (data.success && Array.isArray(data.layers)) {
        setLayers(data.layers);
      } else {
        setLayers([]);
      }
    } catch {
      /* ignore transient errors */
    }
  }, []);

  const loadAiSettings = useCallback(async () => {
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) return;
      const data = await res.json();
      setAiSettings({
        provider: (data.provider as ProviderKey) || 'openrouter',
        apiKeyMasked: data.apiKeyMasked || '',
        hasApiKey: Boolean(data.hasApiKey),
        model: data.model || 'nex-agi/nex-n2.5-pro:free',
        apiUrl: data.apiUrl || 'https://openrouter.ai/api/v1/chat/completions',
      });
    } catch {
      /* ignore */
    }
  }, []);

  useEffect(() => {
    loadAiSettings();
    refreshPsStatus().then(() => refreshLayers(true));

    const statusTimer = window.setInterval(() => {
      if (!document.hidden) refreshPsStatus();
    }, 10000);

    const layersTimer = window.setInterval(() => {
      if (!document.hidden && psRunningRef.current) refreshLayers();
    }, 15000);

    const handleVisibility = () => {
      if (!document.hidden) {
        refreshPsStatus();
        if (psRunningRef.current) refreshLayers();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    composerRef.current?.focus();

    return () => {
      window.clearInterval(statusTimer);
      window.clearInterval(layersTimer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [loadAiSettings, refreshLayers, refreshPsStatus]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, sending]);

  const applyPrompt = useCallback((prompt: string) => {
    composerRef.current?.setPrompt(prompt);
  }, []);

  const handleSendMessage = useCallback(
    async (text: string, currentAttachments: AttachmentItem[]) => {
      const userMsg: ChatMessage = {
        id: `u-${Date.now()}`,
        role: 'user',
        text: text || '(صورة مرفقة)',
        images: currentAttachments,
      };

      const apiHistory = messages.map((m) => {
        if (m.role === 'user' && m.images && m.images.length > 0) {
          const parts: Array<Record<string, unknown>> = [];
          if (m.text && m.text !== '(صورة مرفقة)') parts.push({ type: 'text', text: m.text });
          m.images.forEach((img) => parts.push({ type: 'image_url', image_url: { url: img.data_url || img.url } }));
          return { role: 'user', content: parts };
        }
        return { role: m.role, content: m.text };
      });

      const contentParts: Array<Record<string, unknown>> = [];
      if (text) contentParts.push({ type: 'text', text });
      currentAttachments.forEach((att) =>
        contentParts.push({ type: 'image_url', image_url: { url: att.data_url || att.url } })
      );

      setMessages((prev) => [...prev, userMsg]);
      setSending(true);

      try {
        const resp = await fetch('/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiHistory,
            message: text,
            content_parts: contentParts,
          }),
        });
        const data = await resp.json();

        if (data.error) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              text: `[تنبيه] ${data.detail || data.error}\n\nيرجى التأكد من اتصال الفوتوشوب والمحاولة مرة أخرى.`,
            },
          ]);
        } else {
          if (data.model) {
            setAiSettings((prev) => ({ ...prev, model: data.model }));
          }
          const actions: McpActionEntry[] = Array.isArray(data.actions_executed) ? data.actions_executed : [];
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              text: data.reply,
              actions,
            },
          ]);
          if (actions.length > 0) {
            actions.forEach(pushActionToHistory);
            const okCount = actions.filter((a) => a.success).length;
            showToast(
              okCount > 0 ? `تم تنفيذ ${okCount} إجراء في الفوتوشوب بنجاح` : 'تعذر تنفيذ الإجراء — تأكد من وجود مستند نشط',
              okCount > 0 ? 'success' : 'error'
            );
            window.setTimeout(() => refreshLayers(true), 450);
            window.setTimeout(refreshPsStatus, 450);
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            text: `[خطأ في الاتصال] ${msg}. يرجى التأكد من تشغيل السيرفر.`,
          },
        ]);
      } finally {
        setSending(false);
        composerRef.current?.focus();
      }
    },
    [messages, pushActionToHistory, refreshLayers, refreshPsStatus, showToast]
  );

  const handleRunRecipe = useCallback(
    async (recipe: QuickRecipeDef) => {
      if (runningRecipe) return;
      setRunningRecipe(recipe.id);
      showToast(`جارٍ تنفيذ: ${recipe.label}`, 'info');

      try {
        const r = await fetch('/api/ps/recipe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ recipe: recipe.id }),
        });
        const data = await r.json();
        const actEntry: McpActionEntry = {
          tool: data.tool || `recipe:${recipe.id}`,
          args: data.args || { recipe: recipe.id },
          success: Boolean(data.success),
          summary: data.result || data.error || recipe.label,
        };
        pushActionToHistory(actEntry);

        if (data.success) {
          showToast(`تم إنجاز: ${recipe.label}`, 'success');
          setMessages((prev) => [
            ...prev,
            {
              id: `r-${Date.now()}`,
              role: 'assistant',
              text: `تم تنفيذ **${recipe.label}** في الفوتوشوب بنجاح.`,
              actions: [actEntry],
            },
          ]);
          window.setTimeout(() => refreshLayers(true), 500);
        } else {
          showToast(`تعذر تنفيذ: ${recipe.label}`, 'error');
          setMessages((prev) => [
            ...prev,
            {
              id: `r-${Date.now()}`,
              role: 'assistant',
              text: `تعذر تنفيذ **${recipe.label}**.\n\nتأكد أن الفوتوشوب مفتوح ويحتوي على مستند نشط.`,
              actions: [actEntry],
            },
          ]);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        showToast(`خطأ في الاتصال: ${msg}`, 'error');
      } finally {
        setRunningRecipe(null);
        refreshPsStatus();
      }
    },
    [pushActionToHistory, refreshLayers, refreshPsStatus, runningRecipe, showToast]
  );

  const handleLaunchPhotoshop = useCallback(async () => {
    setLaunchingPs(true);
    try {
      await fetch('/api/ps/launch', { method: 'POST' });
      window.setTimeout(refreshPsStatus, 4000);
      window.setTimeout(refreshPsStatus, 8000);
    } finally {
      window.setTimeout(() => setLaunchingPs(false), 3000);
    }
  }, [refreshPsStatus]);

  const handleSelectLayer = useCallback(
    async (layerName: string) => {
      setSelectedLayer(layerName);
      try {
        await fetch('/api/ps/tool', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool: 'photoshop_select_layer_by_name', args: { name: layerName } }),
        });
        showToast(`تم تحديد الطبقة: ${layerName}`, 'info');
      } catch {
        /* ignore */
      }
      applyPrompt(`عدّل طبقة "${layerName}": `);
    },
    [applyPrompt, showToast]
  );

  const handleHistoryStep = useCallback(
    async (action: 'undo' | 'redo') => {
      if (action === 'undo') setUndoing(true);
      else setRedoing(true);

      try {
        const r = await fetch('/api/ps/history', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action, steps: 1 }),
        });
        const data = await r.json();
        const okMsg = action === 'undo' ? 'تم التراجع خطوة واحدة' : 'تمت الإعادة خطوة واحدة';
        const errMsg = action === 'undo' ? 'تعذر التراجع' : 'تعذر الإعادة';
        showToast(data.success ? okMsg : data.error || errMsg, data.success ? 'info' : 'error');
        window.setTimeout(() => refreshLayers(true), 450);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        showToast(msg, 'error');
      } finally {
        if (action === 'undo') setUndoing(false);
        else setRedoing(false);
      }
    },
    [refreshLayers, showToast]
  );

  const handleRerunAction = useCallback(
    async (entry: McpActionEntry, idx: number) => {
      setRerunningIdx(idx);
      try {
        const r = await fetch('/api/ps/tool', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ tool: entry.tool, args: entry.args || {} }),
        });
        const data = await r.json();
        showToast(data.success ? `تم تنفيذ ${entry.tool}` : data.error || 'فشل التنفيذ', data.success ? 'success' : 'error');
        window.setTimeout(() => refreshLayers(true), 450);
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        showToast(msg, 'error');
      } finally {
        setRerunningIdx(null);
      }
    },
    [refreshLayers, showToast]
  );

  const handleClearHistory = useCallback(() => {
    localStorage.removeItem(MCP_HISTORY_KEY);
    setActionHistory([]);
  }, []);

  const handleOpenWatcher = useCallback(async () => {
    try {
      const r = await fetch('/api/ps/watcher');
      const data = await r.json();
      setWatcherPath(data.watcher_path || '');
    } catch {
      setWatcherPath('');
    }
    setWatcherOpen(true);
  }, []);

  const handleConfirmNewChat = useCallback(() => {
    setMessages([]);
    composerRef.current?.clear();
    setNewChatDialogOpen(false);
  }, []);

  const handleOpenNewChat = useCallback(() => setNewChatDialogOpen(true), []);
  const handleRefreshLayersBtn = useCallback(() => refreshLayers(true), [refreshLayers]);

  const isRunning = Boolean(psStatus?.photoshop_running || psStatus?.running);
  const hasDoc = isRunning && psStatus?.document?.status === 'open';
  const docName = hasDoc ? psStatus?.document?.name || '' : '';

  const psLabel = !psStatus
    ? 'جارٍ التحقق...'
    : hasDoc
      ? docName || 'متصل'
      : isRunning
        ? 'الفوتوشوب مفتوح'
        : 'غير مشغّل';

  const statusHint = !psStatus
    ? 'جارٍ التحقق...'
    : hasDoc
      ? 'تحكم مباشر عبر photoshop-mcp'
      : isRunning
        ? 'الفوتوشوب نشط وجاهز'
        : 'شغّل الفوتوشوب للتحكم المباشر';

  const modelDisplay = useMemo(() => formatModelDisplay(aiSettings.model), [aiSettings.model]);

  const toolbarItems = useMemo(
    () => [
      <div key="brand" className="toolbar-brand-group">
        <PsLogoMark size={22} />
        <ToolbarTitle title="PhotoshopSlave" />
      </div>,
      'spacer' as const,
      <Glass
        key="ps-pill"
        variant="regular"
        style={{ borderRadius: 999, padding: '5px 12px' }}
        className="ps-pill-glass"
      >
        <div className="ps-pill-inner">
          <span className={`status-dot ${isRunning ? 'connected' : psStatus ? 'disconnected' : ''}`} />
          <span className="ps-pill-label">{psLabel}</span>
        </div>
      </Glass>,
      !isRunning && psStatus ? (
        <Button key="launch-ps" size="sm" loading={launchingPs} onClick={handleLaunchPhotoshop}>
          تشغيل
        </Button>
      ) : null,
      <Button
        key="model-btn"
        size="sm"
        icon={<SparkIcon />}
        onClick={() => setSettingsOpen(true)}
        title={`إعدادات AI — ${aiSettings.provider}: ${aiSettings.model}`}
      >
        <span className="model-name-chip">{modelDisplay}</span>
      </Button>,
      <SidebarTrigger key="sidebar-trigger" aria-label="إظهار أو إخفاء اللوحة الجانبية" />,
    ],
    [
      aiSettings.model,
      aiSettings.provider,
      handleLaunchPhotoshop,
      isRunning,
      launchingPs,
      modelDisplay,
      psLabel,
      psStatus,
    ]
  );

  return (
    <SidebarProvider defaultOpen={true} shortcut="b" breakpoint={900} className="app-shell">
      <StudioBackdrop />

      <SidebarInset className="workspace-inset">
        <Toolbar
          aria-label="شريط التحكم العلوي"
          style={{ position: 'absolute', inset: '12px 16px auto', zIndex: 10 }}
          items={toolbarItems}
        />

        <QuickActionsBar runningRecipe={runningRecipe} onRunRecipe={handleRunRecipe} />

        <ScrollArea bar={112} foot={114} className="chat-scroll-area">
          <div className="messages-container">
            {messages.length === 0 ? (
              <div className="welcome-screen">
                <div className="welcome-logo-wrap">
                  <Glass
                    variant="regular"
                    tint="#38bdf8"
                    style={{ borderRadius: 20, padding: 12, display: 'inline-flex' }}
                  >
                    <PsLogoMark size={36} />
                  </Glass>
                </div>

                <h2>مساعد الفوتوشوب المباشر</h2>
                <p>نفّذ تعديلاتك مباشرة داخل الفوتوشوب عبر الأوامر النصية.</p>

                <div className="suggestion-grid">
                  {SUGGESTIONS.map((item) => (
                    <Glass
                      key={item.title}
                      interactive
                      role="button"
                      tabIndex={0}
                      style={{ borderRadius: 18, padding: '12px 14px' }}
                      className="suggestion-glass-card"
                      onClick={() => applyPrompt(item.prompt)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          applyPrompt(item.prompt);
                        }
                      }}
                    >
                      <div className="suggestion-card-inner">
                        <span className="suggestion-icon-minimal">
                          <RecipeIcon kind={item.icon} />
                        </span>
                        <span className="suggestion-title-minimal">{item.title}</span>
                      </div>
                    </Glass>
                  ))}
                </div>

                <Button size="sm" onClick={handleOpenWatcher}>
                  ربط يدوي احتياطي
                </Button>
              </div>
            ) : (
              <>
                <MessageList messages={messages} sending={sending} />
                <div ref={messagesEndRef} />
              </>
            )}
          </div>
        </ScrollArea>

        <Composer
          ref={composerRef}
          sending={sending}
          hasMessages={messages.length > 0}
          statusHint={statusHint}
          onSend={handleSendMessage}
          onNewChat={handleOpenNewChat}
          onToast={showToast}
        />
      </SidebarInset>

      <AppSidebar
        layers={layers}
        selectedLayer={selectedLayer}
        onSelectLayer={handleSelectLayer}
        onRefreshLayers={handleRefreshLayersBtn}
        undoing={undoing}
        redoing={redoing}
        onHistory={handleHistoryStep}
        actionHistory={actionHistory}
        rerunningIdx={rerunningIdx}
        onRerunAction={handleRerunAction}
        onClearHistory={handleClearHistory}
      />

      {settingsOpen && (
        <SettingsModal
          open={settingsOpen}
          onOpenChange={setSettingsOpen}
          currentSettings={aiSettings}
          onSaved={setAiSettings}
          onToast={showToast}
        />
      )}

      {watcherOpen && <WatcherModal open={watcherOpen} onOpenChange={setWatcherOpen} watcherPath={watcherPath} />}

      <Dialog
        open={newChatDialogOpen}
        onOpenChange={setNewChatDialogOpen}
        title="بدء محادثة جديدة؟"
        description="سيتم مسح المحادثة الحالية والعودة إلى شاشة البداية."
        actions={
          <>
            <Button onClick={() => setNewChatDialogOpen(false)}>إلغاء</Button>
            <Button destructive onClick={handleConfirmNewChat}>
              مسح والبدء
            </Button>
          </>
        }
      />

      <div className="toast-stack" aria-live="polite">
        {toasts.map((t) => (
          <Glass
            key={t.id}
            variant="regular"
            tint={t.type === 'success' ? '#10b981' : t.type === 'error' ? '#f43f5e' : '#38bdf8'}
            style={{ borderRadius: 999, padding: '8px 16px' }}
          >
            <div className="toast-inner">
              <span className={`status-dot ${t.type === 'success' ? 'connected' : t.type === 'error' ? 'error' : 'info'}`} />
              <span>{t.message}</span>
            </div>
          </Glass>
        ))}
      </div>
    </SidebarProvider>
  );
}

export default App;
