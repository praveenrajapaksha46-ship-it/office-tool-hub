"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import jsPDF from "jspdf";
import JSZip from "jszip";
import QRCode from "qrcode";
import JsBarcode from "jsbarcode";
import html2canvas from "html2canvas";
import {
  Bold,
  Check,
  Clipboard,
  Copy,
  Download,
  Eraser,
  FileDown,
  ImagePlus,
  Italic,
  Mic,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Square,
  Trash2,
  Upload
} from "lucide-react";
import { useApp } from "@/components/providers/app-providers";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import type { StoredRecord, ToolDefinition } from "@/lib/types";
import {
  downloadBlob,
  downloadText,
  formatBytes,
  hashFile,
  hashText,
  readableDate,
  slugify,
  toCsv,
  uid
} from "@/lib/utils";
import { useLocalStorage } from "@/lib/storage";
import { useIndexedValue } from "@/lib/indexed-db";

type Field = {
  key: keyof StoredRecord | string;
  label: string;
  type?: "text" | "number" | "date" | "select";
  options?: string[];
};

const sampleText =
  "Quarterly planning notes\n\nLaunch office toolkit landing page.\nClean duplicate records.\nExport client invoice.";

export function ToolRenderer({ tool }: { tool: ToolDefinition }) {
  if (tool.kind === "pdf") return <PdfTool tool={tool} />;
  if (tool.kind === "text") return <TextTool tool={tool} />;
  if (tool.kind === "calculator") return <CalculatorTool tool={tool} />;
  if (tool.kind === "image") return <ImageTool tool={tool} />;
  if (tool.kind === "productivity") return <ProductivityTool tool={tool} />;
  if (tool.kind === "file") return <FileTool tool={tool} />;
  if (tool.kind === "developer") return <DeveloperTool tool={tool} />;
  if (tool.kind === "business") return <BusinessTool tool={tool} />;
  if (tool.kind === "utility") return <UtilityTool tool={tool} />;
  return <ExtraTool tool={tool} />;
}

function Panel({
  title,
  children,
  actions
}: {
  title: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section className="glass-panel rounded-2xl">
      <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-lg font-semibold">{title}</h2>
        {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
      </div>
      <div className="p-4">{children}</div>
    </section>
  );
}

function ResultCard({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-xl border bg-background/70 p-4">
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="mt-1 text-2xl font-semibold">{value}</div>
    </div>
  );
}

function FileInput({
  accept,
  multiple,
  onFiles
}: {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const [dragging, setDragging] = useState(false);

  return (
    <label
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragging(false);
        onFiles(Array.from(event.dataTransfer.files));
      }}
      className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-background/70 p-6 text-center transition ${
        dragging ? "border-primary bg-primary/10" : "hover:bg-muted"
      }`}
    >
      <Upload className="mb-3 h-7 w-7 text-primary" />
      <span className="font-medium">Drop files or browse</span>
      <span className="mt-1 text-sm text-muted-foreground">{accept || "Any local files"}</span>
      <input
        className="hidden"
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(event) => onFiles(Array.from(event.target.files ?? []))}
      />
    </label>
  );
}

async function fileToDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function loadImage(file: File | string) {
  const src = typeof file === "string" ? file : await fileToDataUrl(file);
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Image failed to load."));
    image.src = src;
  });
}

function blobFromBytes(bytes: Uint8Array, type = "application/pdf") {
  return new Blob([arrayBufferFromBytes(bytes)], { type });
}

function arrayBufferFromBytes(bytes: Uint8Array) {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

function PdfTool({ tool }: { tool: ToolDefinition }) {
  const [files, setFiles] = useState<File[]>([]);
  const [status, setStatus] = useState("Ready");
  const [watermark, setWatermark] = useState("CONFIDENTIAL");
  const [rotation, setRotation] = useState(90);
  const [range, setRange] = useState("1");
  const [password, setPassword] = useState("");
  const [previewUrl, setPreviewUrl] = useState("");
  const { notify } = useApp();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const firstPdf = files[0];

  async function runPdfAction() {
    try {
      if (!files.length) {
        notify("Choose a PDF first");
        return;
      }
      setStatus("Processing...");

      if (tool.mode === "merge") {
        const merged = await PDFDocument.create();
        for (const file of files) {
          const source = await PDFDocument.load(await file.arrayBuffer(), { ignoreEncryption: true });
          const pages = await merged.copyPages(source, source.getPageIndices());
          pages.forEach((page) => merged.addPage(page));
        }
        downloadBlob("merged.pdf", blobFromBytes(await merged.save()));
      }

      if (tool.mode === "split") {
        const source = await PDFDocument.load(await firstPdf.arrayBuffer(), { ignoreEncryption: true });
        const zip = new JSZip();
        for (const index of source.getPageIndices()) {
          const doc = await PDFDocument.create();
          const [page] = await doc.copyPages(source, [index]);
          doc.addPage(page);
          zip.file(`page-${index + 1}.pdf`, await doc.save());
        }
        downloadBlob("split-pages.zip", await zip.generateAsync({ type: "blob" }));
      }

      if (tool.mode === "compress") {
        const source = await PDFDocument.load(await firstPdf.arrayBuffer(), { ignoreEncryption: true });
        source.setTitle(firstPdf.name.replace(/\.pdf$/i, ""));
        source.setProducer("Office Tool Hub");
        downloadBlob("optimized.pdf", blobFromBytes(await source.save({ useObjectStreams: true })));
      }

      if (tool.mode === "rotate") {
        const doc = await PDFDocument.load(await firstPdf.arrayBuffer(), { ignoreEncryption: true });
        doc.getPages().forEach((page) => page.setRotation(degrees(rotation)));
        downloadBlob("rotated.pdf", blobFromBytes(await doc.save()));
      }

      if (tool.mode === "jpg-to-pdf") {
        const pdf = new jsPDF({ unit: "pt", format: "a4" });
        for (let index = 0; index < files.length; index += 1) {
          const image = await loadImage(files[index]);
          if (index) pdf.addPage();
          const pageWidth = pdf.internal.pageSize.getWidth();
          const pageHeight = pdf.internal.pageSize.getHeight();
          const ratio = Math.min(pageWidth / image.width, pageHeight / image.height);
          const width = image.width * ratio;
          const height = image.height * ratio;
          pdf.addImage(await fileToDataUrl(files[index]), "JPEG", (pageWidth - width) / 2, (pageHeight - height) / 2, width, height);
        }
        pdf.save("images.pdf");
      }

      if (tool.mode === "pdf-to-jpg") {
        const zipBlob = await renderPdfToJpgZip(firstPdf);
        downloadBlob(`${firstPdf.name.replace(/\.pdf$/i, "")}-jpg-pages.zip`, zipBlob);
      }

      if (tool.mode === "lock") {
        if (!password.trim()) {
          setStatus("Enter a password before locking the PDF.");
          return;
        }
        downloadBlob(`${firstPdf.name.replace(/\.pdf$/i, "")}.locked.othpdf`, await encryptPdfVault(firstPdf, password));
      }

      if (tool.mode === "unlock") {
        if (!password.trim()) {
          setStatus("Enter the password used to lock this file.");
          return;
        }
        const unlocked = await decryptPdfVault(firstPdf, password);
        downloadBlob(unlocked.name, unlocked.blob);
      }

      if (tool.mode === "watermark") {
        const doc = await PDFDocument.load(await firstPdf.arrayBuffer(), { ignoreEncryption: true });
        const font = await doc.embedFont(StandardFonts.HelveticaBold);
        doc.getPages().forEach((page) => {
          const { width, height } = page.getSize();
          page.drawText(watermark, {
            x: width * 0.18,
            y: height * 0.48,
            size: Math.max(24, width / 14),
            font,
            color: rgb(0.9, 0.1, 0.1),
            opacity: 0.28,
            rotate: degrees(-32)
          });
        });
        downloadBlob("watermarked.pdf", blobFromBytes(await doc.save()));
      }

      if (tool.mode === "page-numbers") {
        const doc = await PDFDocument.load(await firstPdf.arrayBuffer(), { ignoreEncryption: true });
        const font = await doc.embedFont(StandardFonts.Helvetica);
        const pages = doc.getPages();
        pages.forEach((page, index) => {
          const { width } = page.getSize();
          page.drawText(`${index + 1} / ${pages.length}`, {
            x: width / 2 - 18,
            y: 24,
            size: 10,
            font,
            color: rgb(0.2, 0.2, 0.2)
          });
        });
        downloadBlob("numbered.pdf", blobFromBytes(await doc.save()));
      }

      if (tool.mode === "extract") {
        const doc = await PDFDocument.load(await firstPdf.arrayBuffer(), { ignoreEncryption: true });
        const wanted = parsePageRange(range, doc.getPageCount());
        const output = await PDFDocument.create();
        const pages = await output.copyPages(doc, wanted);
        pages.forEach((page) => output.addPage(page));
        downloadBlob("extracted-pages.pdf", blobFromBytes(await output.save()));
      }

      setStatus("Done");
      notify("PDF exported", `${tool.name} completed.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "PDF action failed.");
    }
  }

  const readerMode = tool.mode === "reader" || tool.mode === "preview";

  return (
    <Panel
      title="PDF workspace"
      actions={
        readerMode ? null : (
          <Button onClick={runPdfAction}>
            <FileDown className="h-4 w-4" /> Process PDF
          </Button>
        )
      }
    >
      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-4">
          <FileInput
            accept={tool.mode === "jpg-to-pdf" ? "image/*" : tool.mode === "unlock" ? ".othpdf,.locked,.enc,application/octet-stream" : "application/pdf"}
            multiple={tool.mode === "merge" || tool.mode === "jpg-to-pdf"}
            onFiles={setFiles}
          />
          <div className="rounded-xl border bg-background/70 p-4">
            <p className="text-sm font-medium">Selected files</p>
            <div className="mt-2 space-y-2 text-sm text-muted-foreground">
              {files.length ? files.map((file) => <div key={file.name}>{file.name} - {formatBytes(file.size)}</div>) : "No files selected"}
            </div>
          </div>
          {tool.mode === "rotate" ? (
            <div>
              <Label>Rotation</Label>
              <Select value={rotation} onChange={(event) => setRotation(Number(event.target.value))}>
                <option value={90}>90 degrees</option>
                <option value={180}>180 degrees</option>
                <option value={270}>270 degrees</option>
              </Select>
            </div>
          ) : null}
          {tool.mode === "watermark" ? (
            <div>
              <Label>Watermark text</Label>
              <Input value={watermark} onChange={(event) => setWatermark(event.target.value)} />
            </div>
          ) : null}
          {tool.mode === "extract" ? (
            <div>
              <Label>Pages</Label>
              <Input value={range} onChange={(event) => setRange(event.target.value)} placeholder="1,3,5-7" />
            </div>
          ) : null}
          {tool.mode === "lock" || tool.mode === "unlock" ? (
            <div>
              <Label>Password</Label>
              <Input
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder={tool.mode === "lock" ? "Create a strong password" : "Enter the lock password"}
              />
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                Lock creates an AES-GCM encrypted local vault file. Unlock restores the original PDF when the password matches.
              </p>
            </div>
          ) : null}
          <p className="text-sm text-muted-foreground">{status}</p>
        </div>
        <div className="min-h-96 rounded-2xl border bg-background/70 p-4">
          {readerMode ? (
            <>
              <Button
                variant="outline"
                onClick={() => {
                  if (!firstPdf) {
                    notify("Choose a PDF first");
                    return;
                  }
                  if (previewUrl) URL.revokeObjectURL(previewUrl);
                  setPreviewUrl(URL.createObjectURL(firstPdf));
                }}
              >
                <Play className="h-4 w-4" /> Preview
              </Button>
              {previewUrl ? <iframe title="PDF preview" className="mt-4 h-[34rem] w-full rounded-xl border" src={previewUrl} /> : null}
            </>
          ) : (
            <div className="flex h-full min-h-80 items-center justify-center rounded-xl border border-dashed text-center text-sm text-muted-foreground">
              Output downloads automatically when processing finishes.
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}

async function renderPdfToJpgZip(file: File) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();

  const documentTask = pdfjs.getDocument({ data: await file.arrayBuffer() });
  const pdf = await documentTask.promise;
  const zip = new JSZip();

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not create canvas context.");

    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    await page.render({ canvas, canvasContext: context, viewport }).promise;
    zip.file(`page-${String(pageNumber).padStart(3, "0")}.jpg`, await canvasToBlob(canvas, "image/jpeg", 0.92));
  }

  return zip.generateAsync({ type: "blob" });
}

