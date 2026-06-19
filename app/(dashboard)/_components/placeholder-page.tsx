type PlaceholderPageProps = {
  title: string;
  description: string;
};

export default function PlaceholderPage({
  title,
  description,
}: PlaceholderPageProps) {
  return (
    <div>
      <h1 className="text-[32px] font-semibold leading-tight text-on-surface">
        {title}
      </h1>
      <p className="mt-2 text-on-surface-variant">{description}</p>
      <span
        className="mt-4 inline-flex items-center rounded-full px-4 py-1.5 text-sm font-medium"
        style={{
          backgroundColor: "var(--color-secondary-container)",
          color: "var(--color-on-secondary-container)",
        }}
      >
        Dalam pengembangan
      </span>
    </div>
  );
}
