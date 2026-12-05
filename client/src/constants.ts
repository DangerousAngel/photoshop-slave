export interface ModelOption {
  id: string;
  name: string;
}

export interface ProviderPreset {
  name: string;
  defaultUrl: string;
  needsKey: boolean;
  keyPlaceholder: string;
  models: ModelOption[];
}

export type ProviderKey = 'openrouter' | 'openai' | 'gemini' | 'groq' | 'deepseek' | 'custom';

export const PROVIDER_PRESETS: Record<ProviderKey, ProviderPreset> = {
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
      { id: 'openai/gpt-4o', name: 'GPT-4o' },
    ],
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
      { id: 'o3-mini', name: 'o3-mini (استدلال متقدم)' },
    ],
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
      { id: 'gemini-4-carbon', name: 'Gemini 4 Carbon (الأقوى في الاستدلال)' },
    ],
  },
  groq: {
    name: 'Groq',
    defaultUrl: 'https://api.groq.com/openai/v1/chat/completions',
    needsKey: true,
    keyPlaceholder: 'gsk_...',
    models: [
      { id: 'llama-3.3-70b-versatile', name: 'Llama 3.3 70B Versatile' },
      { id: 'llama-3.1-8b-instant', name: 'Llama 3.1 8B Instant (فائق السرعة)' },
      { id: 'mixtral-8x7b-32768', name: 'Mixtral 8x7B' },
    ],
  },
  deepseek: {
    name: 'DeepSeek',
    defaultUrl: 'https://api.deepseek.com/chat/completions',
    needsKey: true,
    keyPlaceholder: 'sk-...',
    models: [
      { id: 'deepseek-chat', name: 'DeepSeek V3 (Chat)' },
      { id: 'deepseek-reasoner', name: 'DeepSeek R1 (Reasoner)' },
    ],
  },
  custom: {
    name: 'مخصص / محلي',
    defaultUrl: 'http://localhost:11434/v1/chat/completions',
    needsKey: false,
    keyPlaceholder: 'اختياري في النماذج المحلية (Optional)',
    models: [
      { id: 'llama3.2', name: 'Ollama: llama3.2' },
      { id: 'qwen2.5-coder:7b', name: 'Ollama: qwen2.5-coder' },
      { id: 'mistral', name: 'Ollama: mistral' },
    ],
  },
};

export interface AiSettings {
  provider: ProviderKey;
  apiKeyMasked: string;
  hasApiKey: boolean;
  model: string;
  apiUrl: string;
}

export interface PsStatusData {
  running?: boolean;
  photoshop_running?: boolean;
  document?: {
    status?: string;
    name?: string;
    zoom?: string;
    layer?: string;
    mode?: string;
  };
}

export interface LayerItem {
  name: string;
  kind?: string;
  visible?: boolean;
  opacity?: number;
}

export interface McpActionEntry {
  tool: string;
  args: Record<string, unknown>;
  success?: boolean;
  summary: string;
  error?: string;
  ts?: number;
}

export interface AttachmentItem {
  url?: string;
  data_url?: string;
  name: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  images?: AttachmentItem[];
  actions?: McpActionEntry[];
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'info' | 'success' | 'error';
}

export interface QuickRecipeDef {
  id: string;
  label: string;
  title: string;
  icon:
    | 'scissors'
    | 'portrait'
    | 'layers'
    | 'globe'
    | 'carousel'
    | 'dodge'
    | 'freq'
    | 'cinema'
    | 'teal'
    | 'bw'
    | 'vintage'
    | 'fade'
    | 'watermark'
    | 'social';
}