function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number) {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Canvas export failed."))), type, quality);
  });
}

async function encryptPdfVault(file: File, password: string) {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await derivePasswordKey(password, salt, ["encrypt"]);
  const encrypted = new Uint8Array(
    await crypto.subtle.encrypt({ name: "AES-GCM", iv: arrayBufferFromBytes(iv) }, key, await file.arrayBuffer())
  );
  const metadata = new TextEncoder().encode(JSON.stringify({ name: file.name, type: file.type || "application/pdf", createdAt: new Date().toISOString() }));
  const magic = new TextEncoder().encode("OTHLOCK1");
  const length = new Uint8Array(4);
  new DataView(length.buffer).setUint32(0, metadata.byteLength, false);
  return new Blob(
    [magic, salt, iv, length, metadata, encrypted].map((part) => arrayBufferFromBytes(part)),
    { type: "application/octet-stream" }
  );
}

async function decryptPdfVault(file: File, password: string) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  const magic = new TextDecoder().decode(bytes.slice(0, 8));
  if (magic !== "OTHLOCK1") throw new Error("This is not an Office Tool Hub locked PDF file.");

  const salt = bytes.slice(8, 24);
  const iv = bytes.slice(24, 36);
  const metadataLength = new DataView(bytes.slice(36, 40).buffer).getUint32(0, false);
  const metadataStart = 40;
  const metadataEnd = metadataStart + metadataLength;
  const metadata = JSON.parse(new TextDecoder().decode(bytes.slice(metadataStart, metadataEnd))) as { name?: string; type?: string };
  const encrypted = bytes.slice(metadataEnd);
  const key = await derivePasswordKey(password, salt, ["decrypt"]);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv: arrayBufferFromBytes(iv) }, key, arrayBufferFromBytes(encrypted));
  return {
    name: metadata.name?.endsWith(".pdf") ? metadata.name : "unlocked.pdf",
    blob: new Blob([decrypted], { type: metadata.type || "application/pdf" })
  };
}

async function derivePasswordKey(password: string, salt: Uint8Array, usages: KeyUsage[]) {
  const keyMaterial = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, [
    "deriveKey"
  ]);
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt: arrayBufferFromBytes(salt), iterations: 210000, hash: "SHA-256" },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    usages
  );
}

function parsePageRange(input: string, total: number) {
  const pages = new Set<number>();
  input
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .forEach((part) => {
      if (part.includes("-")) {
        const [start, end] = part.split("-").map((value) => Number(value.trim()));
        for (let page = start; page <= end; page += 1) {
          if (page >= 1 && page <= total) pages.add(page - 1);
        }
      } else {
        const page = Number(part);
        if (page >= 1 && page <= total) pages.add(page - 1);
      }
    });
  return Array.from(pages).sort((a, b) => a - b);
}

function TextTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(sampleText);
  const [secondary, setSecondary] = useState("Quarterly planning notes\n\nLaunch office toolkit.\nExport client invoice.");
  const [find, setFind] = useState("office");
  const [replace, setReplace] = useState("workspace");
  const [output, setOutput] = useState("");
  const { notify } = useApp();

  useEffect(() => {
    setOutput(runTextTransform(tool.mode, input, secondary, find, replace));
  }, [find, input, replace, secondary, tool.mode]);

  if (["notes", "offline-notes"].includes(tool.mode)) {
    return <RecordManager title={tool.name} storageKey={`uot-${tool.slug}`} fields={[{ key: "title", label: "Title" }, { key: "notes", label: "Note" }]} />;
  }

  if (tool.mode === "markdown") return <MarkdownEditor tool={tool} />;
  if (tool.mode === "rich-text") return <RichTextEditor tool={tool} />;
  if (["resume", "invoice", "business-card"].includes(tool.mode)) return <DocumentBuilder tool={tool} />;
  if (tool.mode === "speech-to-text") return <SpeechToText />;
  if (tool.mode === "text-to-speech") return <TextToSpeech />;

  return (
    <Panel
      title="Text workspace"
      actions={
        <>
          <Button variant="outline" onClick={() => navigator.clipboard.writeText(output).then(() => notify("Copied"))}>
            <Copy className="h-4 w-4" /> Copy
          </Button>
          <Button onClick={() => downloadText(`${tool.slug}.txt`, output || input)}>
            <Download className="h-4 w-4" /> Download
          </Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-3">
          <Textarea value={input} onChange={(event) => setInput(event.target.value)} className="min-h-80" />
          {tool.mode === "text-compare" ? (
            <Textarea value={secondary} onChange={(event) => setSecondary(event.target.value)} className="min-h-48" />
          ) : null}
          {tool.mode === "find-replace" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input value={find} onChange={(event) => setFind(event.target.value)} placeholder="Find" />
              <Input value={replace} onChange={(event) => setReplace(event.target.value)} placeholder="Replace" />
            </div>
          ) : null}
        </div>
        <div className="space-y-4">
          {["word-counter", "character-counter"].includes(tool.mode) ? <TextStats text={input} /> : null}
          <pre className="min-h-80 whitespace-pre-wrap rounded-2xl border bg-background/70 p-4 text-sm leading-6">{output}</pre>
        </div>
      </div>
    </Panel>
  );
}

function runTextTransform(mode: string, input: string, secondary: string, find: string, replace: string) {
  const lines = input.split(/\r?\n/);
  if (mode === "word-counter") {
    const words = input.trim().match(/\S+/g)?.length ?? 0;
    return `Words: ${words}\nSentences: ${(input.match(/[.!?]+/g) ?? []).length}\nParagraphs: ${input.split(/\n\s*\n/).filter(Boolean).length}\nReading time: ${Math.max(1, Math.ceil(words / 220))} min`;
  }
  if (mode === "character-counter") {
    return `Characters: ${input.length}\nWithout spaces: ${input.replace(/\s/g, "").length}\nLines: ${lines.length}`;
  }
  if (mode === "text-compare") {
    const right = secondary.split(/\r?\n/);
    return lines
      .map((line, index) => (line === right[index] ? `  ${line}` : `- ${line}\n+ ${right[index] ?? ""}`))
      .join("\n");
  }
  if (mode === "duplicate-remover") return Array.from(new Set(lines)).join("\n");
  if (mode === "text-formatter") return input.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (mode === "fancy-text") return `${input.toUpperCase()}\n${input.split("").join(" ")}\n${input.replace(/[aeiou]/gi, (match) => match.toUpperCase())}`;
  if (mode === "find-replace") return input.replace(new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g"), replace);
  if (mode === "case-converter") {
    const title = input.toLowerCase().replace(/\b\w/g, (match) => match.toUpperCase());
    const sentence = input.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (match) => match.toUpperCase());
    return `UPPER\n${input.toUpperCase()}\n\nlower\n${input.toLowerCase()}\n\nTitle\n${title}\n\nSentence\n${sentence}\n\nslug\n${slugify(input)}\n\ncamel\n${slugify(input).replace(/-([a-z])/g, (_, char) => String(char).toUpperCase())}`;
  }
  if (mode === "line-sorter") return [...lines].sort((a, b) => a.localeCompare(b)).join("\n");
  if (mode === "remove-empty-lines") return lines.filter((line) => line.trim()).join("\n");
  return input;
}

