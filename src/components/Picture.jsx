/** Renders an image from src/content; its size is always reserved, so nothing shifts while loading. */
export default function Picture({ image, alt, sizes, priority = false, className }) {
  return (
    <img
      className={className}
      src={image.src}
      srcSet={image.srcset}
      sizes={sizes}
      width={image.w}
      height={image.h}
      alt={alt}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
    />
  );
}
