// Rotated orange headline whose letters fade in one after another (CSS only).
// Letters are grouped per word so lines only break between words.
export default function Kinetic({ text, className = "" }: { text: string; className?: string }) {
  let n = 0;
  return (
    <p
      aria-label={text}
      className={`kinetic display m-0 -rotate-[24deg] text-center text-[clamp(44px,6.4vw,104px)] leading-[0.95] text-accent ${className}`}
    >
      {text.split(" ").map((word, w) => (
        <span key={w} aria-hidden="true" className="inline-block whitespace-nowrap" style={{ animation: "none", opacity: 1 }}>
          {[...word].map((ch, i) => (
            <span key={i} style={{ animationDelay: `${n++ * 0.055}s` }}>
              {ch}
            </span>
          ))}
          {w < text.split(" ").length - 1 && <span style={{ animationDelay: `${n++ * 0.055}s` }}>{" "}</span>}
        </span>
      ))}
    </p>
  );
}