function TextStats({ text }: { text: string }) {
  const words = text.trim().match(/\S+/g)?.length ?? 0;
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <ResultCard label="Words" value={words} />
      <ResultCard label="Characters" value={text.length} />
      <ResultCard label="Read time" value={`${Math.max(1, Math.ceil(words / 220))}m`} />
    </div>
  );
}

function MarkdownEditor({ tool }: { tool: ToolDefinition }) {
  const [value, setValue] = useLocalStorage(`uot-${tool.slug}`, "# Project Notes\n\n- Draft agenda\n- Export summary\n\n`local first`");
  const html = useMemo(() => markdownToHtml(value), [value]);
  return (
    <Panel title="Markdown editor" actions={<Button onClick={() => downloadText("notes.md", value)}><Download className="h-4 w-4" /> Download</Button>}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Textarea value={value} onChange={(event) => setValue(event.target.value)} className="min-h-96 font-mono" />
        <div className="min-h-96 rounded-2xl border bg-background/70 p-4 leading-7" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </Panel>
  );
}

function markdownToHtml(markdown: string) {
  return markdown
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/^### (.*)$/gm, "<h3 class='text-lg font-semibold'>$1</h3>")
    .replace(/^## (.*)$/gm, "<h2 class='text-xl font-semibold'>$1</h2>")
    .replace(/^# (.*)$/gm, "<h1 class='text-2xl font-semibold'>$1</h1>")
    .replace(/^- (.*)$/gm, "<li>$1</li>")
    .replace(/`([^`]+)`/g, "<code class='rounded bg-muted px-1'>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br />");
}

function RichTextEditor({ tool }: { tool: ToolDefinition }) {
  const editorRef = useRef<HTMLDivElement>(null);
  const { notify } = useApp();
  return (
    <Panel
      title="Rich text editor"
      actions={
        <>
          <Button variant="outline" onClick={() => document.execCommand("bold")}><Bold className="h-4 w-4" /></Button>
          <Button variant="outline" onClick={() => document.execCommand("italic")}><Italic className="h-4 w-4" /></Button>
          <Button
            onClick={() => {
              downloadText("rich-text.html", editorRef.current?.innerHTML ?? "", "text/html");
              notify("HTML exported");
            }}
          >
            <Download className="h-4 w-4" /> Export
          </Button>
        </>
      }
    >
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        className="min-h-96 rounded-2xl border bg-background/70 p-5 leading-7 outline-none focus:ring-2 focus:ring-ring"
      >
        <h2>Board meeting summary</h2>
        <p>Edit this text, apply formatting, then export HTML.</p>
      </div>
    </Panel>
  );
}

function SpeechToText() {
  const [text, setText] = useState("");
  const [status, setStatus] = useState("Idle");
  const recognitionRef = useRef<unknown>(null);

  function start() {
    const SpeechRecognition =
      (window as typeof window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .SpeechRecognition ??
      (window as typeof window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike })
        .webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setStatus("Speech recognition is not supported in this browser.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = (event: SpeechRecognitionEventLike) => {
      const transcript = Array.from(event.results)
        .map((result) => result[0]?.transcript ?? "")
        .join(" ");
      setText(transcript);
    };
    recognition.onend = () => setStatus("Stopped");
    recognition.start();
    recognitionRef.current = recognition;
    setStatus("Listening...");
  }

  return (
    <Panel
      title="Speech to text"
      actions={
        <>
          <Button onClick={start}><Mic className="h-4 w-4" /> Start</Button>
          <Button variant="outline" onClick={() => (recognitionRef.current as SpeechRecognitionLike | null)?.stop()}><Square className="h-4 w-4" /> Stop</Button>
          <Button variant="outline" onClick={() => downloadText("speech-notes.txt", text)}><Download className="h-4 w-4" /> Export</Button>
        </>
      }
    >
      <p className="mb-3 text-sm text-muted-foreground">{status}</p>
      <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-80" />
    </Panel>
  );
}

type SpeechRecognitionLike = {
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEventLike) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
};

function TextToSpeech() {
  const [text, setText] = useState("Welcome to Office Tool Hub. This voice is generated by your browser.");
  const [rate, setRate] = useState(1);
  return (
    <Panel
      title="Text to speech"
      actions={
        <>
          <Button
            onClick={() => {
              const utterance = new SpeechSynthesisUtterance(text);
              utterance.rate = rate;
              speechSynthesis.speak(utterance);
            }}
          >
            <Play className="h-4 w-4" /> Speak
          </Button>
          <Button variant="outline" onClick={() => speechSynthesis.cancel()}><Square className="h-4 w-4" /> Stop</Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_16rem]">
        <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-80" />
        <div>
          <Label>Rate</Label>
          <Input type="range" min="0.5" max="2" step="0.1" value={rate} onChange={(event) => setRate(Number(event.target.value))} />
          <p className="mt-2 text-sm text-muted-foreground">{rate.toFixed(1)}x</p>
        </div>
      </div>
    </Panel>
  );
}

function DocumentBuilder({ tool }: { tool: ToolDefinition }) {
  const [name, setName] = useState("Alex Morgan");
  const [company, setCompany] = useState("Northstar Studio");
  const [details, setDetails] = useState("Product lead\nalex@example.com\n+1 555 0134");
  const [items, setItems] = useState<StoredRecord[]>([
    { id: uid("line"), title: "Strategy workshop", amount: 750 },
    { id: uid("line"), title: "Document templates", amount: 320 }
  ]);
  const previewRef = useRef<HTMLDivElement>(null);

  async function exportPdf() {
    if (!previewRef.current) return;
    const canvas = await html2canvas(previewRef.current, { backgroundColor: "#ffffff" });
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const width = pdf.internal.pageSize.getWidth();
    const height = (canvas.height * width) / canvas.width;
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, width, height);
    pdf.save(`${tool.slug}.pdf`);
  }

  const total = items.reduce((sum, item) => sum + Number(item.amount ?? 0), 0);

  return (
    <Panel title={tool.name} actions={<Button onClick={exportPdf}><Download className="h-4 w-4" /> Export PDF</Button>}>
      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="space-y-3">
          <Input value={name} onChange={(event) => setName(event.target.value)} placeholder="Name" />
          <Input value={company} onChange={(event) => setCompany(event.target.value)} placeholder="Company" />
          <Textarea value={details} onChange={(event) => setDetails(event.target.value)} />
          {tool.mode === "invoice" ? (
            <div className="space-y-2">
              {items.map((item) => (
                <div key={item.id} className="grid grid-cols-[1fr_7rem_2.5rem] gap-2">
                  <Input value={item.title} onChange={(event) => setItems((rows) => rows.map((row) => row.id === item.id ? { ...row, title: event.target.value } : row))} />
                  <Input type="number" value={item.amount ?? 0} onChange={(event) => setItems((rows) => rows.map((row) => row.id === item.id ? { ...row, amount: Number(event.target.value) } : row))} />
                  <Button variant="ghost" size="icon" onClick={() => setItems((rows) => rows.filter((row) => row.id !== item.id))}><Trash2 className="h-4 w-4" /></Button>
                </div>
              ))}
              <Button variant="outline" onClick={() => setItems((rows) => [...rows, { id: uid("line"), title: "New item", amount: 100 }])}><Plus className="h-4 w-4" /> Add line</Button>
            </div>
          ) : null}
        </div>
        <div ref={previewRef} className="rounded-2xl border bg-white p-8 text-slate-950 shadow-panel">
          {tool.mode === "resume" ? (
            <>
              <h2 className="text-3xl font-bold">{name}</h2>
              <p className="mt-1 text-cyan-700">{company}</p>
              <div className="mt-5 whitespace-pre-line text-sm leading-6">{details}</div>
              <h3 className="mt-6 font-bold">Experience</h3>
              <p className="mt-2 text-sm leading-6">Led office operations, built automated document workflows, and improved reporting cadence.</p>
            </>
          ) : tool.mode === "invoice" ? (
            <>
              <div className="flex justify-between gap-6">
                <div>
                  <h2 className="text-3xl font-bold">Invoice</h2>
                  <p className="mt-1">{company}</p>
                </div>
                <div className="text-right text-sm">{readableDate()}</div>
              </div>
              <p className="mt-6 whitespace-pre-line text-sm">{details}</p>
              <div className="mt-6 space-y-2">
                {items.map((item) => (
                  <div key={item.id} className="flex justify-between border-b py-2 text-sm">
                    <span>{item.title}</span>
                    <span>${Number(item.amount ?? 0).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-5 text-right text-2xl font-bold">${total.toFixed(2)}</div>
            </>
          ) : (
            <div className="mx-auto flex aspect-[1.75/1] max-w-md flex-col justify-between rounded-2xl bg-slate-950 p-6 text-white">
              <div>
                <h2 className="text-2xl font-bold">{name}</h2>
                <p className="text-cyan-200">{company}</p>
              </div>
              <p className="whitespace-pre-line text-sm text-slate-200">{details}</p>
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}

function CalculatorTool({ tool }: { tool: ToolDefinition }) {
  if (tool.mode === "expense-tracker") {
    return <RecordManager title="Expense tracker" storageKey="uot-expenses" fields={[{ key: "title", label: "Expense" }, { key: "amount", label: "Amount", type: "number" }, { key: "status", label: "Category", type: "select", options: ["Office", "Travel", "Software", "Meals"] }, { key: "date", label: "Date", type: "date" }]} showTotals />;
  }
  if (tool.mode === "budget-planner") return <BudgetPlanner />;
  if (tool.mode === "currency") return <CurrencyConverter />;
  if (tool.mode === "unit") return <UnitConverter />;
  if (tool.mode === "timezone") return <TimezoneConverter />;
  if (["age", "date-difference", "work-hours", "attendance"].includes(tool.mode)) return <DateTimeCalculator mode={tool.mode} />;
  return <MoneyMathCalculator mode={tool.mode} />;
}

function MoneyMathCalculator({ mode }: { mode: string }) {
  const [a, setA] = useState(5000);
  const [b, setB] = useState(12);
  const [c, setC] = useState(2);
  const result = useMemo(() => {
    if (mode === "salary") return { main: a - (a * b) / 100 - c, label: "Take-home pay" };
    if (mode === "loan-emi") {
      const monthlyRate = b / 100 / 12;
      const months = c * 12;
      const emi = (a * monthlyRate * (1 + monthlyRate) ** months) / ((1 + monthlyRate) ** months - 1);
      return { main: emi, label: "Monthly EMI" };
    }
    if (mode === "gst" || mode === "vat") return { main: a + (a * b) / 100, label: "Tax inclusive amount" };
    if (mode === "percentage") return { main: (a * b) / 100, label: `${b}% of ${a}` };
    if (mode === "profit-margin") return { main: ((a - b) / a) * 100, label: "Profit margin %" };
    if (mode === "payroll") return { main: a * b - c, label: "Net pay" };
    if (mode === "stock") return { main: (b - a) * c, label: "Profit / loss" };
    return { main: a, label: "Result" };
  }, [a, b, c, mode]);

  const labels: Record<string, [string, string, string]> = {
    salary: ["Gross pay", "Tax %", "Deductions"],
    "loan-emi": ["Principal", "Annual rate %", "Years"],
    gst: ["Amount", "GST %", "Unused"],
    vat: ["Amount", "VAT %", "Unused"],
    percentage: ["Base", "Percent", "Unused"],
    "profit-margin": ["Revenue", "Cost", "Unused"],
    payroll: ["Hourly rate", "Hours", "Deductions"],
    stock: ["Buy price", "Sell price", "Shares"]
  };
  const [labelA, labelB, labelC] = labels[mode] ?? ["Value A", "Value B", "Value C"];

  return (
    <Panel title="Calculator">
      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="grid gap-3">
          <Label>{labelA}</Label>
          <Input type="number" value={a} onChange={(event) => setA(Number(event.target.value))} />
          <Label>{labelB}</Label>
          <Input type="number" value={b} onChange={(event) => setB(Number(event.target.value))} />
          {!["gst", "vat", "percentage", "profit-margin"].includes(mode) ? (
            <>
              <Label>{labelC}</Label>
              <Input type="number" value={c} onChange={(event) => setC(Number(event.target.value))} />
            </>
          ) : null}
        </div>
        <div className="grid content-start gap-3 sm:grid-cols-2">
          <ResultCard label={result.label} value={Number.isFinite(result.main) ? result.main.toFixed(2) : "0.00"} />
          <ResultCard label="Inputs" value={`${a}, ${b}${["gst", "vat", "percentage", "profit-margin"].includes(mode) ? "" : `, ${c}`}`} />
        </div>
      </div>
    </Panel>
  );
}

function BudgetPlanner() {
  const [income, setIncome] = useState(6000);
  const [fixed, setFixed] = useState(2800);
  const [variable, setVariable] = useState(1200);
  const saved = income - fixed - variable;
  return (
    <Panel title="Budget planner">
      <div className="grid gap-4 lg:grid-cols-[0.8fr_1.2fr]">
        <div className="grid gap-3">
          <Label>Income</Label><Input type="number" value={income} onChange={(event) => setIncome(Number(event.target.value))} />
          <Label>Fixed costs</Label><Input type="number" value={fixed} onChange={(event) => setFixed(Number(event.target.value))} />
          <Label>Variable costs</Label><Input type="number" value={variable} onChange={(event) => setVariable(Number(event.target.value))} />
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <ResultCard label="Remaining" value={`$${saved.toFixed(2)}`} />
          <ResultCard label="Savings rate" value={`${((saved / income) * 100).toFixed(1)}%`} />
          <ResultCard label="Spend" value={`$${(fixed + variable).toFixed(2)}`} />
        </div>
      </div>
    </Panel>
  );
}

function CurrencyConverter() {
  const [amount, setAmount] = useState(100);
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("LKR");
  const rates: Record<string, number> = { USD: 1, EUR: 0.92, GBP: 0.79, LKR: 300, INR: 83.4, AUD: 1.5, CAD: 1.36 };
  const result = (amount / rates[from]) * rates[to];
  return (
    <Panel title="Offline currency converter">
      <div className="grid gap-3 sm:grid-cols-4">
        <Input type="number" value={amount} onChange={(event) => setAmount(Number(event.target.value))} />
        <Select value={from} onChange={(event) => setFrom(event.target.value)}>{Object.keys(rates).map((rate) => <option key={rate}>{rate}</option>)}</Select>
        <Select value={to} onChange={(event) => setTo(event.target.value)}>{Object.keys(rates).map((rate) => <option key={rate}>{rate}</option>)}</Select>
        <ResultCard label="Converted" value={result.toFixed(2)} />
      </div>
      <p className="mt-4 text-sm text-muted-foreground">Rates are editable in source and designed for offline estimates.</p>
    </Panel>
  );
}

function UnitConverter() {
  const [value, setValue] = useState(10);
  const [type, setType] = useState("length");
  const conversions: Record<string, [string, number, string, number]> = {
    length: ["Meters", 1, "Feet", 3.28084],
    weight: ["Kilograms", 1, "Pounds", 2.20462],
    data: ["Megabytes", 1, "Gigabytes", 0.001],
    temperature: ["Celsius", 1, "Fahrenheit", 1]
  };
  const [fromLabel, , toLabel, factor] = conversions[type];
  const result = type === "temperature" ? (value * 9) / 5 + 32 : value * factor;
  return (
    <Panel title="Unit converter">
      <div className="grid gap-3 sm:grid-cols-4">
        <Select value={type} onChange={(event) => setType(event.target.value)}>{Object.keys(conversions).map((key) => <option key={key}>{key}</option>)}</Select>
        <Input type="number" value={value} onChange={(event) => setValue(Number(event.target.value))} />
        <ResultCard label={fromLabel} value={value} />
        <ResultCard label={toLabel} value={result.toFixed(2)} />
      </div>
    </Panel>
  );
}

function TimezoneConverter() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const zones = ["Asia/Colombo", "UTC", "America/New_York", "Europe/London", "Asia/Tokyo", "Australia/Sydney"];
  return (
    <Panel title="Time zone converter">
      <Input type="datetime-local" value={date} onChange={(event) => setDate(event.target.value)} />
      <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {zones.map((zone) => (
          <ResultCard key={zone} label={zone} value={new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: zone }).format(new Date(date))} />
        ))}
      </div>
    </Panel>
  );
}

function DateTimeCalculator({ mode }: { mode: string }) {
  const [start, setStart] = useState("1995-01-01");
  const [end, setEnd] = useState(new Date().toISOString().slice(0, 10));
  const [breaks, setBreaks] = useState(60);
  const days = Math.max(0, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000));
  const value =
    mode === "age"
      ? `${Math.floor(days / 365.25)} years`
      : mode === "work-hours"
        ? `${Math.max(0, days * 8 - breaks / 60).toFixed(1)} hours`
        : mode === "attendance"
          ? `${((Number(start) / Math.max(1, Number(end))) * 100 || 0).toFixed(1)}%`
          : `${days} days`;
  return (
    <Panel title="Date and time calculator">
      <div className="grid gap-3 sm:grid-cols-4">
        <Input type={mode === "attendance" ? "number" : "date"} value={start} onChange={(event) => setStart(event.target.value)} />
        <Input type={mode === "attendance" ? "number" : "date"} value={end} onChange={(event) => setEnd(event.target.value)} />
        {mode === "work-hours" ? <Input type="number" value={breaks} onChange={(event) => setBreaks(Number(event.target.value))} /> : null}
        <ResultCard label="Result" value={value} />
      </div>
    </Panel>
  );
}

function ImageTool({ tool }: { tool: ToolDefinition }) {
  if (tool.mode === "qr") return <QrTool />;
  if (tool.mode === "barcode") return <BarcodeTool />;
  if (tool.mode === "color-picker") return <ColorTool mode="picker" />;
  if (tool.mode === "gradient") return <ColorTool mode="gradient" />;
  if (tool.mode === "screenshot-pdf") return <ScreenshotPdfTool />;
  return <CanvasImageTool tool={tool} />;
}

function CanvasImageTool({ tool }: { tool: ToolDefinition }) {
  const [file, setFile] = useState<File | null>(null);
  const [quality, setQuality] = useState(0.78);
  const [width, setWidth] = useState(1280);
  const [height, setHeight] = useState(720);
  const [text, setText] = useState("Office Toolbox");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { notify } = useApp();

  async function render(download = false) {
    if (!file || !canvasRef.current) {
      notify("Choose an image first");
      return;
    }
    const image = await loadImage(file);
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    if (!context) return;
    let targetWidth = image.width;
    let targetHeight = image.height;
    if (["resize", "thumbnail"].includes(tool.mode)) {
      targetWidth = width;
      targetHeight = height;
    }
    if (tool.mode === "crop") {
      targetWidth = Math.round(image.width * 0.72);
      targetHeight = Math.round(image.height * 0.72);
    }
    if (tool.mode === "thumbnail") {
      targetWidth = 1280;
      targetHeight = 720;
    }
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, targetWidth, targetHeight);
    context.filter = tool.mode === "filters" ? "contrast(1.1) saturate(1.25) sepia(0.18)" : "none";
    if (tool.mode === "crop") {
      context.drawImage(image, image.width * 0.14, image.height * 0.14, image.width * 0.72, image.height * 0.72, 0, 0, targetWidth, targetHeight);
    } else {
      context.drawImage(image, 0, 0, targetWidth, targetHeight);
    }
    context.filter = "none";
    if (["meme", "thumbnail", "watermark"].includes(tool.mode)) {
      context.fillStyle = tool.mode === "watermark" ? "rgba(255,255,255,0.65)" : "#ffffff";
      context.strokeStyle = "#0f172a";
      context.lineWidth = 8;
      context.font = `700 ${Math.max(32, targetWidth / 18)}px Arial`;
      context.textAlign = "center";
      const y = tool.mode === "watermark" ? targetHeight / 2 : targetHeight * 0.18;
      context.strokeText(text, targetWidth / 2, y);
      context.fillText(text, targetWidth / 2, y);
      if (tool.mode === "meme") {
        context.strokeText("BOTTOM TEXT", targetWidth / 2, targetHeight * 0.9);
        context.fillText("BOTTOM TEXT", targetWidth / 2, targetHeight * 0.9);
      }
    }
    if (download) {
      const mime = tool.mode === "jpg-to-png" ? "image/png" : tool.mode === "png-to-jpg" || tool.mode === "compress" ? "image/jpeg" : "image/png";
      canvas.toBlob((blob) => blob && downloadBlob(`${tool.slug}.${mime.includes("jpeg") ? "jpg" : "png"}`, blob), mime, quality);
    }
  }

  useEffect(() => {
    if (file) render(false).catch(() => undefined);
  }, [file]);

  return (
    <Panel
      title="Canvas image workspace"
      actions={
        <>
          <Button variant="outline" onClick={() => render(false)}><RefreshCw className="h-4 w-4" /> Preview</Button>
          <Button onClick={() => render(true)}><Download className="h-4 w-4" /> Download</Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="space-y-4">
          <FileInput accept="image/*" onFiles={(files) => setFile(files[0] ?? null)} />
          {["resize", "thumbnail"].includes(tool.mode) ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Input type="number" value={width} onChange={(event) => setWidth(Number(event.target.value))} />
              <Input type="number" value={height} onChange={(event) => setHeight(Number(event.target.value))} />
            </div>
          ) : null}
          {["compress", "png-to-jpg"].includes(tool.mode) ? (
            <div>
              <Label>Quality</Label>
              <Input type="range" min="0.2" max="1" step="0.02" value={quality} onChange={(event) => setQuality(Number(event.target.value))} />
            </div>
          ) : null}
          {["meme", "thumbnail", "watermark"].includes(tool.mode) ? (
            <Input value={text} onChange={(event) => setText(event.target.value)} placeholder="Caption" />
          ) : null}
        </div>
        <div className="overflow-auto rounded-2xl border bg-background/70 p-4">
          <canvas ref={canvasRef} className="max-h-[34rem] max-w-full rounded-xl bg-white shadow-panel" />
        </div>
      </div>
    </Panel>
  );
}

function QrTool() {
  const [text, setText] = useState("https://example.com");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvasRef.current) QRCode.toCanvas(canvasRef.current, text, { width: 280, margin: 2 }).catch(() => undefined);
  }, [text]);
  return (
    <Panel title="QR code generator" actions={<Button onClick={() => canvasRef.current?.toBlob((blob) => blob && downloadBlob("qr-code.png", blob))}><Download className="h-4 w-4" /> Download</Button>}>
      <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
        <Textarea value={text} onChange={(event) => setText(event.target.value)} />
        <canvas ref={canvasRef} className="rounded-2xl border bg-white p-4" />
      </div>
    </Panel>
  );
}

function BarcodeTool() {
  const [text, setText] = useState("OFFICE-12345");
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvasRef.current) JsBarcode(canvasRef.current, text, { format: "CODE128", displayValue: true });
  }, [text]);
  return (
    <Panel title="Barcode generator" actions={<Button onClick={() => canvasRef.current?.toBlob((blob) => blob && downloadBlob("barcode.png", blob))}><Download className="h-4 w-4" /> Download</Button>}>
      <Input value={text} onChange={(event) => setText(event.target.value)} />
      <canvas ref={canvasRef} className="mt-4 max-w-full rounded-2xl border bg-white p-4" />
    </Panel>
  );
}

function ColorTool({ mode }: { mode: "picker" | "gradient" }) {
  const [a, setA] = useState("#0ea5e9");
  const [b, setB] = useState("#10b981");
  const rgbValue = hexToRgb(a);
  const css = mode === "gradient" ? `linear-gradient(135deg, ${a}, ${b})` : a;
  return (
    <Panel title={mode === "gradient" ? "Gradient generator" : "Color picker"} actions={<Button onClick={() => navigator.clipboard.writeText(css)}><Copy className="h-4 w-4" /> Copy CSS</Button>}>
      <div className="grid gap-4 lg:grid-cols-[20rem_1fr]">
        <div className="space-y-3">
          <Input type="color" value={a} onChange={(event) => setA(event.target.value)} />
          {mode === "gradient" ? <Input type="color" value={b} onChange={(event) => setB(event.target.value)} /> : null}
          <pre className="rounded-xl border bg-background/70 p-4 text-sm">{css}{rgbValue ? `\nrgb(${rgbValue.r}, ${rgbValue.g}, ${rgbValue.b})` : ""}</pre>
        </div>
        <div className="min-h-72 rounded-2xl border" style={{ background: css }} />
      </div>
    </Panel>
  );
}

function hexToRgb(hex: string) {
  const normalized = hex.replace("#", "");
  const value = Number.parseInt(normalized, 16);
  if (Number.isNaN(value)) return null;
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

function ScreenshotPdfTool() {
  const [text, setText] = useState("Screenshot to PDF\n\nPaste a report, note, or task summary here.");
  const ref = useRef<HTMLDivElement>(null);
  async function exportPdf() {
    if (!ref.current) return;
    const canvas = await html2canvas(ref.current);
    const pdf = new jsPDF({ unit: "pt", format: "a4" });
    const width = pdf.internal.pageSize.getWidth();
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 24, 24, width - 48, ((width - 48) * canvas.height) / canvas.width);
    pdf.save("screenshot.pdf");
  }
  return (
    <Panel title="Screenshot to PDF" actions={<Button onClick={exportPdf}><Download className="h-4 w-4" /> Export PDF</Button>}>
      <div className="grid gap-4 lg:grid-cols-2">
        <Textarea value={text} onChange={(event) => setText(event.target.value)} className="min-h-80" />
        <div ref={ref} className="min-h-80 whitespace-pre-line rounded-2xl border bg-white p-8 text-slate-950">{text}</div>
      </div>
    </Panel>
  );
}

function ProductivityTool({ tool }: { tool: ToolDefinition }) {
  if (["pomodoro", "stopwatch", "countdown", "focus", "timer-collection"].includes(tool.mode)) return <TimerTool mode={tool.mode} />;
  if (["todo", "habit", "daily-planner", "weekly-planner", "sticky-notes", "clipboard", "random-task", "meeting-notes", "calendar"].includes(tool.mode)) {
    return <RecordManager title={tool.name} storageKey={`uot-${tool.slug}`} fields={productivityFields(tool.mode)} />;
  }
  return <KanbanBoard storageKey={`uot-${tool.slug}`} title={tool.name} />;
}

function productivityFields(mode: string): Field[] {
  if (mode === "habit") return [{ key: "title", label: "Habit" }, { key: "status", label: "Streak", type: "number" }, { key: "date", label: "Last done", type: "date" }];
  if (mode === "calendar") return [{ key: "title", label: "Event" }, { key: "date", label: "Date", type: "date" }, { key: "notes", label: "Details" }];
  if (mode === "clipboard") return [{ key: "title", label: "Label" }, { key: "notes", label: "Snippet" }];
  return [{ key: "title", label: "Task" }, { key: "status", label: "Status", type: "select", options: ["Open", "Doing", "Done"] }, { key: "date", label: "Date", type: "date" }, { key: "notes", label: "Notes" }];
}

function TimerTool({ mode }: { mode: string }) {
  const [seconds, setSeconds] = useState(mode === "pomodoro" ? 25 * 60 : 0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const target = mode === "countdown" || mode === "pomodoro";

  useEffect(() => {
    if (!running) return undefined;
    const id = window.setInterval(() => {
      setSeconds((current) => {
        if (target) {
          if (current <= 1) {
            setRunning(false);
            if (Notification.permission === "granted") new Notification("Timer complete");
            return 0;
          }
          return current - 1;
        }
        return current + 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, target]);

  const formatted = `${Math.floor(seconds / 60).toString().padStart(2, "0")}:${(seconds % 60).toString().padStart(2, "0")}`;

  return (
    <Panel
      title="Timer"
      actions={
        <>
          <Button onClick={() => setRunning((value) => !value)}>{running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />} {running ? "Pause" : "Start"}</Button>
          <Button variant="outline" onClick={() => { setSeconds(mode === "pomodoro" ? 25 * 60 : 0); setRunning(false); }}><RefreshCw className="h-4 w-4" /> Reset</Button>
          <Button variant="outline" onClick={() => setLaps((items) => [seconds, ...items])}><Plus className="h-4 w-4" /> Lap</Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="flex min-h-72 items-center justify-center rounded-2xl border bg-slate-950 text-white">
          <div className="text-center">
            <div className="text-7xl font-semibold">{formatted}</div>
            {target ? <Input type="number" className="mx-auto mt-6 max-w-48 text-slate-950" value={Math.ceil(seconds / 60)} onChange={(event) => setSeconds(Number(event.target.value) * 60)} /> : null}
          </div>
        </div>
        <div className="rounded-2xl border bg-background/70 p-4">
          <h3 className="font-semibold">Laps</h3>
          <div className="mt-3 space-y-2 text-sm text-muted-foreground">{laps.map((lap, index) => <div key={`${lap}-${index}`}>{Math.floor(lap / 60)}m {lap % 60}s</div>)}</div>
        </div>
      </div>
    </Panel>
  );
}

function KanbanBoard({ title, storageKey }: { title: string; storageKey: string }) {
  const [cards, setCards] = useLocalStorage<StoredRecord[]>(storageKey, [
    { id: uid("task"), title: "Plan launch", status: "To do" },
    { id: uid("task"), title: "Review invoices", status: "Doing" },
    { id: uid("task"), title: "Ship report", status: "Done" }
  ]);
  const columns = ["To do", "Doing", "Done"];
  return (
    <Panel title={title} actions={<Button onClick={() => setCards((items) => [...items, { id: uid("task"), title: "New task", status: "To do" }])}><Plus className="h-4 w-4" /> Add</Button>}>
      <div className="grid gap-4 md:grid-cols-3">
        {columns.map((column) => (
          <div key={column} className="rounded-2xl border bg-background/70 p-3">
            <h3 className="font-semibold">{column}</h3>
            <div className="mt-3 space-y-2">
              {cards.filter((card) => card.status === column).map((card) => (
                <div key={card.id} className="rounded-xl border bg-card p-3">
                  <Input value={card.title} onChange={(event) => setCards((items) => items.map((item) => item.id === card.id ? { ...item, title: event.target.value } : item))} />
                  <Select className="mt-2" value={card.status} onChange={(event) => setCards((items) => items.map((item) => item.id === card.id ? { ...item, status: event.target.value } : item))}>
                    {columns.map((item) => <option key={item}>{item}</option>)}
                  </Select>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </Panel>
  );
}

function FileTool({ tool }: { tool: ToolDefinition }) {
  if (tool.mode === "converter-ui") return <FileConverterTool />;

  const [files, setFiles] = useState<File[]>([]);
  const [rows, setRows] = useState<StoredRecord[]>([]);
  const [gallery, setGallery] = useState<string[]>([]);
  const { notify } = useApp();

  useEffect(() => {
    return () => gallery.forEach((url) => URL.revokeObjectURL(url));
  }, [gallery]);

  async function analyze(selected: File[]) {
    setFiles(selected);
    if (tool.mode === "zip-viewer" && selected[0]) {
      const zip = await JSZip.loadAsync(selected[0]);
      setRows(Object.values(zip.files).map((file) => ({ id: file.name, title: file.name, status: file.dir ? "Folder" : "File", amount: 0 })));
      return;
    }
    if (tool.mode === "duplicate-finder") {
      const hashed = await Promise.all(selected.map(async (file) => ({ id: await hashFile(file), title: file.name, amount: file.size, status: await hashFile(file) })));
      setRows(hashed);
      return;
    }
    if (tool.mode === "gallery") {
      setGallery(selected.filter((file) => file.type.startsWith("image/")).map((file) => URL.createObjectURL(file)));
    }
    setRows(selected.map((file, index) => ({ id: uid("file"), title: file.name, amount: file.size, status: file.type || "unknown", notes: tool.mode === "renamer" ? `${index + 1}-${slugify(file.name)}` : "" })));
  }

  return (
    <Panel
      title={tool.name}
      actions={
        <>
          <Button variant="outline" onClick={() => downloadText(`${tool.slug}.csv`, toCsv(rows as Record<string, unknown>[]), "text/csv")}><Download className="h-4 w-4" /> Export CSV</Button>
          <Button variant="outline" onClick={() => { setFiles([]); setRows([]); setGallery([]); notify("Cleared"); }}><Eraser className="h-4 w-4" /> Clear</Button>
        </>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[0.72fr_1.28fr]">
        <FileInput multiple onFiles={analyze} accept={tool.mode === "zip-viewer" ? ".zip" : tool.mode === "gallery" ? "image/*" : undefined} />
        <div className="rounded-2xl border bg-background/70 p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <ResultCard label="Files" value={files.length} />
            <ResultCard label="Total size" value={formatBytes(files.reduce((sum, file) => sum + file.size, 0))} />
            <ResultCard label="Rows" value={rows.length} />
          </div>
          {gallery.length ? <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">{gallery.map((url) => <img key={url} src={url} alt="" className="aspect-square rounded-xl object-cover" />)}</div> : null}
          <div className="mt-4 max-h-96 overflow-auto scrollbar-thin">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b"><th className="py-2">Name</th><th>Status</th><th>Size</th><th>Plan</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.id} className="border-b"><td className="py-2">{row.title}</td><td>{row.status}</td><td>{row.amount ? formatBytes(row.amount) : ""}</td><td>{row.notes}</td></tr>)}</tbody>
            </table>
          </div>
        </div>
      </div>
    </Panel>
  );
}

function FileConverterTool() {
  const [files, setFiles] = useState<File[]>([]);
  const [format, setFormat] = useState("json");
  const [status, setStatus] = useState("Select files, choose an output, and convert.");
  const { notify } = useApp();

  async function convert() {
    if (!files.length) {
      notify("Choose files first");
      return;
    }

    setStatus("Converting...");
    const zip = new JSZip();
    for (const file of files) {
      const baseName = file.name.replace(/\.[^.]+$/, "");
      if (file.type.startsWith("image/") && ["png", "jpg", "webp"].includes(format)) {
        const image = await loadImage(file);
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not create canvas context.");
        canvas.width = image.width;
        canvas.height = image.height;
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0);
        const mime = format === "jpg" ? "image/jpeg" : `image/${format}`;
        zip.file(`${baseName}.${format}`, await canvasToBlob(canvas, mime, 0.9));
        continue;
      }

      const text = await file.text();
      if (format === "json") {
        zip.file(`${baseName}.json`, JSON.stringify(textToStructuredData(text, file.name), null, 2));
      } else if (format === "csv") {
        zip.file(`${baseName}.csv`, structuredTextToCsv(text));
      } else {
        zip.file(`${baseName}.txt`, text);
      }
    }

    downloadBlob("converted-files.zip", await zip.generateAsync({ type: "blob" }));
    setStatus(`Converted ${files.length} file${files.length === 1 ? "" : "s"}.`);
  }

  return (
    <Panel
      title="File converter"
      actions={
        <Button onClick={convert}>
          <RefreshCw className="h-4 w-4" /> Convert
        </Button>
      }
    >
      <div className="grid gap-4 lg:grid-cols-[0.75fr_1.25fr]">
        <div className="space-y-4">
          <FileInput multiple onFiles={setFiles} />
          <div>
            <Label>Output format</Label>
            <Select value={format} onChange={(event) => setFormat(event.target.value)}>
              <option value="json">JSON for text/CSV</option>
              <option value="csv">CSV for JSON/text</option>
              <option value="txt">Plain text</option>
              <option value="png">PNG for images</option>
              <option value="jpg">JPG for images</option>
              <option value="webp">WebP for images</option>
            </Select>
          </div>
          <p className="text-sm text-muted-foreground">{status}</p>
        </div>
        <div className="rounded-2xl border bg-background/70 p-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <ResultCard label="Files" value={files.length} />
            <ResultCard label="Total size" value={formatBytes(files.reduce((sum, file) => sum + file.size, 0))} />
            <ResultCard label="Format" value={format.toUpperCase()} />
          </div>
          <div className="mt-4 space-y-2 text-sm text-muted-foreground">
            {files.map((file) => (
              <div key={`${file.name}-${file.size}`} className="rounded-xl border bg-card p-3">
                {file.name} - {file.type || "unknown"} - {formatBytes(file.size)}
              </div>
            ))}
          </div>
        </div>
      </div>
    </Panel>
  );
}

function textToStructuredData(text: string, fileName: string) {
  try {
    return JSON.parse(text);
  } catch {
    if (fileName.toLowerCase().endsWith(".csv")) {
      const [headerLine = "", ...lines] = text.trim().split(/\r?\n/);
      const headers = headerLine.split(",").map((header) => header.trim());
      return lines.map((line) => {
        const cells = line.split(",");
        return Object.fromEntries(headers.map((header, index) => [header || `column_${index + 1}`, cells[index] ?? ""]));
      });
    }
    return text
      .split(/\r?\n/)
      .filter(Boolean)
      .map((line, index) => ({ line: index + 1, text: line }));
  }
}

function structuredTextToCsv(text: string) {
  try {
    const parsed = JSON.parse(text) as unknown;
    const rows = Array.isArray(parsed) ? parsed : [parsed];
    return toCsv(rows.filter((row): row is Record<string, unknown> => typeof row === "object" && row !== null));
  } catch {
    return toCsv(
      text
        .split(/\r?\n/)
        .filter(Boolean)
        .map((line, index) => ({ line: index + 1, text: line }))
    );
  }
}

function DeveloperTool({ tool }: { tool: ToolDefinition }) {
  const [input, setInput] = useState(tool.mode.includes("json") ? "{\"name\":\"Office Tool Hub\",\"offline\":true}" : "Office Tool Hub");
  const [output, setOutput] = useState("");
  const [pattern, setPattern] = useState("\\w+");

  useEffect(() => {
    runDeveloperAction(tool.mode, input, pattern).then(setOutput).catch((error) => setOutput(error instanceof Error ? error.message : "Failed"));
  }, [input, pattern, tool.mode]);

  if (tool.mode === "html-preview") {
    return (
      <Panel title="HTML previewer">
        <div className="grid gap-4 lg:grid-cols-2">
          <Textarea value={input} onChange={(event) => setInput(event.target.value)} className="min-h-96 font-mono" />
          <iframe title="HTML preview" sandbox="" srcDoc={input} className="min-h-96 w-full rounded-2xl border bg-white" />
        </div>
      </Panel>
    );
  }

  return (
    <Panel
      title={tool.name}
      actions={
        <>
          <Button variant="outline" onClick={() => navigator.clipboard.writeText(output)}><Copy className="h-4 w-4" /> Copy</Button>
          <Button onClick={() => downloadText(`${tool.slug}.txt`, output)}><Download className="h-4 w-4" /> Download</Button>
        </>
      }
    >
      {tool.mode === "regex" ? <Input className="mb-3" value={pattern} onChange={(event) => setPattern(event.target.value)} placeholder="Regex pattern" /> : null}
      <div className="grid gap-4 lg:grid-cols-2">
        <Textarea value={input} onChange={(event) => setInput(event.target.value)} className="min-h-80 font-mono" />
        <pre className="min-h-80 overflow-auto whitespace-pre-wrap rounded-2xl border bg-background/70 p-4 text-sm">{output}</pre>
      </div>
    </Panel>
  );
}

async function runDeveloperAction(mode: string, input: string, pattern: string) {
  if (mode === "json-formatter") return JSON.stringify(JSON.parse(input), null, 2);
  if (mode === "json-validator") {
    JSON.parse(input);
    return "Valid JSON";
  }
  if (mode === "base64-encoder") return btoa(unescape(encodeURIComponent(input)));
  if (mode === "base64-decoder") return decodeURIComponent(escape(atob(input)));
  if (mode === "url-encoder") return encodeURIComponent(input);
  if (mode === "url-decoder") return decodeURIComponent(input);
  if (mode === "regex") return Array.from(input.matchAll(new RegExp(pattern, "g"))).map((match) => `${match.index}: ${match[0]}`).join("\n") || "No matches";
  if (mode === "sql-formatter") return input.replace(/\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|JOIN|LEFT JOIN|RIGHT JOIN|INNER JOIN|VALUES|SET)\b/gi, "\n$1").trim();
  if (mode === "css-minifier" || mode === "js-minifier") return input.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\s+/g, " ").replace(/\s*([{}:;,=+\-*/<>])\s*/g, "$1").trim();
  if (mode === "uuid") return Array.from({ length: 8 }, () => crypto.randomUUID()).join("\n");
  if (mode === "password-generator") return generatePassword(24);
  if (mode === "password-strength") return passwordScore(input);
  if (mode === "hash") return hashText(input, "SHA-256");
  if (mode === "color-converter") {
    const rgbValue = hexToRgb(input.startsWith("#") ? input : `#${input}`);
    if (!rgbValue) return "Invalid color";
    return `RGB: rgb(${rgbValue.r}, ${rgbValue.g}, ${rgbValue.b})\nHEX: #${input.replace("#", "")}`;
  }
  return input;
}

