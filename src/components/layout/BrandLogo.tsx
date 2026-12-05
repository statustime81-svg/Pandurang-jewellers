type Props = {
  size?: "compact" | "header" | "loader" | "loading";
  animated?: boolean;
};

const sizes = {
  compact: "pj-brand-lockup--compact",
  header: "pj-brand-lockup--header",
  loader: "pj-brand-lockup--loader",
  loading: "pj-brand-lockup--loading",
};

export default function BrandLogo({ size = "header", animated = false }: Props) {
  return (
    <span
      className={`pj-brand-lockup ${sizes[size]} ${animated ? "pj-brand-lockup--animated" : ""}`}
    >
      <img
        alt="Pandurang Jewellers · Shine Forever"
        className="pj-brand-art"
        decoding="async"
        draggable={false}
        fetchPriority="high"
        height="1024"
        src="/assets/pandurang-logo-transparent.webp"
        width="1536"
      />
      <span aria-hidden="true" className="pj-brand-sheen" />
    </span>
  );
}
