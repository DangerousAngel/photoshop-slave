import React, { forwardRef, useImperativeHandle, useRef, useState } from 'react';
import { Button, Glass } from 'glisse';
import type { AttachmentItem } from '../constants';
import { AttachIcon, PlusIcon, SendIcon } from '../icons';

export interface ComposerHandle {
  setPrompt: (text: string) => void;
  clear: () => void;
  focus: () => void;
}

interface ComposerProps {
  sending: boolean;
  hasMessages: boolean;
  statusHint: string;
  onSend: (text: string, attachments: AttachmentItem[]) => void;
  onNewChat: () => void;
  onToast: (message: string, type?: 'info' | 'success' | 'error') => void;
}

export const Composer = React.memo(
  forwardRef<ComposerHandle, ComposerProps>(
    ({ sending, hasMessages, statusHint, onSend, onNewChat, onToast }, ref) => {
      const [inputText, setInputText] = useState('');
      const [attachments, setAttachments] = useState<AttachmentItem[]>([]);
      const fileInputRef = useRef<HTMLInputElement>(null);
      const textareaRef = useRef<HTMLTextAreaElement>(null);

      const syncHeight = () => {
        const el = textareaRef.current;
        if (!el) return;
        el.style.height = 'auto';
        el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
      };

      useImperativeHandle(ref, () => ({
        setPrompt: (text: string) => {
          setInputText(text);
          window.setTimeout(() => {
            textareaRef.current?.focus();
            syncHeight();
          }, 0);
        },
        clear: () => {
          setInputText('');
          setAttachments([]);
          if (textareaRef.current) textareaRef.current.style.height = 'auto';
        },
        focus: () => {
          textareaRef.current?.focus();
        },
      }));

      const uploadFile = async (file: File) => {
        const data_url = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = (ev) => resolve(String(ev.target?.result || ''));
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const r = await fetch('/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: file.name, data_url }),
        });
        const data = await r.json();
        if (data.error) {
          onToast(data.error, 'error');
          return;
        }
        setAttachments((prev) => [...prev, data]);
      };

      const handleFileInput = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        for (const f of files) await uploadFile(f);
        e.target.value = '';
      };

      const triggerSend = () => {
        const trimmed = inputText.trim();
        if ((!trimmed && attachments.length === 0) || sending) return;
        const atts = [...attachments];
        setInputText('');
        setAttachments([]);
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
        onSend(trimmed, atts);
      };

      return (
        <div className="composer-floating">
          <div className="composer-center">
            {attachments.length > 0 && (
              <div className="attachments-preview">
                {attachments.map((att, idx) => (
                  <Glass key={`${att.name}-${idx}`} style={{ borderRadius: 14, padding: 3 }} className="attachment-glass">
                    <img src={att.url || att.data_url} alt={att.name} />
                    <button
                      type="button"
                      className="attachment-remove-btn"
                      aria-label="إزالة الصورة"
                      onClick={() => setAttachments((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      &times;
                    </button>
                  </Glass>
                ))}
              </div>
            )}

            <Glass variant="regular" style={{ borderRadius: 26, padding: '8px 10px' }} className="composer-glass">
              <div className="composer-row">
                <Button
                  icon={<AttachIcon />}
                  aria-label="إرفاق صورة للتحليل"
                  onClick={() => fileInputRef.current?.click()}
                />
                <input ref={fileInputRef} type="file" accept="image/*" multiple hidden onChange={handleFileInput} />

                <textarea
                  ref={textareaRef}
                  className="composer-textarea"
                  value={inputText}
                  onChange={(e) => {
                    setInputText(e.target.value);
                    syncHeight();
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && (!e.shiftKey || e.ctrlKey || e.metaKey)) {
                      e.preventDefault();
                      triggerSend();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onDrop={async (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const files = Array.from(e.dataTransfer.files).filter((f) => f.type.startsWith('image/'));
                    for (const f of files) await uploadFile(f);
                  }}
                  onPaste={async (e) => {
                    const items = Array.from(e.clipboardData.items);
                    for (const item of items) {
                      if (item.type.startsWith('image/')) {
                        const f = item.getAsFile();
                        if (f) await uploadFile(f);
                      }
                    }
                  }}
                  placeholder="اكتب طلبك... وسينفذه المساعد مباشرة في الفوتوشوب (Enter للإرسال)"
                  rows={1}
                />

                <Button
                  variant="filled"
                  icon={<SendIcon />}
                  loading={sending}
                  disabled={!inputText.trim() && attachments.length === 0}
                  aria-label="إرسال"
                  onClick={triggerSend}
                />
              </div>
            </Glass>

            <div className="composer-footer">
              {hasMessages && (
                <Button size="sm" icon={<PlusIcon />} onClick={onNewChat}>
                  محادثة جديدة
                </Button>
              )}
              <span className="composer-hint">{statusHint}</span>
            </div>
          </div>
        </div>
      );
    }
  )
);
Composer.displayName = 'Composer';
