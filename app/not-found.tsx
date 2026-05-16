import Link from "next/link";

export default function NotFound() {
  return (
    <div className="glass-panel mx-auto max-w-xl rounded-2xl p-8 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-3 text-muted-foreground">That route is not part of this toolbox.</p>
      <Link
        href="/tools"
        className="mt-6 inline-flex rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
      >
        Back to tools
      </Link>
    </div>
  );
}
