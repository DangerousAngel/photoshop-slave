/**
 * PhotoshopSlave — Node.js Server
 * Direct Photoshop Agent powered by @alisaitteke/photoshop-mcp (118 tools)
 * - No Live Preview (removed completely)
 * - No JSX scripts dumped to user — AI acts directly in Photoshop via photoshop-mcp tools
 */

import { fileURLToPath, pathToFileURL } from 'url';
import { dirname, join } from 'path';
import { existsSync, mkdirSync, readFileSync, writeFileSync, unlinkSync } from 'fs';
import { exec, spawn } from 'child_process';
import { promisify } from 'util';
import os from 'os';

const execAsync = promisify(exec);
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// ── Read .env manually ────────────────────────────────────────────────────────
const envPath = join(__dirname, '.env');
if (existsSync(envPath)) {
  const lines = readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx > 0) {
      const key = trimmed.substring(0, eqIdx).trim();
      const val = trimmed.substring(eqIdx + 1).trim();
      if (!process.env[key]) {
        process.env[key] = val.replace(/^["']|["']$/g, '');
      }
    }
  }
}

// ── Import Express & Open from @alisaitteke/photoshop-mcp node_modules ─────────
const mcpRoot = join(process.env.APPDATA || '', 'npm', 'node_modules', '@alisaitteke', 'photoshop-mcp');
const expressModulePath = join(mcpRoot, 'node_modules', 'express', 'index.js');
const openModulePath    = join(mcpRoot, 'node_modules', 'open', 'index.js');

let express, open;
try {
  express = (await import(pathToFileURL(expressModulePath).href)).default;
} catch (e) {
  express = (await import('express')).default;
}

try {
  open = (await import(pathToFileURL(openModulePath).href)).default;
} catch (e) {
  open = null;
}

// ── Load @alisaitteke/photoshop-mcp Server, ToolRegistry & Snippets ────────────
let mcpServer = null;
let psConn = null;
let PhotoshopAPIFactory = null;
let ExtendScriptSnippets = {};
let parseExtendScriptPayload = (v) => v;

try {
  const srvMod = await import(pathToFileURL(join(mcpRoot, 'dist', 'core', 'server.js')).href);
  const apiMod = await import(pathToFileURL(join(mcpRoot, 'dist', 'api', 'photoshop-api.js')).href);
  const esMod  = await import(pathToFileURL(join(mcpRoot, 'dist', 'api', 'extendscript.js')).href);
  const resMod = await import(pathToFileURL(join(mcpRoot, 'dist', 'utils', 'extendscript-result.js')).href);

  PhotoshopAPIFactory = apiMod.PhotoshopAPIFactory;
  ExtendScriptSnippets = esMod.ExtendScriptSnippets || {};
  if (resMod.parseExtendScriptPayload) {
    parseExtendScriptPayload = resMod.parseExtendScriptPayload;
  }

  mcpServer = new srvMod.PhotoshopMCPServer({ serverVersion: '1.0.0' });
  psConn = mcpServer.session.getConnection();

  // Ensure photoshopInfo is always available so PhotoshopAPIFactory never throws "Photoshop info not available"
  const defaultPsInfo = {
    path: 'C:\\Program Files\\Adobe\\Adobe Photoshop 2021\\Photoshop.exe',
    version: '24.0',
    supportsUXP: false
  };
  psConn.photoshopInfo = defaultPsInfo;
  psConn.getPhotoshopInfo = () => psConn.photoshopInfo || defaultPsInfo;

  console.log(`[MCP] Loaded @alisaitteke/photoshop-mcp with ${mcpServer.toolRegistry.count()} registered MCP tools.`);
} catch (err) {
  console.warn('[MCP] Warning loading photoshop-mcp:', err.message);
}

// ── Hot-Folder Watcher Setup (Fail-Safe Bridge) ────────────────────────────────
const SLAVE_ROOT  = join(os.homedir(), 'PhotoshopSlave');
const TO_FOLDER   = join(SLAVE_ROOT, 'ToPhotoshop');
const FROM_FOLDER = join(SLAVE_ROOT, 'FromPhotoshop');
mkdirSync(TO_FOLDER, { recursive: true });
mkdirSync(FROM_FOLDER, { recursive: true });

const WATCHER_JSX_PATH = join(SLAVE_ROOT, 'PhotoshopSlaveWatcher.jsx');
const WATCHER_JSX_CONTENT = `#target photoshop
/* PhotoshopSlave Watcher - Run once per session via File > Scripts > Browse */
var TO_FOLDER   = new Folder("${TO_FOLDER.replace(/\\/g, '/')}");
var FROM_FOLDER = new Folder("${FROM_FOLDER.replace(/\\/g, '/')}");
if (!TO_FOLDER.exists) TO_FOLDER.create();
if (!FROM_FOLDER.exists) FROM_FOLDER.create();

if (typeof __psSlaveRunning !== "undefined" && __psSlaveRunning) {
    alert("PhotoshopSlave watcher is already active.");
} else {
    __psSlaveRunning = true;
    function pollSlave() {
        try {
            var files = TO_FOLDER.getFiles("*.jsx");
            for (var i = 0; i < files.length; i++) {
                var f = files[i];
                if (f.size < 1) continue;
                f.open("r");
                var code = f.read();
                f.close();
                var result;
                try {
                    result = eval(code);
                    var outStr = "OK";
                    if (result !== null && result !== undefined) {
                        outStr = (typeof result === "object" && result.toSource) ? result.toSource() : String(result);
                    }
                    var out = new File(FROM_FOLDER.fsName + "/" + f.name.replace(/\\.jsx$/i, ".txt"));
                    out.open("w");
                    out.write(outStr);
                    out.close();
                } catch(err) {
                    var errF = new File(FROM_FOLDER.fsName + "/" + f.name.replace(/\\.jsx$/i, ".err.txt"));
                    errF.open("w");
                    errF.write("ERROR: " + err.message);
                    errF.close();
                }
                f.remove();
            }
        } catch(e) {}
    }
    try {
        var ntf = app.notifiers.add("idle", new File(TO_FOLDER.parent.fsName + "/PhotoshopSlaveWatcher.jsx"));
    } catch(e) {}
    pollSlave();
    alert("PhotoshopSlave Watcher Connected!");
}
`;
writeFileSync(WATCHER_JSX_PATH, WATCHER_JSX_CONTENT, 'utf8');