function generatePassword(length: number) {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%^&*";
  const bytes = new Uint32Array(length);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => chars[byte % chars.length]).join("");
}

function passwordScore(value: string) {
  let score = 0;
  if (value.length >= 12) score += 25;
  if (/[a-z]/.test(value)) score += 15;
  if (/[A-Z]/.test(value)) score += 15;
  if (/\d/.test(value)) score += 15;
  if (/[^a-zA-Z0-9]/.test(value)) score += 20;
  if (value.length >= 20) score += 10;
  return `Score: ${score}/100\n${score >= 80 ? "Strong" : score >= 55 ? "Medium" : "Needs work"}`;
}

function BusinessTool({ tool }: { tool: ToolDefinition }) {
  if (tool.mode === "payroll" || tool.mode === "stock") return <MoneyMathCalculator mode={tool.mode} />;
  if (tool.mode === "analytics") return <LocalAnalytics />;
  if (tool.mode === "projects") return <KanbanBoard title={tool.name} storageKey={`uot-${tool.slug}`} />;
  return <RecordManager title={tool.name} storageKey={`uot-${tool.slug}`} fields={businessFields(tool.mode)} showTotals={["sales", "inventory", "invoice-tracker"].includes(tool.mode)} />;
}

function businessFields(mode: string): Field[] {
  if (mode === "inventory") return [{ key: "title", label: "Product" }, { key: "amount", label: "Stock", type: "number" }, { key: "status", label: "Status", type: "select", options: ["Healthy", "Low", "Reorder"] }];
  if (mode === "attendance-manager") return [{ key: "title", label: "Employee" }, { key: "date", label: "Date", type: "date" }, { key: "status", label: "Status", type: "select", options: ["Present", "Absent", "Leave"] }];
  return [{ key: "title", label: "Name" }, { key: "amount", label: "Value", type: "number" }, { key: "status", label: "Status", type: "select", options: ["New", "Open", "Won", "Paid", "Closed"] }, { key: "notes", label: "Notes" }];
}