export const QUICK_RECIPES: QuickRecipeDef[] = [
  { id: 'remove_background', label: 'حذف الخلفية', title: 'عزل العنصر الأساسي وحذف الخلفية', icon: 'scissors' },
  { id: 'enhance_portrait', label: 'تحسين البورتريه', title: 'تنعيم البشرة وتحسين إضاءة الوجه', icon: 'portrait' },
  { id: 'organize_layers', label: 'تنظيم الطبقات', title: 'تنظيم وترتيب الطبقات في مجموعات تلقائياً', icon: 'layers' },
  { id: 'export_web', label: 'تصدير ويب', title: 'تحويل sRGB وتصدير صورة محسنة للويب', icon: 'globe' },
  { id: 'carousel', label: 'كاروسيل', title: 'تقسيم التصميم إلى شرائح كاروسيل', icon: 'carousel' },
  { id: 'dodge_burn_setup', label: 'Dodge & Burn', title: 'إنشاء طبقة Dodge and Burn رمادية', icon: 'dodge' },
  { id: 'frequency_separation', label: 'فصل تردد', title: 'فصل التردد للريتاش المتقدم', icon: 'freq' },
  { id: 'color_grade_cinematic', label: 'تدرج سينمائي', title: 'تطبيق درجات لونية سينمائية هادئة', icon: 'cinema' },
  { id: 'color_grade_teal_orange', label: 'Teal & Orange', title: 'تدرج لوني Teal & Orange احترافي', icon: 'teal' },
  { id: 'color_grade_bw', label: 'أبيض وأسود', title: 'تحويل احترافي إلى أبيض وأسود', icon: 'bw' },
  { id: 'color_grade_vintage', label: 'طابع فينتاج', title: 'تطبيق طابع فينتاج كلاسيكي دافئ', icon: 'vintage' },
  { id: 'gradient_fade', label: 'تلاشي متدرج', title: 'إضافة تلاشي متدرج ناعم للطبقة', icon: 'fade' },
  { id: 'watermark', label: 'علامة مائية', title: 'إضافة توقيع أو علامة مائية', icon: 'watermark' },
  { id: 'export_social', label: 'تصدير سوشيال', title: 'تصدير نسخة مربعة للمنصات الاجتماعية', icon: 'social' },
];

export const SUGGESTIONS = [
  {
    title: 'عزل الموضوع وحذف الخلفية',
    desc: 'تحديد العنصر وإنشاء قناع شفاف فوري',
    prompt: 'احذف خلفية الصورة الحالية واعزل العنصر الرئيسي في طبقة مستقلة.',
    icon: 'scissors' as const,
  },
  {
    title: 'إضافة نصوص وتنسيقها',
    desc: 'إنشاء طبقات نصية وتحديد الحجم واللون فوراً',
    prompt: "أضف طبقة نص جديدة بعنوان 'Photoshop AI' بحجم 48 نقطة في منتصف المستند.",
    icon: 'text' as const,
  },
  {
    title: 'إعداد فصل التردد',
    desc: 'إنشاء طبقات الألوان والملمس لتنعيم البشرة',
    prompt: 'قم بتطبيق فصل التردد (Frequency Separation) على المستند الحالي للريتاش.',
    icon: 'freq' as const,
  },
  {
    title: 'تدرج لوني سينمائي',
    desc: 'إضافة طبقات تعديل الألوان والتباين مباشرة',
    prompt: 'طبّق تدرجاً لونياً سينمائياً (Cinematic Color Grade) على المستند المفتوح.',
    icon: 'cinema' as const,
  },
];

export const QUICK_PILLS = [
  { label: 'تغيير الحجم 1920×1080', prompt: 'غيّر حجم المستند المفتوح إلى عرض 1920 وارتفاع 1080 بكسل.' },
  { label: 'إعداد Dodge & Burn', prompt: 'أنشئ طبقة Dodge & Burn جاهزة للرسم على المستند الحالي.' },
  { label: 'تحديد الموضوع', prompt: 'حدد الموضوع الرئيسي في الصورة الحالية.' },
  { label: 'تنظيم الطبقات', prompt: 'نظّم ورتّب طبقات المستند الحالي في مجموعات.' },
];

export const MCP_HISTORY_KEY = 'psslave_mcp_action_history';