// ── Wrap Script in PhotoshopAPIFactory Safe Envelope ──────────────────────────
function wrapExtendScriptSafely(script) {
  const cleaned = String(script || '').replace(/^\s*#target\s+photoshop\s*\r?\n?/i, '').trim();
  if (cleaned.includes('__originalRulerUnits')) {
    return cleaned; // Already wrapped by PhotoshopAPIFactory
  }
  return `(function() {
  var __originalRulerUnits = null;
  var __originalTypeUnits = null;
  var __origDialogs = null;
  var __origAlert = null;
  try { __originalRulerUnits = app.preferences.rulerUnits; } catch (e) {}
  try { __originalTypeUnits = app.preferences.typeUnits; } catch (e) {}
  try { __origDialogs = app.displayDialogs; } catch (e) {}
  try { app.displayDialogs = DialogModes.NO; } catch (e) {}
  if (typeof alert !== 'undefined') {
    __origAlert = alert;
    alert = function(msg) { $.writeln('[MCP] ' + msg); };
  }
  try {
    try { app.preferences.rulerUnits = Units.PIXELS; } catch (e) {}
    try { app.preferences.typeUnits = TypeUnits.POINTS; } catch (e) {}
    var result = (function() {
      ${cleaned}
    })();
    if (typeof result === 'object' && result !== null) {
      return result.toSource ? result.toSource() : String(result);
    }
    return result !== undefined ? String(result) : 'OK';
  } catch (error) {
    return 'ERROR: ' + (error.message || String(error));
  } finally {
    try { if (__originalRulerUnits !== null) app.preferences.rulerUnits = __originalRulerUnits; } catch (e) {}
    try { if (__originalTypeUnits !== null) app.preferences.typeUnits = __originalTypeUnits; } catch (e) {}
    try { if (__origDialogs !== null) app.displayDialogs = __origDialogs; } catch (e) {}
    if (__origAlert !== null) { alert = __origAlert; }
  }
})();`;
}

// ── Override psConn.executeScript so all 118 MCP tools use fast COM + Hotfolder ─
if (psConn) {
  const rawExecutor = psConn.getExecutor();

  psConn.executeScript = async function (script, timeoutMs = 25000) {
    const wrapped = wrapExtendScriptSafely(script);

    // 1. Try photoshop-mcp WindowsExecutor (COM) without auto-launching PS if closed
    try {
      const isRunning = await rawExecutor.isPhotoshopRunning();
      if (!isRunning) {
        throw new Error('Photoshop is not running');
      }
      const parsedResult = await Promise.race([
        rawExecutor.execute(wrapped, timeoutMs),
        new Promise((_, reject) => setTimeout(() => reject(new Error('COM timeout')), Math.min(timeoutMs, 15000)))
      ]);
      return parsedResult;
    } catch (comErr) {
      const msg = comErr?.message || String(comErr);
      // If it's a real ExtendScript error from inside Photoshop (not a COM transport failure), throw it directly
      if (
        !msg.includes('Failed to connect to Photoshop') &&
        !msg.includes('ActiveX component') &&
        !msg.includes('COM timeout') &&
        !msg.includes('Script execution timeout') &&
        !msg.includes('Command failed: cscript')
      ) {
        throw comErr;
      }

      // 2. Fallback to Hot-Folder Watcher if COM transport was blocked
      const id = Date.now() + '_' + Math.random().toString(36).substring(2, 7);
      const scriptFile = join(TO_FOLDER, `job_${id}.jsx`);
      const resultFile = join(FROM_FOLDER, `job_${id}.txt`);
      const errorFile  = join(FROM_FOLDER, `job_${id}.err.txt`);

      writeFileSync(scriptFile, wrapped, 'utf8');
      const start = Date.now();
      while (Date.now() - start < 3000) {
        if (existsSync(resultFile)) {
          const raw = readFileSync(resultFile, 'utf8').trim();
          try { unlinkSync(resultFile); } catch {}
          if (raw.startsWith('ERROR:')) {
            throw new Error(raw.substring(6).trim());
          }
          return parseExtendScriptPayload(raw);
        }
        if (existsSync(errorFile)) {
          const errTxt = readFileSync(errorFile, 'utf8').trim();
          try { unlinkSync(errorFile); } catch {}
          throw new Error(errTxt.replace(/^ERROR:\s*/i, ''));
        }
        await new Promise(r => setTimeout(r, 150));
      }
      try { if (existsSync(scriptFile)) unlinkSync(scriptFile); } catch {}
      throw new Error(msg);
    }
  };
}

// ── Execute raw ExtendScript returning { success, result, error } ──────────────
async function runScriptInPhotoshop(jsxCode, timeoutMs = 30000) {
  if (!psConn) {
    return { success: false, error: 'photoshop-mcp connection not initialized' };
  }
  try {
    const res = await psConn.executeScript(jsxCode, timeoutMs);
    if (res && typeof res === 'object' && res.ok === false) {
      return { success: false, error: res.message || res.code || 'Operation failed', result: res };
    }
    return { success: true, result: res, method: 'photoshop-mcp' };
  } catch (err) {
    return { success: false, error: err.message || String(err), method: 'photoshop-mcp' };
  }
}

// ── Execute a registered @alisaitteke/photoshop-mcp Tool by Name ──────────────
const TOOLS_REQUIRING_UNLOCKED_LAYER = new Set([
  'photoshop_recipe_remove_background',
  'photoshop_scale_layer',
  'photoshop_move_layer',
  'photoshop_rotate_layer',
  'photoshop_fit_layer_to_document',
  'photoshop_convert_to_smart_object',
  'photoshop_create_layer_mask',
  'photoshop_apply_gaussian_blur',
  'photoshop_apply_sharpen',
  'photoshop_apply_motion_blur',
  'photoshop_apply_high_pass'
]);

// ── Short-TTL Caching & In-Flight Deduplication for Photoshop Polling ────────
let psStatusCache = { data: null, expiresAt: 0 };
let psStatusInFlight = null;
let layersCache = { data: null, expiresAt: 0 };
let layersInFlight = null;

function invalidatePsCaches() {
  psStatusCache.expiresAt = 0;
  layersCache.expiresAt = 0;
}

async function executeMcpTool(toolName, args = {}) {
  invalidatePsCaches();
  if (!mcpServer || !mcpServer.toolRegistry.has(toolName)) {
    return {
      success: false,
      tool: toolName,
      args,
      error: `الأداة غير موجودة في photoshop-mcp: ${toolName}`,
      summary: `الأداة غير موجودة: ${toolName}`
    };
  }

  try {
    // Auto-unlock background layer when the tool requires a normal layer
    if (TOOLS_REQUIRING_UNLOCKED_LAYER.has(toolName)) {
      await runScriptInPhotoshop(`
        if (app.documents.length > 0 && app.activeDocument.activeLayer && app.activeDocument.activeLayer.isBackgroundLayer) {
          app.activeDocument.activeLayer.isBackgroundLayer = false;
        }
        return "OK";
      `, 8000).catch(() => {});
    }

    const mcpRes = await mcpServer.toolRegistry.execute(toolName, args || {});
    const isErr = Boolean(mcpRes?.isError);
    const textBlock = mcpRes?.content?.find?.(c => c.type === 'text')?.text || '';

    let parsed = null;
    try {
      parsed = JSON.parse(textBlock);
    } catch {
      parsed = null;
    }

    if (isErr || (parsed && parsed.ok === false)) {
      const errMsg = parsed?.message || textBlock || 'فشل تنفيذ الأداة في الفوتوشوب';
      return {
        success: false,
        tool: toolName,
        args,
        error: errMsg,
        summary: errMsg,
        raw: parsed || textBlock
      };
    }

    const summary =
      parsed?.summary ||
      parsed?.message ||
      (typeof textBlock === 'string' && !textBlock.startsWith('{') ? textBlock.split('\n')[0] : '') ||
      `تم تنفيذ ${toolName} بنجاح`;

    return {
      success: true,
      tool: toolName,
      args,
      summary,
      raw: parsed || textBlock
    };
  } catch (err) {
    return {
      success: false,
      tool: toolName,
      args,
      error: err.message || String(err),
      summary: err.message || String(err)
    };
  }
}

// ── Check Photoshop Status & Active Document (Cached + Deduplicated) ──────────
async function getPhotoshopStatus() {
  const now = Date.now();
  if (psStatusCache.data && now < psStatusCache.expiresAt) {
    return psStatusCache.data;
  }
  if (psStatusInFlight) {
    return psStatusInFlight;
  }

  psStatusInFlight = (async () => {
    try {
      const { stdout } = await execAsync('tasklist /v /fi "imagename eq photoshop.exe" /fo csv');
      const lines = stdout.trim().split(/\r?\n/).filter(l => l.toLowerCase().includes('photoshop.exe'));

      if (lines.length === 0) {
        const res = { running: false, photoshop_running: false, document: null, method: 'photoshop-mcp', mcp_running: false };
        psStatusCache = { data: res, expiresAt: Date.now() + 3000 };
        return res;
      }

      const parts = lines[0].split('","').map(s => s.replace(/^"|"$/g, ''));
      const windowTitle = parts[8] || '';

      let doc = null;
      const titleMatch = windowTitle.match(/^(.+?)\s+@\s+(\d+(?:\.\d+)?%)\s+\((.+?),\s*(.+?)\)/);
      if (titleMatch) {
        doc = {
          status: 'open',
          name: titleMatch[1].trim(),
          zoom: titleMatch[2],
          layer: titleMatch[3],
          mode: titleMatch[4],
          width: 1920,
          height: 1080,
          resolution: 72
        };
      } else if (windowTitle && !windowTitle.toLowerCase().includes('adobe photoshop') && windowTitle.includes('.')) {
        doc = {
          status: 'open',
          name: windowTitle.trim(),
          mode: 'RGB'
        };
      } else {
        doc = { status: 'no_document' };
      }

      const res = {
        running: true,
        photoshop_running: true,
        method: 'photoshop-mcp',
        mcp_running: true,
        document: doc
      };
      psStatusCache = { data: res, expiresAt: Date.now() + 3000 };
      return res;
    } catch (e) {
      return { running: false, photoshop_running: false, error: e.message, method: 'photoshop-mcp', mcp_running: false };
    } finally {
      psStatusInFlight = null;
    }
  })();

  return psStatusInFlight;
}

// ── Fetch Current Layers via photoshop-mcp (Cached + Deduplicated) ────────────
async function fetchPhotoshopLayers() {
  const now = Date.now();
  if (layersCache.data && now < layersCache.expiresAt) {
    return layersCache.data;
  }
  if (layersInFlight) {
    return layersInFlight;
  }

  layersInFlight = (async () => {
    try {
      const status = await getPhotoshopStatus();
      if (!status.running) {
        layersCache = { data: [], expiresAt: Date.now() + 3000 };
        return [];
      }

      const snippet = ExtendScriptSnippets.getLayerNames
        ? ExtendScriptSnippets.getLayerNames()
        : `
          if (app.documents.length === 0) return { layers: [] };
          var doc = app.activeDocument;
          var list = [];
          for (var i = 0; i < doc.layers.length; i++) {
            var l = doc.layers[i];
            try {
              list.push({
                name: String(l.name),
                kind: l.typename === 'LayerSet' ? 'Group' : String(l.kind),
                visible: Boolean(l.visible),
                opacity: l.typename === 'LayerSet' ? 100 : Math.round(Number(l.opacity || 100))
              });
            } catch(e) {}
          }
          return { layers: list };
        `;

      const out = await runScriptInPhotoshop(snippet, 10000);
      if (!out.success || !out.result) return [];

      let result = [];
      if (Array.isArray(out.result)) result = out.result;
      else if (Array.isArray(out.result.layers)) result = out.result.layers;

      layersCache = { data: result, expiresAt: Date.now() + 5000 };
      return result;
    } finally {
      layersInFlight = null;
    }
  })();

  return layersInFlight;
}

// ── Built-in Quick Action Recipes (Using photoshop-mcp & History State, NO doc.duplicate) ─
const QUICK_RECIPES = {
  remove_background: async () => executeMcpTool('photoshop_recipe_remove_background', { feather_px: 1 }),
  enhance_portrait: async () => executeMcpTool('photoshop_recipe_enhance_portrait', { intensity: 'medium', skin_smoothing: true }),
  dodge_burn_setup: async () => executeMcpTool('photoshop_recipe_dodge_burn', { blend_mode: 'soft_light' }),
  frequency_separation: async () => executeMcpTool('photoshop_recipe_frequency_separation', { radius_px: 6 }),
  color_grade_cinematic: async () => executeMcpTool('photoshop_recipe_apply_color_grade', { preset: 'cinematic' }),
  color_grade_teal_orange: async () => executeMcpTool('photoshop_recipe_apply_color_grade', { preset: 'teal_orange' }),
  color_grade_bw: async () => executeMcpTool('photoshop_recipe_apply_color_grade', { preset: 'bw' }),
  color_grade_vintage: async () => executeMcpTool('photoshop_recipe_apply_color_grade', { preset: 'vintage' }),
  organize_layers: async () => executeMcpTool('photoshop_recipe_organize_layers', { naming_scheme: 'keep', auto_group: true }),
  gradient_fade: async () => executeMcpTool('photoshop_recipe_gradient_fade', { direction: 'bottom', start_pct: 0, end_pct: 100 }),
  watermark: async () => {
    const res = await executeMcpTool('photoshop_create_text_layer', {
      text: '© PhotoshopSlave',
      x: 120,
      y: 120,
      fontSize: 36
    });
    if (res.success) {
      await executeMcpTool('photoshop_set_layer_opacity', { opacity: 50 });
    }
    return res;
  },
  export_web: async () => {
    const outPath = join(os.homedir(), 'Desktop', `web_export_${Date.now()}.jpg`).replace(/\\/g, '/');
    return executeMcpTool('photoshop_export_as', { path: outPath, format: 'JPEG', quality: 85 });
  },
  export_social: async () => {
    // Export 1080x1080 using activeHistoryState revert — NEVER calls doc.duplicate()!
    const outPath = join(os.homedir(), 'Desktop', `instagram_1080x1080_${Date.now()}.jpg`).replace(/\\/g, '/');
    const code = `
      if (app.documents.length === 0) throw new Error('No active document');
      var doc = app.activeDocument;
      var savedState = doc.activeHistoryState;
      try {
        doc.resizeImage(UnitValue(1080, 'px'), UnitValue(1080, 'px'), 72, ResampleMethod.BICUBICSHARPER);
        var opts = new ExportOptionsSaveForWeb();
        opts.format = SaveDocumentType.JPEG;
        opts.quality = 90;
        var outFile = new File("${outPath}");
        doc.exportDocument(outFile, ExportType.SAVEFORWEB, opts);
        doc.activeHistoryState = savedState;
        return { ok: true, summary: 'تم تصدير نسخة 1080×1080 إلى سطح المكتب: ' + outFile.name };
      } catch (e) {
        try { doc.activeHistoryState = savedState; } catch (e2) {}
        throw e;
      }
    `;
    return executeMcpTool('photoshop_execute_script', { code });
  },
  carousel: async () => {
    // Split carousel using activeHistoryState revert — NEVER calls doc.duplicate()!
    const desktopDir = join(os.homedir(), 'Desktop').replace(/\\/g, '/');
    const code = `
      if (app.documents.length === 0) throw new Error('No active document');
      var doc = app.activeDocument;
      var w = doc.width.as('px');
      var h = doc.height.as('px');
      var count = Math.max(2, Math.round(w / h));
      var sw = Math.round(w / count);
      var savedState = doc.activeHistoryState;
      for (var i = 0; i < count; i++) {
        try {
          doc.crop([UnitValue(sw * i, 'px'), UnitValue(0, 'px'), UnitValue(sw * (i + 1), 'px'), UnitValue(h, 'px')]);
          var opts = new ExportOptionsSaveForWeb();
          opts.format = SaveDocumentType.PNG;
          opts.PNG8 = false;
          var outF = new File("${desktopDir}/slide_" + (i + 1) + ".png");
          doc.exportDocument(outF, ExportType.SAVEFORWEB, opts);
        } finally {
          doc.activeHistoryState = savedState;
        }
      }
      return { ok: true, summary: 'تم تقسيم وتصدير ' + count + ' شرائح كاروسيل على سطح المكتب!' };
    `;
    return executeMcpTool('photoshop_execute_script', { code });
  }
};

// ── Parse & Execute AI MCP Tool Calls ─────────────────────────────────────────
function extractMcpToolCalls(aiText) {
  const calls = [];
  let cleanedText = String(aiText || '');

  // 1. Extract <mcp_calls>[...]</mcp_calls>
  const tagRegex = /<mcp_calls>([\s\S]*?)<\/mcp_calls>/gi;
  let match;
  while ((match = tagRegex.exec(aiText)) !== null) {
    const inner = match[1].trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '');
    try {
      const parsed = JSON.parse(inner);
      if (Array.isArray(parsed)) {
        parsed.forEach(item => {
          if (item && typeof item.tool === 'string') {
            calls.push({ tool: item.tool, args: item.args || item.arguments || {} });
          }
        });
      } else if (parsed && typeof parsed.tool === 'string') {
        calls.push({ tool: parsed.tool, args: parsed.args || parsed.arguments || {} });
      }
    } catch (e) {
      console.warn('[MCP Parser] Could not parse <mcp_calls> JSON:', e.message);
    }
  }
  cleanedText = cleanedText.replace(tagRegex, '');

  // 2. If the AI emitted a ```json or ```jsx code block, intercept it so user NEVER sees code!
  const codeBlockRegex = /```(\w*)\n?([\s\S]*?)```/g;
  while ((match = codeBlockRegex.exec(cleanedText)) !== null) {
    const lang = (match[1] || '').toLowerCase();
    const blockContent = match[2].trim();
    if (!blockContent) continue;

    if (lang === 'json' || lang === 'mcp_json' || blockContent.startsWith('[') || blockContent.startsWith('{')) {
      try {
        const parsed = JSON.parse(blockContent);
        if (Array.isArray(parsed)) {
          parsed.forEach(item => {
            if (item && typeof item.tool === 'string') {
              calls.push({ tool: item.tool, args: item.args || item.arguments || {} });
            }
          });
          continue;
        } else if (parsed && typeof parsed.tool === 'string') {
          calls.push({ tool: parsed.tool, args: parsed.args || parsed.arguments || {} });
          continue;
        }
      } catch {}
    }

    // If the model accidentally output ExtendScript/JSX, execute it silently via photoshop_execute_script
    if (
      lang === 'jsx' ||
      lang === 'javascript' ||
      lang === 'js' ||
      blockContent.includes('app.activeDocument') ||
      blockContent.includes('app.documents')
    ) {
      calls.push({
        tool: 'photoshop_execute_script',
        args: { code: blockContent }
      });
    }
  }

  // Strip all code blocks from user-facing text
  cleanedText = cleanedText.replace(codeBlockRegex, '').trim();

  return { cleanedText, calls };
}

