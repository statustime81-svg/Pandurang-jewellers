type Props = {
  title: string;
  eyebrow?: string;
  description?: string;
};

export default function AdminPageHeader({ title, eyebrow, description }: Props) {
  return (
    <header className="mb-7">
      {eyebrow && (
        <p className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-champagne">
          {eyebrow}
        </p>
      )}
      <h1 className="mt-2 font-display text-3xl sm:text-4xl">{title}</h1>
      {description && (
        <p className="mt-2 max-w-2xl font-sans text-sm leading-6 text-charcoal/60">
          {description}
        </p>
      )}
    </header>
  );
}
