import Image from "next/image";

type PhotoProps = {
  src: string;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  fill?: boolean;
  width?: number;
  height?: number;
};

function canOptimize(src: string) {
  return src.startsWith("/") || src.includes(".supabase.co");
}

export function Photo({ src, alt, className, priority, sizes, fill, width, height }: PhotoProps) {
  if (!canOptimize(src)) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={src}
        alt={alt}
        className={className}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
        fetchPriority={priority ? "high" : "low"}
      />
    );
  }

  if (fill) {
    return <Image src={src} alt={alt} fill className={className} priority={priority} sizes={sizes || "100vw"} />;
  }

  return (
    <Image
      src={src}
      alt={alt}
      width={width || 800}
      height={height || 600}
      className={className}
      priority={priority}
      sizes={sizes}
    />
  );
}
