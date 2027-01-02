import type { ImgHTMLAttributes } from "react";

function webpDeliveryUrl(src: string): string {
  const uploadMarker = "/image/upload/";
  const markerIndex = src.indexOf(uploadMarker);
  if (markerIndex < 0) return src;

  const transformStart = markerIndex + uploadMarker.length;
  const remaining = src.slice(transformStart);
  if (/^(?:f_webp|f_auto|q_auto|c_)[^/]*(?:,|\/)/.test(remaining)) return src;

  return `${src.slice(0, transformStart)}f_webp,q_auto/${remaining}`;
}

export function OptimizedImage({
  src,
  loading,
  decoding,
  ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    <img
      {...props}
      src={typeof src === "string" ? webpDeliveryUrl(src) : src}
      loading={loading ?? "lazy"}
      decoding={decoding ?? "async"}
    />
  );
}
