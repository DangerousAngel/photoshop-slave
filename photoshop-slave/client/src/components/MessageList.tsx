import React, { useMemo } from 'react';
import { Glass, Spinner } from 'glisse';
import type { ChatMessage } from '../constants';
import { PsLogoMark, UserIcon } from '../icons';
import { formatMessageHtml } from '../utils/format';

const MessageRow: React.FC<{ msg: ChatMessage }> = React.memo(({ msg }) => {
  const renderedHtml = useMemo(() => formatMessageHtml(msg.text), [msg.text]);

  return (
    <div className={`message-row ${msg.role}-row`}>
      <Glass
        variant="regular"
        tint={msg.role === 'assistant' ? '#38bdf8' : undefined}
        style={{ borderRadius: '50%', width: 32, height: 32, flexShrink: 0 }}
        className="message-avatar-glass"
      >
        {msg.role === 'assistant' ? <PsLogoMark size={18} /> : <UserIcon />}
      </Glass>

      <div className="message-body-col">
        <div className="message-meta">{msg.role === 'assistant' ? 'PhotoshopSlave' : 'أنت'}</div>

        {msg.images && msg.images.length > 0 && (
          <div className="message-images">
            {msg.images.map((img, idx) => (
              <Glass
                key={`${msg.id}-img-${idx}`}
                style={{ borderRadius: 14, padding: 3 }}
                className="message-image-glass"
              >
                <img src={img.url || img.data_url} alt={img.name || 'image'} loading="lazy" />
              </Glass>
            ))}
          </div>
        )}

        <Glass
          variant="regular"
          tint={msg.role === 'user' ? '#38bdf8' : undefined}
          style={{ borderRadius: 20, padding: '11px 16px' }}
          className="message-bubble-glass"
        >
          <div className="message-text" dangerouslySetInnerHTML={{ __html: renderedHtml }} />

          {msg.role === 'assistant' && msg.actions && msg.actions.length > 0 && (
            <div className="mcp-actions-box">
              {msg.actions.map((act, idx) => (
                <Glass
                  key={`${msg.id}-act-${idx}`}
                  variant="regular"
                  tint={act.success ? '#10b981' : '#f43f5e'}
                  style={{ borderRadius: 12, padding: '6px 12px' }}
                >
                  <div className="mcp-action-inner">
                    <span className={`status-dot ${act.success ? 'connected' : 'error'}`} />
                    <span className="mcp-action-tool">{act.tool || 'photoshop-mcp'}</span>
                    <span className="mcp-action-text">
                      {act.summary || (act.success ? 'تم التنفيذ بنجاح' : act.error || 'تعذر التنفيذ')}
                    </span>
                  </div>
                </Glass>
              ))}
            </div>
          )}
        </Glass>
      </div>
    </div>
  );
});
MessageRow.displayName = 'MessageRow';

export const MessageList: React.FC<{ messages: ChatMessage[]; sending: boolean }> = React.memo(
  ({ messages, sending }) => {
    return (
      <div className="messages-list">
        {messages.map((msg) => (
          <MessageRow key={msg.id} msg={msg} />
        ))}

        {sending && (
          <div className="message-row assistant-row">
            <Glass
              variant="regular"
              tint="#38bdf8"
              style={{ borderRadius: '50%', width: 32, height: 32, flexShrink: 0 }}
              className="message-avatar-glass"
            >
              <PsLogoMark size={18} />
            </Glass>
            <div className="message-body-col">
              <Glass variant="regular" style={{ borderRadius: 20, padding: '10px 16px' }}>
                <div className="typing-row">
                  <Spinner size="sm" aria-label="جارٍ التنفيذ في الفوتوشوب" />
                  <span>جارٍ التنفيذ في الفوتوشوب...</span>
                </div>
              </Glass>
            </div>
          </div>
        )}
      </div>
    );
  }
);
MessageList.displayName = 'MessageList';
