import type { CategoryId, ToolCategory, ToolDefinition, ToolKind, ToolStatus } from "@/lib/types";

export const categories: ToolCategory[] = [
  {
    id: "pdf",
    name: "PDF Tools",
    description: "Merge, split, rotate, read, watermark, number, extract, and convert PDF documents locally."
  },
  {
    id: "documents",
    name: "Document Tools",
    description: "Write, compare, count, format, convert, dictate, speak, and export office-ready documents."
  },
  {
    id: "spreadsheets",
    name: "Spreadsheet & Calculators",
    description: "Budget, salary, tax, percentage, unit, date, time, and attendance calculators."
  },
  {
    id: "images",
    name: "Image Tools",
    description: "Compress, resize, crop, convert, filter, watermark, generate QR codes, and create thumbnails."
  },
  {
    id: "productivity",
    name: "Productivity Tools",
    description: "Timers, planners, boards, habits, sticky notes, focus mode, and meeting notes."
  },
  {
    id: "files",
    name: "File Tools",
    description: "Analyze, rename, organize, inspect ZIP files, and manage local file collections."
  },
  {
    id: "developer",
    name: "Developer Tools",
    description: "Format JSON, encode text, test regex, preview HTML, generate passwords, hashes, and UUIDs."
  },
  {
    id: "business",
    name: "Business Tools",
    description: "CRM, payroll, sales, inventory, clients, analytics, projects, invoices, and stock calculators."
  },
  {
    id: "internet",
    name: "Internet & Utility Tools",
    description: "Browser capability tools for recording, devices, network, battery, typing, and random utilities."
  },
  {
    id: "extra",
    name: "Extra Tools",
    description: "Goals, bookmarks, reading lists, storage, themes, widgets, quotes, and motivation boards."
  }
];

function item(
  category: CategoryId,
  kind: ToolKind,
  slug: string,
  name: string,
  description: string,
  mode: string,
  tags: string[] = [],
  status: ToolStatus = "working",
  extra: Partial<ToolDefinition> = {}
): ToolDefinition {
  return {
    slug,
    name,
    category,
    kind,
    description,
    mode,
    tags: [category, kind, mode, ...tags],
    status,
    ...extra
  };
}

