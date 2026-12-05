export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatModelDisplay(modelId: string): string {
  if (!modelId) return 'ذكاء اصطناعي نشط';
  const parts = modelId.split('/');
  return parts[parts.length - 1].replace(':free', '');
}

export function formatMessageHtml(text: string): string {
  let cleanText = String(text || '')
    .replace(/<mcp_calls>[\s\S]*?<\/mcp_calls>/gi, '')
    .replace(/```(?:jsx|javascript|js|json|mcp_json)?\s*\n?[\s\S]*?```/gi, '')
    .trim();

  if (!cleanText) {
    cleanText = 'تم تنفيذ الأمر المطلوب مباشرة في الفوتوشوب.';
  }

  let html = escapeHtml(cleanText);
  html = html.replace(/`([^`]+)`/g, '<code>$1</code>');
  html = html.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*(.+?)\*/g, '<em>$1</em>');
  html = html.replace(/###(.+)/g, '<h4>$1</h4>');
  html = html.replace(/##(.+)/g, '<h3>$1</h3>');
  html = html.replace(/\n/g, '<br>');
  html = html.replace(/<br><br>/g, '</p><p>');
  html = `<p>${html}</p>`.replace(/<p><\/p>/g, '');

  html = html.replace(/(<p>)?((?:[-•] .+?<br>)+)(<\/p>)?/g, (match, _p1, listContent) => {
    const items = listContent
      .split(/<br>/)
      .filter((s: string) => s.trim().match(/^[-•] /))
      .map((s: string) => `<li>${s.trim().replace(/^[-•] /, '')}</li>`)
      .join('');
    return items ? `<ul>${items}</ul>` : match;
  });

  html = html.replace(/(<p>)?((?:\d+\. .+?<br>)+)(<\/p>)?/g, (match, _p1, listContent) => {
    const items = listContent
      .split(/<br>/)
      .filter((s: string) => s.trim().match(/^\d+\. /))
      .map((s: string) => `<li>${s.trim().replace(/^\d+\. /, '')}</li>`)
      .join('');
    return items ? `<ol>${items}</ol>` : match;
  });

  return html;
}
