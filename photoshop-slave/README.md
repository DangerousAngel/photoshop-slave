# 🎨 PhotoshopSlave — AI Photoshop Agent (Desktop)

A fully desktop-integrated AI Photoshop assistant. It chats with you, analyzes your photos, writes JSX scripts, and **executes them directly inside Adobe Photoshop** with one click — no more copy-pasting.

## ✨ Features

- 🖱️ **One-Click "▶ Run in Photoshop"** — every JSX code block has a button that executes the script inside your running Photoshop
- 📊 **Live Photoshop Status** — header shows if Photoshop is running, the active document name, dimensions, color mode, and layer count (polled every 3 seconds)
- 🔌 **Three bridge methods** auto-detected:
  - **Windows COM** (`win32com.client`) — direct, instant execution if Photoshop is open
  - **macOS AppleScript** — native `do javascript` command for Mac
  - **Hot Folder + Watcher** — universal fallback; drop a one-time watcher script into Photoshop and all scripts execute automatically
- 🤖 **Model routing**: `deepseek/deepseek-r1` for text & reasoning (scripts, tutorials), `google/gemini-2.0-flash-001` automatically for image analysis
- 📚 **Lite RAG** — 30 curated Photoshop knowledge chunks (TF-IDF cosine similarity)
- 🖼️ **Image attachments** — click-to-attach, drag-and-drop, paste-from-clipboard; images are sent to the vision model for analysis
- 💬 **Modern dark UI** with sidebar quick-tools, markdown, code-block copy/save/run buttons, typing indicator
- 🚀 **Desktop launchers** for Windows (`.bat`) and Mac (`.command`)

## 🚀 Running on your Desktop

### Windows
1. Make sure **Python 3.9+** and **Adobe Photoshop** are installed
2. Double-click `START_PHOTOSHOP_SLAVE.bat`
3. The app opens automatically in your browser at http://localhost:5000
4. If Photoshop is open and you're on Windows, scripts will execute **directly via COM** — no setup needed.

### macOS
1. Make sure **Python 3** and **Adobe Photoshop** are installed
2. Double-click `START_PHOTOSHOP_SLAVE.command` (right-click → Open the first time if Gatekeeper blocks it)
3. The app opens in your browser. If Photoshop is running, scripts execute via AppleScript automatically.

### Hot Folder (universal fallback)
If COM/AppleScript aren't available (e.g. different Python arch, sandbox, etc.), the app automatically generates a watcher script and shows a setup dialog:
1. Open Photoshop
2. `File > Scripts > Browse...`
3. Select `~/PhotoshopSlave/PhotoshopSlave_Watcher.jsx`
4. Click Run. You only do this **once per Photoshop session**.

After that, any "▶ Run in Photoshop" button drops a `.jsx` into `~/PhotoshopSlave/ToPhotoshop/`, the watcher picks it up instantly, executes it, and writes the result back to `~/PhotoshopSlave/FromPhotoshop/` — which the web UI reads and displays.

## 📁 Project Structure

```
photoshop-slave/
├── app.py                     # Flask server + OpenRouter + bridge endpoints
├── run.py                     # Desktop launcher (installs deps, opens browser, starts server)
├── START_PHOTOSHOP_SLAVE.bat  # Windows double-click launcher
├── START_PHOTOSHOP_SLAVE.command  # macOS double-click launcher
├── .env                       # API config
├── requirements.txt
├── photoshop_bridge/
│   └── __init__.py            # COM / AppleScript / Hot-folder bridge
├── rag/
│   └── knowledge_base.py      # TF-IDF RAG (30 Photoshop knowledge chunks)
├── skills/
│   └── system_prompt.py       # System prompt (skills, shortcuts, JSX guidelines)
├── static/
│   ├── css/style.css
│   ├── js/chat.js             # Chat UI + bridge integration + Run-in-Photoshop
│   └── uploads/
└── templates/
    └── index.html
```

## 🛠️ API Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/` | Chat UI |
| POST | `/chat` | Send message (with optional images) |
| POST | `/upload` | Upload image |
| GET | `/api/bridge/status` | Photoshop connection status + active document info |
| POST | `/api/bridge/run` | Execute JSX in Photoshop |
| GET | `/api/bridge/watcher` | Get watcher script path + setup instructions |

## 📝 How It Works

1. You ask the AI something (e.g., *"Apply a cinematic teal-orange grade to my open photo"*)
2. The RAG system pulls relevant Photoshop knowledge (Curves, color grading, blend modes)
3. The AI writes a JSX script targeting the active document
4. The UI renders a code block with **▶ Run in Photoshop**, **Save**, and **Copy** buttons
5. Click **▶ Run** → Flask sends JSX to the bridge → Photoshop executes it live
6. The result (or error with line number) comes back and is shown inline (green = success, red = error)
7. The status bar updates with the current document info

## 💡 Tips
- You can still manually run scripts: click **Save** to download the `.jsx`, then `File > Scripts > Browse` in Photoshop
- Ask the AI to "write a script that…" for any repetitive multi-step task — batch resize, export variants, apply effects, generate layers, etc.
- Upload a photo and ask "analyze this and fix it in one click" — the AI can write a correction script and you run it immediately
- All RAG knowledge covers professional workflows: frequency separation, dodge & burn, masking, compositing, sharpening, color grading, Neural Filters, etc.