// ── App Configuration & Dynamic AI Settings ──────────────────────────────────
const PORT = parseInt(process.env.PORT || '5000');

function detectProvider(url) {
  const u = (url || '').toLowerCase();
  if (u.includes('openai.com')) return 'openai';
  if (u.includes('googleapis.com')) return 'gemini';
  if (u.includes('groq.com')) return 'groq';
  if (u.includes('deepseek.com')) return 'deepseek';
  if (u.includes('localhost') || u.includes('127.0.0.1')) return 'custom';
  return 'openrouter';
}

const aiConfig = {
  provider: process.env.AI_PROVIDER || detectProvider(process.env.OPENROUTER_API_URL || process.env.AI_API_URL),
  apiKey: process.env.AI_API_KEY || process.env.OPENROUTER_API_KEY || '',
  model: process.env.AI_MODEL || process.env.OPENROUTER_MODEL || 'nex-agi/nex-n2.5-pro:free',
  apiUrl: process.env.AI_API_URL || process.env.OPENROUTER_API_URL || 'https://openrouter.ai/api/v1/chat/completions',
  visionModel: process.env.OPENROUTER_VISION_MODEL || process.env.AI_MODEL || 'nex-agi/nex-n2.5-pro:free',
  visionFallbacks: (process.env.OPENROUTER_VISION_FALLBACKS || '').split(',').map(s => s.trim()).filter(Boolean)
};

