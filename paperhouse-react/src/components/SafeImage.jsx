import { useState } from "react";

export default function SafeImage({
  src,
  alt,
  className,
  loading = "lazy",
  height,
}) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (failed) {
    return (
      <div
        className={["img-fallback", className].filter(Boolean).join(" ")}
        role="img"
        aria-label={alt}
        style={height ? { height } : undefined}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      className={["img", loaded ? "is-loaded" : "", className].filter(Boolean).join(" ")}
      style={height ? { height } : undefined}
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
    />
  );
}