export const tools: ToolDefinition[] = [
  item("pdf", "pdf", "merge-pdf", "Merge PDF", "Combine multiple PDF files into one document.", "merge", ["combine"], "working", {
    featured: true
  }),
  item("pdf", "pdf", "split-pdf", "Split PDF", "Export every PDF page as its own file.", "split", ["pages"], "working"),
  item("pdf", "pdf", "compress-pdf", "Compress PDF", "Re-save a PDF with optimized metadata and a smaller download target.", "compress", ["optimize"], "working"),
  item("pdf", "pdf", "rotate-pdf", "Rotate PDF", "Rotate all pages in a PDF by 90, 180, or 270 degrees.", "rotate", ["pages"], "working"),
  item("pdf", "pdf", "pdf-reader", "PDF Reader", "Open a local PDF in an embedded browser reader.", "reader", ["preview"], "working"),
  item("pdf", "pdf", "jpg-to-pdf", "JPG to PDF", "Turn JPG or PNG images into a downloadable PDF.", "jpg-to-pdf", ["image"], "working", {
    featured: true
  }),
  item("pdf", "pdf", "pdf-to-jpg", "PDF to JPG", "Render every PDF page to downloadable JPG images locally.", "pdf-to-jpg", ["image"], "working"),
  item("pdf", "pdf", "add-watermark", "Add Watermark", "Stamp text across every PDF page.", "watermark", ["brand"], "working"),
  item("pdf", "pdf", "add-page-numbers", "Add Page Numbers", "Add footer page numbers to an existing PDF.", "page-numbers", ["footer"], "working"),
  item("pdf", "pdf", "pdf-lock", "PDF Lock", "Encrypt a PDF file locally with AES-GCM and a password-derived key.", "lock", ["security"], "working"),
  item("pdf", "pdf", "pdf-unlock", "PDF Unlock", "Decrypt a locally locked PDF vault back to the original PDF.", "unlock", ["security"], "working"),
  item("pdf", "pdf", "extract-pdf-pages", "Extract PDF Pages", "Export selected page ranges from a PDF.", "extract", ["pages"], "working"),
  item("pdf", "pdf", "pdf-preview-tool", "PDF Preview Tool", "Preview PDF metadata and render the file inline.", "preview", ["reader"], "working"),

  item("documents", "text", "word-counter", "Word Counter", "Count words, sentences, paragraphs, and reading time.", "word-counter", ["writing"], "working", {
    featured: true
  }),
  item("documents", "text", "character-counter", "Character Counter", "Count characters with and without spaces.", "character-counter", ["writing"], "working"),
  item("documents", "text", "text-compare", "Text Compare", "Compare two text blocks and highlight line differences.", "text-compare", ["diff"], "working"),
  item("documents", "text", "duplicate-remover", "Duplicate Remover", "Remove duplicate lines while keeping the first occurrence.", "duplicate-remover", ["cleanup"], "working"),
  item("documents", "text", "text-formatter", "Text Formatter", "Normalize spacing, punctuation gaps, and paragraph breaks.", "text-formatter", ["cleanup"], "working"),
  item("documents", "text", "fancy-text-generator", "Fancy Text Generator", "Generate decorative unicode variants for short headings.", "fancy-text", ["social"], "working"),
  item("documents", "text", "notes-app", "Notes App", "Persistent local notes with export support.", "notes", ["storage"], "working"),
  item("documents", "text", "markdown-editor", "Markdown Editor", "Write Markdown and preview headings, lists, links, and code.", "markdown", ["editor"], "working"),
  item("documents", "text", "rich-text-editor", "Rich Text Editor", "Browser-based rich text editor with local export.", "rich-text", ["editor"], "working"),
  item("documents", "text", "resume-builder", "Resume Builder", "Create a clean one-page resume and export it.", "resume", ["career"], "working"),
  item("documents", "text", "invoice-generator", "Invoice Generator", "Build invoice line items, totals, and PDF exports.", "invoice", ["billing"], "working", {
    featured: true
  }),
  item("documents", "text", "business-card-generator", "Business Card Generator", "Design and download a business card preview.", "business-card", ["brand"], "working"),
  item("documents", "text", "find-replace-tool", "Find & Replace Tool", "Replace exact text or regex matches.", "find-replace", ["editing"], "working"),
  item("documents", "text", "case-converter", "Case Converter", "Convert text to upper, lower, title, sentence, slug, and camel case.", "case-converter", ["editing"], "working"),
  item("documents", "text", "line-sorter", "Line Sorter", "Sort lines ascending, descending, or by length.", "line-sorter", ["cleanup"], "working"),
  item("documents", "text", "remove-empty-lines", "Remove Empty Lines", "Clean blank lines from pasted text.", "remove-empty-lines", ["cleanup"], "working"),
  item("documents", "text", "speech-to-text", "Speech to Text", "Use the browser speech recognition API where supported.", "speech-to-text", ["voice"], "working"),
  item("documents", "text", "text-to-speech", "Text to Speech", "Speak text aloud with available browser voices.", "text-to-speech", ["voice"], "working"),

  item("spreadsheets", "calculator", "expense-tracker", "Expense Tracker", "Track expenses, categories, and totals locally.", "expense-tracker", ["money"], "working"),
  item("spreadsheets", "calculator", "budget-planner", "Budget Planner", "Plan monthly income, spending, savings, and remaining budget.", "budget-planner", ["money"], "working", {
    featured: true
  }),
  item("spreadsheets", "calculator", "salary-calculator", "Salary Calculator", "Estimate take-home pay from salary, tax, and deductions.", "salary", ["money"], "working"),
  item("spreadsheets", "calculator", "loan-emi-calculator", "Loan EMI Calculator", "Calculate monthly payment, total interest, and loan cost.", "loan-emi", ["finance"], "working"),
  item("spreadsheets", "calculator", "currency-converter", "Currency Converter", "Offline converter with editable sample rates.", "currency", ["finance"], "working"),
  item("spreadsheets", "calculator", "gst-calculator", "GST Calculator", "Add or remove GST from a base amount.", "gst", ["tax"], "working"),
  item("spreadsheets", "calculator", "vat-calculator", "VAT Calculator", "Add or remove VAT from a base amount.", "vat", ["tax"], "working"),
  item("spreadsheets", "calculator", "percentage-calculator", "Percentage Calculator", "Find percentages, percentage change, and base values.", "percentage", ["math"], "working"),
  item("spreadsheets", "calculator", "age-calculator", "Age Calculator", "Calculate exact age from a birth date.", "age", ["date"], "working"),
  item("spreadsheets", "calculator", "profit-margin-calculator", "Profit Margin Calculator", "Calculate profit, margin, and markup.", "profit-margin", ["business"], "working"),
  item("spreadsheets", "calculator", "unit-converter", "Unit Converter", "Convert length, weight, temperature, and data units.", "unit", ["measure"], "working"),
  item("spreadsheets", "calculator", "time-zone-converter", "Time Zone Converter", "Compare a time across major time zones.", "timezone", ["time"], "working"),
  item("spreadsheets", "calculator", "date-difference-calculator", "Date Difference Calculator", "Count days, weeks, and months between two dates.", "date-difference", ["date"], "working"),
  item("spreadsheets", "calculator", "work-hours-calculator", "Work Hours Calculator", "Calculate payable work hours after breaks.", "work-hours", ["time"], "working"),
  item("spreadsheets", "calculator", "attendance-calculator", "Attendance Calculator", "Estimate attendance percentage and required presence.", "attendance", ["hr"], "working"),

  item("images", "image", "image-compressor", "Image Compressor", "Compress browser images to JPEG, PNG, or WebP.", "compress", ["canvas"], "working", {
    featured: true
  }),
  item("images", "image", "image-resizer", "Image Resizer", "Resize images to exact dimensions.", "resize", ["canvas"], "working"),
  item("images", "image", "image-cropper", "Image Cropper", "Crop a selected percentage area from an image.", "crop", ["canvas"], "working"),
  item("images", "image", "jpg-to-png", "JPG to PNG", "Convert JPG files to PNG in the browser.", "jpg-to-png", ["convert"], "working"),
  item("images", "image", "png-to-jpg", "PNG to JPG", "Convert PNG files to JPEG with background fill.", "png-to-jpg", ["convert"], "working"),
  item("images", "image", "qr-code-generator", "QR Code Generator", "Generate downloadable QR codes.", "qr", ["code"], "working"),
  item("images", "image", "barcode-generator", "Barcode Generator", "Generate CODE128 barcodes with JsBarcode.", "barcode", ["code"], "working"),
  item("images", "image", "meme-generator", "Meme Generator", "Add top and bottom captions to an image.", "meme", ["canvas"], "working"),
  item("images", "image", "image-filters", "Image Filters", "Apply grayscale, sepia, blur, contrast, and saturation filters.", "filters", ["canvas"], "working"),
  item("images", "image", "screenshot-to-pdf", "Screenshot to PDF", "Turn a composed note panel into a PDF using canvas capture.", "screenshot-pdf", ["pdf"], "working"),
  item("images", "image", "color-picker", "Color Picker", "Pick colors and copy HEX, RGB, and HSL values.", "color-picker", ["design"], "working"),
  item("images", "image", "gradient-generator", "Gradient Generator", "Create CSS gradients with downloadable snippets.", "gradient", ["design"], "working"),
  item("images", "image", "thumbnail-creator", "Thumbnail Creator", "Create a 1280x720 thumbnail from an image and title.", "thumbnail", ["canvas"], "working"),
  item("images", "image", "watermark-image-tool", "Watermark Image Tool", "Add text watermarks to uploaded images.", "watermark", ["canvas"], "working"),

  item("productivity", "productivity", "pomodoro-timer", "Pomodoro Timer", "Run focus and break sessions with notifications.", "pomodoro", ["timer"], "working"),
  item("productivity", "productivity", "to-do-app", "To-Do App", "Create and complete local tasks.", "todo", ["tasks"], "working"),
  item("productivity", "productivity", "habit-tracker", "Habit Tracker", "Track daily habits and streaks.", "habit", ["daily"], "working"),
  item("productivity", "productivity", "daily-planner", "Daily Planner", "Plan today with time blocks and notes.", "daily-planner", ["planner"], "working"),
  item("productivity", "productivity", "weekly-planner", "Weekly Planner", "Plan tasks across the week.", "weekly-planner", ["planner"], "working"),
  item("productivity", "productivity", "calendar-app", "Calendar App", "Month agenda with local events.", "calendar", ["date"], "working"),
  item("productivity", "productivity", "stopwatch", "Stopwatch", "Measure elapsed time with laps.", "stopwatch", ["timer"], "working"),
  item("productivity", "productivity", "countdown-timer", "Countdown Timer", "Run countdowns with notification alerts.", "countdown", ["timer"], "working"),
  item("productivity", "productivity", "team-task-board", "Team Task Board", "Kanban-style task board saved locally.", "task-board", ["kanban"], "working", {
    featured: true
  }),
  item("productivity", "productivity", "sticky-notes", "Sticky Notes", "Color-coded sticky notes saved offline.", "sticky-notes", ["notes"], "working"),
  item("productivity", "productivity", "clipboard-manager", "Clipboard Manager", "Save reusable snippets and copy them later.", "clipboard", ["copy"], "working"),
  item("productivity", "productivity", "focus-mode", "Focus Mode", "Fullscreen-ready distraction-free focus panel.", "focus", ["timer"], "working"),
  item("productivity", "productivity", "random-task-picker", "Random Task Picker", "Pick a random task from your list.", "random-task", ["tasks"], "working"),
  item("productivity", "productivity", "meeting-notes-app", "Meeting Notes App", "Capture agenda, decisions, and action items.", "meeting-notes", ["notes"], "working"),

  item("files", "file", "zip-file-viewer-ui", "ZIP File Viewer UI", "Inspect ZIP entries using JSZip.", "zip-viewer", ["archive"], "working"),
  item("files", "file", "file-renamer", "File Renamer", "Generate bulk rename previews and download a rename plan.", "renamer", ["bulk"], "working"),
  item("files", "file", "file-size-analyzer", "File Size Analyzer", "Analyze file types, sizes, and totals.", "size-analyzer", ["files"], "working"),
  item("files", "file", "duplicate-file-finder", "Duplicate File Finder", "Find duplicate files by size and SHA-256 hash.", "duplicate-finder", ["hash"], "working"),
  item("files", "file", "file-converter-ui", "File Converter", "Convert selected text, JSON, CSV, and image files to downloadable browser-safe formats.", "converter-ui", ["convert"], "working"),
  item("files", "file", "folder-notes-manager", "Folder Notes Manager", "Attach notes to folder names locally.", "folder-notes", ["notes"], "working"),
  item("files", "file", "drag-drop-file-upload", "Drag & Drop File Upload", "Drop files to preview metadata.", "drop-upload", ["upload"], "working"),
  item("files", "file", "local-file-organizer", "Local File Organizer", "Group selected files by type and generate an organization plan.", "organizer", ["files"], "working"),
  item("files", "file", "image-gallery-organizer", "Image Gallery Organizer", "Preview selected images as a local gallery.", "gallery", ["images"], "working"),

  item("developer", "developer", "json-formatter", "JSON Formatter", "Format JSON with indentation.", "json-formatter", ["json"], "working", {
    featured: true
  }),
  item("developer", "developer", "json-validator", "JSON Validator", "Validate JSON and show parse errors.", "json-validator", ["json"], "working"),
  item("developer", "developer", "base64-encoder", "Base64 Encoder", "Encode text to Base64.", "base64-encoder", ["encode"], "working"),
  item("developer", "developer", "base64-decoder", "Base64 Decoder", "Decode Base64 text.", "base64-decoder", ["decode"], "working"),
  item("developer", "developer", "url-encoder", "URL Encoder", "Encode text for URLs.", "url-encoder", ["encode"], "working"),
  item("developer", "developer", "url-decoder", "URL Decoder", "Decode URL-encoded text.", "url-decoder", ["decode"], "working"),
  item("developer", "developer", "regex-tester", "Regex Tester", "Test regex matches against sample text.", "regex", ["match"], "working"),
  item("developer", "developer", "sql-formatter", "SQL Formatter", "Format common SQL keywords onto readable lines.", "sql-formatter", ["sql"], "working"),
  item("developer", "developer", "html-previewer", "HTML Previewer", "Render HTML in a sandboxed preview.", "html-preview", ["html"], "working"),
  item("developer", "developer", "css-minifier", "CSS Minifier", "Remove CSS whitespace and comments.", "css-minifier", ["css"], "working"),
  item("developer", "developer", "js-minifier", "JS Minifier", "Basic JavaScript whitespace minifier.", "js-minifier", ["javascript"], "working"),
  item("developer", "developer", "uuid-generator", "UUID Generator", "Generate UUID v4 values.", "uuid", ["id"], "working"),
  item("developer", "developer", "password-generator", "Password Generator", "Generate strong random passwords.", "password-generator", ["security"], "working"),
  item("developer", "developer", "password-strength-checker", "Password Strength Checker", "Score password length, variety, and entropy hints.", "password-strength", ["security"], "working"),
  item("developer", "developer", "hash-generator", "Hash Generator", "Generate SHA-1, SHA-256, SHA-384, or SHA-512 hashes.", "hash", ["security"], "working"),
  item("developer", "developer", "color-code-converter", "Color Code Converter", "Convert HEX colors to RGB and HSL.", "color-converter", ["design"], "working"),

  item("business", "business", "crm-dashboard-ui", "CRM Dashboard UI", "Manage leads, pipeline values, and contact status.", "crm", ["sales"], "working"),
  item("business", "business", "employee-attendance-manager", "Employee Attendance Manager", "Track employee attendance rows and export CSV.", "attendance-manager", ["hr"], "working"),
  item("business", "business", "payroll-calculator", "Payroll Calculator", "Calculate gross pay, deductions, and net pay.", "payroll", ["hr"], "working"),
  item("business", "business", "sales-tracker", "Sales Tracker", "Track deals, revenue, and close status.", "sales", ["sales"], "working"),
  item("business", "business", "inventory-manager", "Inventory Manager", "Track products, stock levels, and reorder alerts.", "inventory", ["stock"], "working"),
  item("business", "business", "client-manager", "Client Manager", "Store client notes and next action dates locally.", "clients", ["crm"], "working"),
  item("business", "business", "analytics-dashboard", "Analytics Dashboard", "Dashboard cards for local workspace metrics.", "analytics", ["dashboard"], "working"),
  item("business", "business", "project-management-board", "Project Management Board", "Plan project tasks across status columns.", "projects", ["kanban"], "working"),
  item("business", "business", "invoice-tracker", "Invoice Tracker", "Track invoice status and outstanding totals.", "invoice-tracker", ["billing"], "working"),
  item("business", "business", "stock-calculator", "Stock Calculator", "Calculate stock profit, average cost, and return.", "stock", ["finance"], "working"),

  item("internet", "utility", "typing-speed-test", "Typing Speed Test", "Measure WPM and accuracy from a timed sample.", "typing", ["keyboard"], "working"),
  item("internet", "utility", "internet-speed-test-ui", "Internet Speed Test", "Run a local browser throughput benchmark and show Network Information API details.", "speed-ui", ["network"], "working"),
  item("internet", "utility", "voice-notes-recorder", "Voice Notes Recorder", "Record audio notes with MediaRecorder.", "voice-recorder", ["media"], "working"),
  item("internet", "utility", "screen-recorder", "Screen Recorder", "Record a screen stream using browser capture APIs.", "screen-recorder", ["media"], "working"),
  item("internet", "utility", "webcam-tester", "Webcam Tester", "Open a camera preview with permission.", "webcam", ["device"], "working"),
  item("internet", "utility", "microphone-tester", "Microphone Tester", "Read microphone level through Web Audio.", "microphone", ["device"], "working"),
  item("internet", "utility", "battery-status-viewer", "Battery Status Viewer", "Show battery level where supported.", "battery", ["device"], "working"),
  item("internet", "utility", "network-info-viewer", "Network Info Viewer", "Show browser connection information where supported.", "network", ["device"], "working"),
  item("internet", "utility", "clipboard-tools", "Clipboard Tools", "Read, write, and store clipboard snippets where supported.", "clipboard-tools", ["copy"], "working"),
  item("internet", "utility", "random-generator", "Random Generator", "Generate random numbers, names, colors, and choices.", "random", ["random"], "working"),
  item("internet", "utility", "dice-roller", "Dice Roller", "Roll common dice with local history.", "dice", ["random"], "working"),
  item("internet", "utility", "coin-flip", "Coin Flip", "Flip a coin and track results.", "coin", ["random"], "working"),
  item("internet", "utility", "timer-collection", "Timer Collection", "Run named timers for multiple activities.", "timer-collection", ["timer"], "working"),

  item("extra", "extra", "daily-quotes-generator", "Daily Quotes Generator", "Generate a rotating local quote card.", "quotes", ["motivation"], "working"),
  item("extra", "extra", "motivation-board", "Motivation Board", "Create a visual motivation board from notes.", "motivation", ["goals"], "working"),
  item("extra", "extra", "goal-tracker", "Goal Tracker", "Track goals, progress, and target dates.", "goals", ["planning"], "working"),
  item("extra", "extra", "bookmark-manager", "Bookmark Manager", "Save bookmark titles and URLs locally.", "bookmarks", ["links"], "working"),
  item("extra", "extra", "reading-list-manager", "Reading List Manager", "Track articles, books, status, and priority.", "reading-list", ["links"], "working"),
  item("extra", "extra", "offline-notes-storage", "Offline Notes Storage", "Persistent browser notes with export and import.", "offline-notes", ["storage"], "working"),
  item("extra", "extra", "theme-customizer", "Theme Customizer", "Customize accent color and density preferences.", "theme", ["settings"], "working"),
  item("extra", "extra", "widget-dashboard", "Widget Dashboard", "Arrange lightweight widgets and counters.", "widgets", ["dashboard"], "working"),
  item("extra", "extra", "keyboard-shortcut-viewer", "Keyboard Shortcut Viewer", "View and search app shortcut definitions.", "shortcuts", ["keyboard"], "working"),
  item("extra", "extra", "browser-storage-viewer", "Browser Storage Viewer", "Inspect localStorage keys used by this app.", "storage-viewer", ["storage"], "working")
];

export const functionalTools = tools.filter((tool) => tool.status === "working");

export function getToolBySlug(slug: string) {
  return tools.find((tool) => tool.slug === slug);
}

export function toolsByCategory(category: CategoryId) {
  return tools.filter((tool) => tool.category === category);
}

export function searchTools(query: string, category?: CategoryId | "all") {
  const normalized = query.trim().toLowerCase();
  return tools.filter((tool) => {
    const matchesCategory = !category || category === "all" || tool.category === category;
    const haystack = `${tool.name} ${tool.description} ${tool.tags.join(" ")}`.toLowerCase();
    return matchesCategory && (!normalized || haystack.includes(normalized));
  });
}