function LocalAnalytics() {
  const [keys, setKeys] = useState<string[]>([]);
  const [storageSize, setStorageSize] = useState(0);
  useEffect(() => {
    const localKeys = Object.keys(localStorage).filter((key) => key.startsWith("uot-"));
    setKeys(localKeys);
    setStorageSize(new Blob(localKeys.map((key) => localStorage.getItem(key) ?? "")).size);
  }, []);
  return (
    <Panel title="Analytics dashboard">
      <div className="grid gap-3 sm:grid-cols-3">
        <ResultCard label="Local datasets" value={keys.length} />
        <ResultCard label="Tool events" value={keys.includes("uot-recent") ? "Active" : "Idle"} />
        <ResultCard label="Storage used" value={formatBytes(storageSize)} />
      </div>
    </Panel>
  );
}

function UtilityTool({ tool }: { tool: ToolDefinition }) {
  if (tool.mode === "typing") return <TypingTest />;
  if (tool.mode === "speed-ui") return <SpeedTestTool />;
  if (["voice-recorder", "screen-recorder", "webcam", "microphone"].includes(tool.mode)) return <MediaTool mode={tool.mode} />;
  if (["battery", "network"].includes(tool.mode)) return <DeviceInfo mode={tool.mode} />;
  if (["random", "dice", "coin"].includes(tool.mode)) return <RandomTool mode={tool.mode} />;
  if (tool.mode === "timer-collection") return <TimerTool mode="timer-collection" />;
  return <ClipboardUtility />;
}

