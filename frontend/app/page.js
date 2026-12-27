import PublicStatusBoard from "@/components/PublicStatusBoard";

export const metadata = {
  title: "Public status",
};

export default function PublicStatusPage() {
  return (
    <div>
      <section className="mb-6 max-w-4xl sm:mb-8">
        <span className="inline-flex items-center gap-2 rounded-full border border-mint bg-white px-4 py-1.5 text-sm font-bold uppercase tracking-wider text-deep shadow-sm">
          <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
          Public status · No sign-in
        </span>
        <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl lg:text-5xl">
          Are Nepal&apos;s major websites up right now?
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-deep sm:text-xl">
          A simple public board showing availability, HTTP status and response
          time for major Nepali websites.
        </p>
      </section>

      <PublicStatusBoard />
    </div>
  );
}
