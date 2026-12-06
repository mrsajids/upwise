interface SectionPlaceholderPageProps {
  title: string;
  description: string;
}

export function SectionPlaceholderPage({
  title,
  description,
}: SectionPlaceholderPageProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-line">
      <h2 className="text-lg font-bold tracking-tight text-ink">{title}</h2>
      <p className="mt-1 text-sm text-muted">{description}</p>
    </section>
  );
}
