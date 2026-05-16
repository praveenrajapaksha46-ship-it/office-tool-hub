import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Office Tool Hub."
};

const faqs = [
  ["Does it use paid APIs?", "No. Tools use browser APIs and free open-source libraries."],
  ["Do files leave my browser?", "Most file tools process local files directly in the browser. No API keys are required."],
  ["Does it work offline?", "The PWA shell, saved records, and most tools work offline after the app has been loaded."],
  ["Where is data saved?", "Favorites and preferences use LocalStorage. Tool records use IndexedDB with a LocalStorage fallback."],
  ["Can I deploy it to Vercel?", "Yes. It is a standard Next.js App Router project with no required environment secrets."]
];

export default function FaqPage() {
  return (
    <div className="space-y-6">
      <section className="glass-panel rounded-2xl p-6">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-primary">FAQ</p>
        <h1 className="mt-2 text-4xl font-semibold">Frequently asked questions</h1>
      </section>
      <div className="grid gap-4">
        {faqs.map(([question, answer]) => (
          <details key={question} className="glass-panel rounded-2xl p-5">
            <summary className="cursor-pointer text-lg font-semibold">{question}</summary>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{answer}</p>
          </details>
        ))}
      </div>
    </div>
  );
}