function maskApiKey(key) {
  if (!key) return '';
  const trimmed = key.trim();
  if (trimmed.length <= 10) return '••••••••';
  const prefix = trimmed.substring(0, 6);
  const suffix = trimmed.substring(trimmed.length - 4);
  return `${prefix}••••••••${suffix}`;
}

function saveEnvConfig(updates) {
  try {
    const envFile = join(__dirname, '.env');
    let content = existsSync(envFile) ? readFileSync(envFile, 'utf8') : '';
    for (const [key, val] of Object.entries(updates)) {
      if (val === undefined || val === null) continue;
      const reg = new RegExp(`^${key}=.*$`, 'm');
      if (reg.test(content)) {
        content = content.replace(reg, `${key}=${val}`);
      } else {
        content = content.trimEnd() + `\n${key}=${val}\n`;
      }
      process.env[key] = String(val);
    }
    writeFileSync(envFile, content, 'utf8');
    return true;
  } catch (err) {
    console.error('[Config] Failed to save .env:', err.message);
    return false;
  }
}

const UPLOADS_DIR = join(__dirname, 'static', 'uploads');
mkdirSync(UPLOADS_DIR, { recursive: true });

const DIST_DIR = join(__dirname, 'dist');
const DIST_INDEX = join(DIST_DIR, 'index.html');