function SpeedTestTool() {
  const [status, setStatus] = useState("Ready");
  const [result, setResult] = useState<Record<string, string | number | boolean>>({});

  async function run() {
    setStatus("Running local throughput benchmark...");
    const size = 12 * 1024 * 1024;
    const bytes = new Uint8Array(size);
    for (let offset = 0; offset < bytes.length; offset += 65536) {
      crypto.getRandomValues(bytes.subarray(offset, Math.min(offset + 65536, bytes.length)));
    }
    const start = performance.now();
    await new Blob([bytes]).arrayBuffer();
    const durationSeconds = Math.max(0.001, (performance.now() - start) / 1000);
    const mbps = (size / 1024 / 1024 / durationSeconds).toFixed(2);
    const connection = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean } }).connection;
    setResult({
      localReadMBs: mbps,
      online: navigator.onLine,
      effectiveType: connection?.effectiveType ?? "unknown",
      downlinkMbps: connection?.downlink ?? "n/a",
      rttMs: connection?.rtt ?? "n/a",
      saveData: connection?.saveData ?? false
    });
    setStatus("Benchmark complete.");
  }

  return (
    <Panel
      title="Internet speed and network benchmark"
      actions={
        <Button onClick={run}>
          <Play className="h-4 w-4" /> Run test
        </Button>
      }
    >
      <p className="mb-4 text-sm text-muted-foreground">{status}</p>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {Object.entries(result).map(([key, value]) => (
          <ResultCard key={key} label={key} value={String(value)} />
        ))}
      </div>
    </Panel>
  );
}

