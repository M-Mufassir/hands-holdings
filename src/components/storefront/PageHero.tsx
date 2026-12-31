import React from "react";

const TONES = {
  cobalt: "bg-cobalt text-white",
  jade: "bg-jade text-white",
  sun: "bg-sun text-ink",
  tangerine: "bg-tangerine text-ink",
} as const;

/** Shared page heading so every inner page starts on the same grid. */
export function PageHero({
  tone,
  title,
  text,
  image,
  children,
}: {
  tone: keyof typeof TONES;
  title: React.ReactNode;
  text?: React.ReactNode;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="wrap pt-4 lg:pt-6">
      <div className={`grid overflow-hidden rounded-3xl ${TONES[tone]} ${image ? "lg:grid-cols-[1.2fr_1fr]" : ""}`}>
        <div className="flex flex-col justify-center p-6 sm:p-10">
          <h1 className="max-w-2xl text-3xl font-extrabold leading-[1.1] sm:text-4xl lg:text-[2.75rem]">{title}</h1>
          {text && <p className="mt-4 max-w-2xl text-base leading-relaxed opacity-90">{text}</p>}
          {children && <div className="mt-6 flex flex-wrap items-center gap-3">{children}</div>}
        </div>
        {image && <img src={image} alt="" className="h-56 w-full bg-white object-cover lg:h-full" />}
      </div>
    </section>
  );
}
