import React, { useEffect, useState } from 'react';
import { Button, Glass, Input, Modal, Select } from 'glisse';
import { PROVIDER_PRESETS, type AiSettings, type ProviderKey } from '../constants';
import { EyeIcon } from '../icons';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentSettings: AiSettings;
  onSaved: (updated: AiSettings) => void;
  onToast: (message: string, type?: 'info' | 'success' | 'error') => void;
}

const PROVIDER_ITEMS = [
  { value: 'openrouter', label: 'OpenRouter (متعدد النماذج — خيارات مجانية ومدفوعة)' },
  { value: 'openai', label: 'OpenAI (GPT-4o, GPT-4o-mini, o3-mini)' },
  { value: 'gemini', label: 'Google Gemini (Gemini 3.8 / 4.0)' },
  { value: 'groq', label: 'Groq (سرعة استجابة فائقة)' },
  { value: 'deepseek', label: 'DeepSeek (V3 / R1)' },
  { value: 'custom', label: 'مخصص / محلي (Ollama, LM Studio, Custom)' },
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onOpenChange,
  currentSettings,
  onSaved,
  onToast,
}) => {
  const [provider, setProvider] = useState<ProviderKey>(currentSettings.provider || 'openrouter');
  const [apiKey, setApiKey] = useState('');
  const [showKey, setShowKey] = useState(false);
  const [model, setModel] = useState('');
  const [customModel, setCustomModel] = useState('');
  const [apiUrl, setApiUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; text: string } | null>(null);

  useEffect(() => {
    if (!open) return;
    const prov = currentSettings.provider || 'openrouter';
    const preset = PROVIDER_PRESETS[prov] || PROVIDER_PRESETS.openrouter;
    setProvider(prov);
    setApiKey(currentSettings.apiKeyMasked || '');
    setShowKey(false);
    setApiUrl(currentSettings.apiUrl || preset.defaultUrl);
    setTestResult(null);

    const matched = preset.models.some((m) => m.id === currentSettings.model);
    if (matched) {
      setModel(currentSettings.model);
      setCustomModel('');
    } else if (currentSettings.model) {
      setModel('__custom__');
      setCustomModel(currentSettings.model);
    } else {
      setModel(preset.models[0]?.id || '__custom__');
      setCustomModel('');
    }
  }, [open, currentSettings]);

  const preset = PROVIDER_PRESETS[provider] || PROVIDER_PRESETS.openrouter;
  const modelItems = [
    ...preset.models.map((m) => ({ value: m.id, label: m.name })),
    { value: '__custom__', label: 'أخرى / إدخال نموذج مخصص...' },
  ];

  const resolvedModel = model === '__custom__' ? customModel.trim() : model;

  const handleProviderChange = (nextVal: string) => {
    const nextProv = (nextVal as ProviderKey) || 'openrouter';
    const nextPreset = PROVIDER_PRESETS[nextProv] || PROVIDER_PRESETS.openrouter;
    setProvider(nextProv);
    setModel(nextPreset.models[0]?.id || '__custom__');
    setCustomModel('');
    setTestResult(null);

    const trimmedUrl = apiUrl.trim();
    const isOtherDefault = Object.values(PROVIDER_PRESETS).some((p) => p.defaultUrl === trimmedUrl);
    if (!trimmedUrl || isOtherDefault) {
      setApiUrl(nextPreset.defaultUrl);
    }

    if (nextProv === currentSettings.provider) {
      setApiKey(currentSettings.apiKeyMasked || '');
    } else {
      setApiKey('');
    }
  };

  const handleTest = async () => {
    if (!resolvedModel) {
      onToast('يرجى تحديد أو إدخال معرف النموذج أولاً', 'error');
      return;
    }
    if (!apiUrl.trim()) {
      onToast('يرجى تحديد رابط الـ API أولاً', 'error');
      return;
    }

    setTesting(true);
    setTestResult(null);
    try {
      const resp = await fetch('/api/settings/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          apiKey: apiKey.trim(),
          model: resolvedModel,
          apiUrl: apiUrl.trim(),
        }),
      });
      const data = await resp.json();
      if (data.success) {
        setTestResult({ ok: true, text: data.message || 'الاتصال ناجح!' });
      } else {
        setTestResult({ ok: false, text: data.error || 'فشل الاتصال بالواجهة' });
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      setTestResult({ ok: false, text: `خطأ في الاتصال: ${msg}` });
    } finally {
      setTesting(false);
    }
  };

  const handleSave = async () => {
    if (!resolvedModel) {
      onToast('يرجى تحديد أو إدخال معرف النموذج', 'error');
      return;
    }
    if (!apiUrl.trim()) {
      onToast('يرجى تحديد رابط واجهة الـ API', 'error');
      return;
    }

    setSaving(true);
    try {
      const resp = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          apiKey: apiKey.trim(),
          model: resolvedModel,
          apiUrl: apiUrl.trim(),
        }),
      });
      const data = await resp.json();
      if (data.success) {
        onSaved({
          provider: data.settings.provider,
          apiKeyMasked: data.settings.apiKeyMasked,
          hasApiKey: Boolean(data.settings.hasApiKey),
          model: data.settings.model,
          apiUrl: data.settings.apiUrl,
        });
        onOpenChange(false);
        onToast('تم حفظ إعدادات الذكاء الاصطناعي وتطبيقها بنجاح', 'success');
      } else {
        onToast(data.error || 'تعذر حفظ الإعدادات', 'error');
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      onToast(`فشل الحفظ: ${msg}`, 'error');
    } finally {
      setSaving(false);
    }
  };

  const keySaved = provider === currentSettings.provider && currentSettings.hasApiKey;

  return (
    <Modal open={open} onOpenChange={onOpenChange} size="md">
      <Modal.Header>
        <Modal.Title>إعدادات مزود الذكاء الاصطناعي</Modal.Title>
        <Modal.Close aria-label="إغلاق" />
      </Modal.Header>

      <Modal.Body>
        <div className="settings-form">
          <div className="form-field">
            <label className="field-label" htmlFor="glisse-provider">
              مزود الخدمة (Provider)
            </label>
            <Select
              id="glisse-provider"
              aria-label="مزود الخدمة"
              items={PROVIDER_ITEMS}
              value={provider}
              onValueChange={handleProviderChange}
              style={{ width: '100%' }}
            />
          </div>

          <div className="form-field">
            <div className="field-label-row">
              <label className="field-label" htmlFor="glisse-apikey">
                مفتاح API (API Key)
              </label>
              <span className={`key-badge ${keySaved ? 'saved' : 'none'}`}>
                {keySaved ? 'مفتاح محفوظ' : provider === 'custom' ? 'اختياري' : 'لم يُدخل مفتاح'}
              </span>
            </div>
            <Input
              id="glisse-apikey"
              aria-label="مفتاح API"
              type={showKey ? 'text' : 'password'}
              value={apiKey}
              onValueChange={setApiKey}
              placeholder={preset.keyPlaceholder}
              autoComplete="off"
              className="ltr-input"
              trailing={
                <Button
                  size="sm"
                  icon={<EyeIcon off={showKey} />}
                  aria-label={showKey ? 'إخفاء المفتاح' : 'إظهار المفتاح'}
                  onClick={() => setShowKey((prev) => !prev)}
                />
              }
            />
            <span className="field-hint">
              {keySaved
                ? 'المفتاح مخزن حالياً في .env. اتركه كما هو للاحتفاظ به، أو أدخل مفتاحاً جديداً لتحديثه.'
                : provider === 'custom'
                  ? 'النماذج المحلية (مثل Ollama) لا تتطلب مفتاح API في العادة.'
                  : 'أدخل مفتاح الـ API الخاص بهذا المزود للبدء.'}
            </span>
          </div>

          <div className="form-field">
            <label className="field-label" htmlFor="glisse-model">
              النموذج (Model)
            </label>
            <Select
              id="glisse-model"
              aria-label="النموذج"
              items={modelItems}
              value={model}
              onValueChange={(val) => setModel(val)}
              style={{ width: '100%' }}
            />
          </div>

          {model === '__custom__' && (
            <div className="form-field">
              <label className="field-label" htmlFor="glisse-custom-model">
                معرف النموذج المخصص (Custom Model ID)
              </label>
              <Input
                id="glisse-custom-model"
                aria-label="معرف النموذج المخصص"
                value={customModel}
                onValueChange={setCustomModel}
                placeholder="e.g. google/gemini-3.8-flash"
                className="ltr-input"
              />
            </div>
          )}

          <div className="form-field">
            <div className="field-label-row">
              <label className="field-label" htmlFor="glisse-apiurl">
                رابط واجهة API (Endpoint URL)
              </label>
              <Button size="sm" onClick={() => setApiUrl(preset.defaultUrl)}>
                استعادة الافتراضي
              </Button>
            </div>
            <Input
              id="glisse-apiurl"
              aria-label="رابط واجهة API"
              value={apiUrl}
              onValueChange={setApiUrl}
              placeholder={preset.defaultUrl}
              className="ltr-input"
            />
          </div>

          {testResult && (
            <Glass
              variant="regular"
              tint={testResult.ok ? '#10b981' : '#f43f5e'}
              style={{ borderRadius: 14, padding: '10px 14px' }}
            >
              <div className={`test-result-text ${testResult.ok ? 'ok' : 'err'}`}>{testResult.text}</div>
            </Glass>
          )}
        </div>
      </Modal.Body>

      <Modal.Footer>
        <div className="modal-footer-split">
          <Button loading={testing} onClick={handleTest}>
            اختبار الاتصال
          </Button>
          <div className="modal-footer-end">
            <Modal.Close>إلغاء</Modal.Close>
            <Button variant="filled" loading={saving} onClick={handleSave}>
              حفظ وتطبيق
            </Button>
          </div>
        </div>
      </Modal.Footer>
    </Modal>
  );
};