function TypingTest() {
  const sample = "Fast office work depends on clear notes, clean data, and reliable local tools.";
  const [typed, setTyped] = useState("");
  const [started, setStarted] = useState<number | null>(null);
  const minutes = started ? Math.max(1 / 60, (Date.now() - started) / 60000) : 1 / 60;
  const words = typed.trim().split(/\s+/).filter(Boolean).length;
  const accuracy = typed ? (typed.split("").filter((char, index) => char === sample[index]).length / typed.length) * 100 : 100;
  return (
    <Panel title="Typing speed test">
      <p className="rounded-xl border bg-background/70 p-4">{sample}</p>
      <Textarea value={typed} onFocus={() => setStarted((value) => value ?? Date.now())} onChange={(event) => setTyped(event.target.value)} className="mt-4" />
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <ResultCard label="WPM" value={Math.round(words / minutes)} />
        <ResultCard label="Accuracy" value={`${accuracy.toFixed(0)}%`} />
        <ResultCard label="Characters" value={typed.length} />
      </div>
    </Panel>
  );
}

function MediaTool({ mode }: { mode: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const [status, setStatus] = useState("Idle");
  const [level, setLevel] = useState(0);

  async function start() {
    try {
      if (mode === "webcam") {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        if (videoRef.current) videoRef.current.srcObject = stream;
        setStatus("Camera active");
        return;
      }
      if (mode === "microphone") {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const context = new AudioContext();
        const analyser = context.createAnalyser();
        context.createMediaStreamSource(stream).connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);
        const tick = () => {
          analyser.getByteFrequencyData(data);
          setLevel(data.reduce((sum, value) => sum + value, 0) / data.length);
          requestAnimationFrame(tick);
        };
        tick();
        setStatus("Microphone active");
        return;
      }
      const stream = mode === "screen-recorder" ? await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }) : await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks: Blob[] = [];
      const recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (event) => chunks.push(event.data);
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: recorder.mimeType });
        if (audioRef.current) audioRef.current.src = URL.createObjectURL(blob);
        downloadBlob(`${mode}.webm`, blob);
      };
      recorder.start();
      recorderRef.current = recorder;
      setStatus("Recording");
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Permission failed");
    }
  }

  return (
    <Panel title="Browser media tool" actions={<><Button onClick={start}><Play className="h-4 w-4" /> Start</Button><Button variant="outline" onClick={() => recorderRef.current?.stop()}><Square className="h-4 w-4" /> Stop</Button></>}>
      <p className="mb-4 text-sm text-muted-foreground">{status}</p>
      {mode === "webcam" ? <video ref={videoRef} autoPlay muted playsInline className="max-h-96 w-full rounded-2xl border bg-slate-950" /> : null}
      {mode === "microphone" ? <div className="h-6 rounded-full bg-muted"><div className="h-6 rounded-full bg-primary" style={{ width: `${Math.min(100, level)}%` }} /></div> : null}
      <audio ref={audioRef} controls className="mt-4 w-full" />
    </Panel>
  );
}