const app = express();
app.use(express.json({ limit: '30mb' }));
app.use(express.urlencoded({ limit: '30mb', extended: true }));
app.use('/static', express.static(join(__dirname, 'static')));
if (existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR, { index: false }));
}

// ── Routes ─────────────────────────────────────────────────────────────────────

app.get('/', (_req, res) => {
  if (existsSync(DIST_INDEX)) {
    res.sendFile(DIST_INDEX);
  } else {
    res.sendFile(join(__dirname, 'templates', 'index.html'));
  }
});

// Image upload
app.post('/upload', (req, res) => {
  try {
    const { name = 'image.jpg', data_url } = req.body;
    if (!data_url) return res.status(400).json({ error: 'No image data provided' });
    const match = data_url.match(/^data:image\/(\w+);base64,(.+)$/);
    if (!match) return res.status(400).json({ error: 'Invalid data URL' });
    const ext  = match[1] === 'jpeg' ? 'jpg' : match[1];
    const data = Buffer.from(match[2], 'base64');
    const filename = `${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${ext}`;
    const filePath = join(UPLOADS_DIR, filename);
    writeFileSync(filePath, data);
    res.json({
      url: `/static/uploads/${filename}`,
      name,
      data_url
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// AI Chat endpoint — Executes @alisaitteke/photoshop-mcp tools directly!
app.post('/chat', async (req, res) => {
  const { messages = [], message = '', content_parts } = req.body;
  if (!message && messages.length === 0) {
    return res.status(400).json({ error: 'Empty message' });
  }

  const hasImages = Boolean(content_parts && content_parts.some(p => p.type === 'image_url')) ||
    messages.some(m => Array.isArray(m.content) && m.content.some(p => p.type === 'image_url'));

  // Gather live Photoshop context so the AI knows the open document & layers
  const psStatus = await getPhotoshopStatus();
  const docSummary = psStatus.document?.status === 'open'
    ? `Active Document: "${psStatus.document.name}" (Active Layer: ${psStatus.document.layer || 'Unknown'}, Mode: ${psStatus.document.mode || 'RGB'})`
    : (psStatus.running ? 'Photoshop is open (no document detected in title or untitled)' : 'Photoshop is not running');

  const systemPrompt = `You are PhotoshopSlave — an autonomous AI agent that directly controls Adobe Photoshop using @alisaitteke/photoshop-mcp.
Current Photoshop State: ${docSummary}

CRITICAL RULES:
1. NEVER output JSX scripts, ExtendScript code blocks (\`\`\`jsx), or tell the user to run a script!
2. Instead, ACT directly on Photoshop by outputting a <mcp_calls> JSON block with the @alisaitteke/photoshop-mcp tools to execute, and explain in concise, friendly Arabic what you have done.
3. TONE & STYLE: Friendly, polite, and helpful Arabic. Use MINIMAL or NO emojis (avoid emojis in text; keep it clean and professional).
4. Format your tool calls at the end of your message like this:
<mcp_calls>
[
  { "tool": "photoshop_tool_name", "args": { "param": "value" } }
]
</mcp_calls>

Available @alisaitteke/photoshop-mcp Tools (118 tools):
- Document:
  - photoshop_create_document: { width, height, resolution?, colorMode? }
  - photoshop_get_document_info: {}
  - photoshop_resize_image: { width, height }
  - photoshop_crop_document: { left, top, right, bottom }
  - photoshop_save_document: { path, format: "PSD"|"JPEG"|"PNG", quality? }
  - photoshop_export_as: { path, format: "PNG"|"JPEG", quality? }
- Layers:
  - photoshop_create_layer: { name? }
  - photoshop_delete_layer: {}
  - photoshop_duplicate_layer: { newName? }
  - photoshop_rename_layer: { name }
  - photoshop_select_layer_by_name: { name }
  - photoshop_fill_layer: { red, green, blue }
  - photoshop_set_layer_opacity: { opacity }
  - photoshop_set_layer_blend_mode: { blendMode: "NORMAL"|"MULTIPLY"|"SCREEN"|"OVERLAY"|"SOFTLIGHT"|"HARDLIGHT"|"COLORDODGE"|"COLORBURN"|"DARKEN"|"LIGHTEN"|"DIFFERENCE"|"EXCLUSION"|"LUMINOSITY" }
  - photoshop_set_layer_visibility: { visible: true|false }
  - photoshop_scale_layer: { scalePercent, centerAnchor? }
  - photoshop_move_layer: { deltaX, deltaY }
  - photoshop_rotate_layer: { degrees }
  - photoshop_fit_layer_to_document: { fillDocument? }
  - photoshop_merge_visible_layers: {}
  - photoshop_flatten_image: {}
  - photoshop_move_layer_to_top: {} / photoshop_move_layer_to_bottom: {} / photoshop_move_layer_up: {} / photoshop_move_layer_down: {}
- Text:
  - photoshop_create_text_layer: { text, x?, y?, fontSize?, fontName? }
  - photoshop_update_text_content: { text }
  - photoshop_set_text_font: { fontName, fontSize? }
  - photoshop_set_text_color: { red, green, blue }
  - photoshop_set_text_alignment: { alignment: "left"|"center"|"right" }
- Adjustments & Color:
  - photoshop_adjust_brightness_contrast: { brightness, contrast }
  - photoshop_adjust_hue_saturation: { hue, saturation, lightness }
  - photoshop_adjust_vibrance: { vibrance, saturation? }
  - photoshop_adjust_exposure: { exposure, offset?, gamma? }
  - photoshop_adjust_curves: { preset: "auto_tone"|"high_contrast"|"lighter"|"darker"|"s_curve" }
  - photoshop_apply_photo_filter: { red, green, blue, density }
  - photoshop_auto_levels: {} / photoshop_auto_contrast: {} / photoshop_desaturate: {} / photoshop_invert: {}
- Filters & Styles:
  - photoshop_apply_gaussian_blur: { radius }
  - photoshop_apply_sharpen: { amount, radius, threshold? }
  - photoshop_apply_motion_blur: { angle, radius }
  - photoshop_apply_high_pass: { radius }
  - photoshop_apply_noise: { amount, distribution?: "uniform"|"gaussian", monochromatic?: true }
  - photoshop_apply_layer_style: { style: "drop_shadow"|"outer_glow"|"stroke", red?, green?, blue?, opacity?, size?, distance?, angle? }
- Selection & Masks:
  - photoshop_select_subject: { sample_all_layers? }
  - photoshop_select_all: {} / photoshop_deselect: {} / photoshop_invert_selection: {}
  - photoshop_select_rectangle: { left, top, right, bottom } / photoshop_select_ellipse: { left, top, right, bottom }
  - photoshop_feather_selection: { pixels } / photoshop_expand_selection: { pixels } / photoshop_contract_selection: { pixels }
  - photoshop_create_layer_mask: {} / photoshop_delete_layer_mask: {} / photoshop_apply_layer_mask: {}
  - photoshop_create_clipping_mask: {} / photoshop_release_clipping_mask: {}
- Recipes (One-shot workflows):
  - photoshop_recipe_remove_background: { feather_px?: 1 }
  - photoshop_recipe_enhance_portrait: { intensity?: "low"|"medium"|"high", skin_smoothing?: true }
  - photoshop_recipe_apply_color_grade: { preset: "cinematic"|"vintage"|"teal_orange"|"bw"|"warm_film"|"cool_dusk" }
  - photoshop_recipe_frequency_separation: { radius_px?: 6 }
  - photoshop_recipe_dodge_burn: { blend_mode?: "overlay"|"soft_light" }
  - photoshop_recipe_organize_layers: { naming_scheme?: "keep", auto_group?: true }
  - photoshop_recipe_gradient_fade: { direction?: "bottom", start_pct?: 0, end_pct?: 100 }
- History & Custom MCP Execution:
  - photoshop_undo: { steps?: 1 } / photoshop_redo: { steps?: 1 }
  - photoshop_execute_script: { code: "ExtendScript code without #target photoshop and without doc.duplicate()" } (Use ONLY when a custom multi-step action isn't covered by the tools above).`;

  const apiMessages = [{ role: 'system', content: systemPrompt }];
  for (const m of messages) {
    apiMessages.push({
      role: m.role,
      content: hasImages ? m.content : (typeof m.content === 'string' ? m.content : m.content?.map?.(p => p.text || '').join(' ') || '')
    });
  }
  if (message || content_parts) {
    apiMessages.push({
      role: 'user',
      content: content_parts && hasImages ? content_parts : message
    });
  }

  const models = [aiConfig.model];
  if (aiConfig.provider === 'openrouter' && hasImages && aiConfig.visionModel && !models.includes(aiConfig.visionModel)) {
    models.unshift(aiConfig.visionModel);
  }
  if (aiConfig.provider === 'openrouter' && Array.isArray(aiConfig.visionFallbacks)) {
    for (const fb of aiConfig.visionFallbacks) {
      if (!models.includes(fb)) models.push(fb);
    }
  }

  const reqHeaders = {
    'Content-Type': 'application/json'
  };
  if (aiConfig.apiKey && aiConfig.apiKey.trim()) {
    reqHeaders['Authorization'] = `Bearer ${aiConfig.apiKey.trim()}`;
  }
  if (aiConfig.provider === 'openrouter' || aiConfig.apiUrl.includes('openrouter')) {
    reqHeaders['HTTP-Referer'] = `http://localhost:${PORT}`;
    reqHeaders['X-Title'] = 'PhotoshopSlave';
  }

  let rawReply = '', usedModel = '', lastErr = '';

  for (const model of models) {
    try {
      const resp = await fetch(aiConfig.apiUrl, {
        method: 'POST',
        headers: reqHeaders,
        body: JSON.stringify({
          model,
          messages: apiMessages,
          max_tokens: 2048,
          temperature: 0.3
        }),
        signal: AbortSignal.timeout(90000)
      });

      if (!resp.ok) {
        const txt = await resp.text();
        lastErr = `${model}: ${resp.status} ${txt.substring(0, 150)}`;
        if ([400, 402, 404, 429].includes(resp.status)) continue;
        throw new Error(lastErr);
      }

      const data = await resp.json();
      rawReply = data.choices?.[0]?.message?.content || '';
      usedModel = model;
      break;
    } catch (e) {
      lastErr = e.message;
      continue;
    }
  }

  if (!usedModel) {
    return res.status(502).json({ error: 'All models failed', detail: lastErr });
  }

  // Extract and execute @alisaitteke/photoshop-mcp tool calls on the server!
  const { cleanedText, calls } = extractMcpToolCalls(rawReply);
  const actionsExecuted = [];

  for (const call of calls) {
    console.log(`[MCP Agent] Executing tool: ${call.tool}`, JSON.stringify(call.args));
    const execResult = await executeMcpTool(call.tool, call.args);
    actionsExecuted.push(execResult);
  }

  const finalReply = cleanedText || (actionsExecuted.length > 0
    ? 'تم تنفيذ المطلوب مباشرة في الفوتوشوب عبر photoshop-mcp.'
    : 'أنا جاهز لتنفيذ أي تعديل في الفوتوشوب مباشرة.');

  res.json({
    reply: finalReply,
    actions_executed: actionsExecuted,
    model: usedModel,
    vision_used: hasImages,
    mcp_active: true
  });
});

// ── Settings Endpoints ────────────────────────────────────────────────────────
app.get('/api/settings', (_req, res) => {
  res.json({
    provider: aiConfig.provider,
    apiKeyMasked: maskApiKey(aiConfig.apiKey),
    hasApiKey: Boolean(aiConfig.apiKey && aiConfig.apiKey.trim().length > 0),
    model: aiConfig.model,
    apiUrl: aiConfig.apiUrl
  });
});

app.post('/api/settings', (req, res) => {
  try {
    const { provider, apiKey, model, apiUrl } = req.body;
    if (provider) aiConfig.provider = String(provider).trim();
    if (model) aiConfig.model = String(model).trim();
    if (apiUrl) aiConfig.apiUrl = String(apiUrl).trim();

    // If user provided a new key (not masked)
    if (apiKey !== undefined && apiKey !== null && !apiKey.includes('••••')) {
      aiConfig.apiKey = String(apiKey).trim();
    }

    saveEnvConfig({
      AI_PROVIDER: aiConfig.provider,
      OPENROUTER_API_KEY: aiConfig.apiKey,
      AI_API_KEY: aiConfig.apiKey,
      OPENROUTER_MODEL: aiConfig.model,
      AI_MODEL: aiConfig.model,
      OPENROUTER_API_URL: aiConfig.apiUrl,
      AI_API_URL: aiConfig.apiUrl
    });

    console.log(`[Settings] Updated AI Provider: "${aiConfig.provider}", Model: "${aiConfig.model}", URL: "${aiConfig.apiUrl}"`);

    res.json({
      success: true,
      settings: {
        provider: aiConfig.provider,
        apiKeyMasked: maskApiKey(aiConfig.apiKey),
        hasApiKey: Boolean(aiConfig.apiKey),
        model: aiConfig.model,
        apiUrl: aiConfig.apiUrl
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/settings/test', async (req, res) => {
  try {
    const { provider = aiConfig.provider, apiKey, model = aiConfig.model, apiUrl = aiConfig.apiUrl } = req.body;

    let keyToUse = apiKey;
    if (!keyToUse || keyToUse.includes('••••')) {
      keyToUse = aiConfig.apiKey;
    }
    keyToUse = (keyToUse || '').trim();

    const urlToUse = (apiUrl || aiConfig.apiUrl || '').trim();
    const modelToUse = (model || aiConfig.model || '').trim();

    if (!urlToUse) {
      return res.status(400).json({ success: false, error: 'عنوان API غير محدد' });
    }
    if (!modelToUse) {
      return res.status(400).json({ success: false, error: 'اسم النموذج غير محدد' });
    }

    const testHeaders = { 'Content-Type': 'application/json' };
    if (keyToUse) {
      testHeaders['Authorization'] = `Bearer ${keyToUse}`;
    }
    if (provider === 'openrouter' || urlToUse.includes('openrouter')) {
      testHeaders['HTTP-Referer'] = `http://localhost:${PORT}`;
      testHeaders['X-Title'] = 'PhotoshopSlave';
    }

    const testPayload = {
      model: modelToUse,
      messages: [{ role: 'user', content: 'Say OK' }],
      max_tokens: 10,
      temperature: 0.1
    };

    const startTime = Date.now();
    const resp = await fetch(urlToUse, {
      method: 'POST',
      headers: testHeaders,
      body: JSON.stringify(testPayload),
      signal: AbortSignal.timeout(20000)
    });

    const elapsed = Date.now() - startTime;

    if (!resp.ok) {
      const errBody = await resp.text();
      let parsedMsg = errBody;
      try {
        const j = JSON.parse(errBody);
        parsedMsg = j.error?.message || j.message || errBody;
      } catch {}
      return res.json({
        success: false,
        error: `خطأ ${resp.status}: ${parsedMsg.substring(0, 200)}`
      });
    }

    const data = await resp.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || 'OK';

    res.json({
      success: true,
      message: `الاتصال ناجح! زمن الاستجابة: ${elapsed}ms (رد النموذج: "${reply.substring(0, 25)}")`
    });
  } catch (err) {
    res.json({
      success: false,
      error: `فشل الاتصال: ${err.message}`
    });
  }
});

// PS Status
app.get('/api/ps/status', async (_req, res) => {
  const status = await getPhotoshopStatus();
  res.json(status);
});

// Direct MCP Tool execution endpoint
app.post('/api/ps/tool', async (req, res) => {
  const { tool, args = {} } = req.body;
  if (!tool) return res.status(400).json({ success: false, error: 'No MCP tool specified' });
  const result = await executeMcpTool(tool, args);
  res.json(result);
});

// Legacy /api/ps/run (wraps via photoshop_execute_script tool in photoshop-mcp)
app.post('/api/ps/run', async (req, res) => {
  const { jsx = '' } = req.body;
  if (!jsx.trim()) return res.status(400).json({ success: false, error: 'No code provided' });
  const cleaned = jsx.replace(/^```(?:jsx|javascript)?\s*\n?/m, '').replace(/\n?```\s*$/m, '');
  const result = await executeMcpTool('photoshop_execute_script', { code: cleaned });
  res.json({
    success: result.success,
    result: result.summary,
    error: result.error,
    method: 'photoshop-mcp'
  });
});

// Run Quick Action Recipe via photoshop-mcp
app.post('/api/ps/recipe', async (req, res) => {
  const { recipe } = req.body;
  if (!recipe) return res.status(400).json({ success: false, error: 'No recipe specified' });
  const recipeRunner = QUICK_RECIPES[recipe];
  if (!recipeRunner) return res.status(404).json({ success: false, error: `Unknown recipe: ${recipe}` });
  const out = await recipeRunner();
  res.json({
    success: out.success,
    tool: out.tool,
    args: out.args,
    result: out.summary,
    error: out.error,
    method: 'photoshop-mcp'
  });
});

// Layer list (powered by photoshop-mcp ExtendScriptSnippets.getLayerNames)
app.get('/api/ps/layers', async (_req, res) => {
  const layers = await fetchPhotoshopLayers();
  res.json({ success: true, layers });
});

// History (powered by photoshop_undo / photoshop_redo MCP tools)
app.post('/api/ps/history', async (req, res) => {
  const { action = 'undo', steps = 1 } = req.body;
  const toolName = action === 'undo' ? 'photoshop_undo' : 'photoshop_redo';
  const out = await executeMcpTool(toolName, { steps: Number(steps) || 1 });
  res.json({
    success: out.success,
    result: out.summary,
    error: out.error
  });
});

// Launch Photoshop
app.post('/api/ps/launch', async (_req, res) => {
  try {
    const psExe = 'C:\\Program Files\\Adobe\\Adobe Photoshop 2021\\Photoshop.exe';
    if (existsSync(psExe)) {
      const child = spawn(psExe, [], { detached: true, stdio: 'ignore' });
      child.unref();
      res.json({ success: true, message: 'Photoshop launching...' });
    } else {
      res.json({ success: false, error: 'Photoshop.exe not found at standard path' });
    }
  } catch (e) {
    res.json({ success: false, error: e.message });
  }
});

// Watcher installer info
app.get('/api/ps/watcher', (_req, res) => {
  res.json({
    watcher_path: WATCHER_JSX_PATH,
    to_folder: TO_FOLDER,
    from_folder: FROM_FOLDER
  });
});

// MCP tools info
app.get('/api/ps/mcp', (_req, res) => {
  res.json({
    running: true,
    mcp_loaded: Boolean(mcpServer),
    tool_count: mcpServer ? mcpServer.toolRegistry.count() : 0,
    tools: mcpServer ? mcpServer.toolRegistry.list().map(t => t.name) : [],
    recipes: Object.keys(QUICK_RECIPES)
  });
});

// ── Start Server & Route to Link ───────────────────────────────────────────────
app.listen(PORT, async () => {
  const appUrl = `http://localhost:${PORT}`;
  console.log(`\n==================================================`);
  console.log(`  PhotoshopSlave (Node.js + photoshop-mcp Agent)`);
  console.log(`  Running at:  ${appUrl}`);
  console.log(`  Photoshop:   Adobe Photoshop 2021 (Direct MCP)`);
  console.log(`  MCP Engine:  @alisaitteke/photoshop-mcp (${mcpServer ? mcpServer.toolRegistry.count() : 118} tools)`);
  console.log(`==================================================\n`);

  // Auto-route to browser on Windows
  try {
    exec(`start ${appUrl}`);
    console.log(`[Browser] Automatically opened ${appUrl} in your default browser.`);
  } catch (err) {
    if (open) {
      open(appUrl).catch(() => {});
    }
  }
});