function DeviceInfo({ mode }: { mode: string }) {
  const [info, setInfo] = useState<Record<string, string | number | boolean>>({});
  useEffect(() => {
    if (mode === "battery") {
      (navigator as Navigator & { getBattery?: () => Promise<{ level: number; charging: boolean; chargingTime: number }> }).getBattery?.().then((battery) => setInfo({ level: `${Math.round(battery.level * 100)}%`, charging: battery.charging, chargingTime: battery.chargingTime }));
    } else {
      const connection = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number; rtt?: number; saveData?: boolean } }).connection;
      setInfo({ online: navigator.onLine, effectiveType: connection?.effectiveType ?? "unknown", downlink: connection?.downlink ?? "n/a", rtt: connection?.rtt ?? "n/a", saveData: connection?.saveData ?? false });
    }
  }, [mode]);
  return (
    <Panel title={mode === "battery" ? "Battery status" : "Network info"}>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">{Object.entries(info).map(([key, value]) => <ResultCard key={key} label={key} value={String(value)} />)}</div>
    </Panel>
  );
}

function RandomTool({ mode }: { mode: string }) {
  const [history, setHistory] = useState<string[]>([]);
  function generate() {
    const value = mode === "dice" ? String(1 + Math.floor(Math.random() * 6)) : mode === "coin" ? (Math.random() > 0.5 ? "Heads" : "Tails") : crypto.randomUUID();
    setHistory((items) => [value, ...items].slice(0, 12));
  }
  return (
    <Panel title="Random generator" actions={<Button onClick={generate}><RefreshCw className="h-4 w-4" /> Generate</Button>}>
      <div className="grid gap-3 sm:grid-cols-3">{history.map((item, index) => <ResultCard key={`${item}-${index}`} label={`#${index + 1}`} value={item} />)}</div>
    </Panel>
  );
}

function ClipboardUtility() {
  const [text, setText] = useState("");
  return (
    <Panel title="Clipboard tools" actions={<><Button onClick={() => navigator.clipboard.writeText(text)}><Clipboard className="h-4 w-4" /> Write</Button><Button variant="outline" onClick={() => navigator.clipboard.readText().then(setText)}><Copy className="h-4 w-4" /> Read</Button></>}>
      <Textarea value={text} onChange={(event) => setText(event.target.value)} />
    </Panel>
  );
}

function ExtraTool({ tool }: { tool: ToolDefinition }) {
  if (tool.mode === "storage-viewer") return <StorageViewer />;
  if (tool.mode === "shortcuts") return <ShortcutViewer />;
  if (tool.mode === "quotes") return <QuoteGenerator />;
  return <RecordManager title={tool.name} storageKey={`uot-${tool.slug}`} fields={[{ key: "title", label: "Title" }, { key: "status", label: "Status" }, { key: "date", label: "Date", type: "date" }, { key: "notes", label: "Notes" }]} />;
}

function StorageViewer() {
  const [keys, setKeys] = useState<string[]>([]);
  useEffect(() => setKeys(Object.keys(localStorage)), []);
  return (
    <Panel title="Browser storage viewer" actions={<Button onClick={() => downloadText("local-storage.json", JSON.stringify({ ...localStorage }, null, 2), "application/json")}><Download className="h-4 w-4" /> Export</Button>}>
      <div className="space-y-2">{keys.map((key) => <div key={key} className="rounded-xl border bg-background/70 p-3 font-mono text-sm">{key}</div>)}</div>
    </Panel>
  );
}

function ShortcutViewer() {
  const shortcuts = [
    ["Ctrl / Cmd + K", "Focus global search"],
    ["Ctrl / Cmd + J", "Toggle theme"],
    ["Tab", "Move through controls"],
    ["Enter", "Activate focused buttons"]
  ];
  return (
    <Panel title="Keyboard shortcuts">
      <div className="grid gap-3 sm:grid-cols-2">{shortcuts.map(([key, action]) => <div key={key} className="rounded-xl border bg-background/70 p-4"><kbd className="font-mono font-semibold">{key}</kbd><p className="mt-2 text-sm text-muted-foreground">{action}</p></div>)}</div>
    </Panel>
  );
}

function QuoteGenerator() {
  const quotes = ["Clarity compounds.", "Small systems make big days easier.", "Local tools, faster work.", "Good notes are operational leverage."];
  const [index, setIndex] = useState(0);
  return (
    <Panel title="Daily quotes" actions={<Button onClick={() => setIndex((value) => (value + 1) % quotes.length)}><RefreshCw className="h-4 w-4" /> New quote</Button>}>
      <div className="rounded-2xl premium-gradient p-10 text-center text-3xl font-semibold text-white">{quotes[index]}</div>
    </Panel>
  );
}

function RecordManager({
  title,
  storageKey,
  fields,
  showTotals
}: {
  title: string;
  storageKey: string;
  fields: Field[];
  showTotals?: boolean;
}) {
  const [records, setRecords] = useIndexedValue<StoredRecord[]>(storageKey, [
    { id: uid("row"), title: "Sample item", amount: 120, status: "Open", date: new Date().toISOString().slice(0, 10), notes: "Saved locally" }
  ]);
  const total = records.reduce((sum, record) => sum + Number(record.amount ?? 0), 0);
  const { notify } = useApp();

  function update(id: string, key: string, value: string) {
    setRecords((items) =>
      items.map((item) => (item.id === id ? { ...item, [key]: key === "amount" ? Number(value) : value } : item))
    );
  }

  return (
    <Panel
      title={title}
      actions={
        <>
          <Button variant="outline" onClick={() => setRecords((items) => [...items, { id: uid("row"), title: "New item", amount: 0, status: "Open", date: new Date().toISOString().slice(0, 10), notes: "" }])}><Plus className="h-4 w-4" /> Add</Button>
          <Button onClick={() => { downloadText(`${slugify(title)}.csv`, toCsv(records as Record<string, unknown>[]), "text/csv"); notify("CSV exported"); }}><Download className="h-4 w-4" /> Export</Button>
        </>
      }
    >
      {showTotals ? <div className="mb-4 grid gap-3 sm:grid-cols-3"><ResultCard label="Rows" value={records.length} /><ResultCard label="Total" value={total.toFixed(2)} /><ResultCard label="Updated" value={readableDate()} /></div> : null}
      <div className="overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead>
            <tr className="border-b">{fields.map((field) => <th key={String(field.key)} className="p-2">{field.label}</th>)}<th className="p-2">Actions</th></tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr key={record.id} className="border-b">
                {fields.map((field) => (
                  <td key={String(field.key)} className="p-2">
                    {field.type === "select" ? (
                      <Select value={String(record[field.key as keyof StoredRecord] ?? "")} onChange={(event) => update(record.id, String(field.key), event.target.value)}>
                        {(field.options ?? ["Open", "Done"]).map((option) => <option key={option}>{option}</option>)}
                      </Select>
                    ) : (
                      <Input type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"} value={String(record[field.key as keyof StoredRecord] ?? "")} onChange={(event) => update(record.id, String(field.key), event.target.value)} />
                    )}
                  </td>
                ))}
                <td className="p-2">
                  <Button variant="ghost" size="icon" onClick={() => setRecords((items) => items.filter((item) => item.id !== record.id))}><Trash2 className="h-4 w-4" /></Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}
