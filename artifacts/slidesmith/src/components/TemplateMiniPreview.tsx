interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  primaryColor: string;
  accentColor: string;
  backgroundColor: string;
  textColor: string;
  fontHeading: string;
  fontBody: string;
}

interface Props {
  template: Template;
  /** "gallery" = taller card on landing page, "picker" = compact row on create page */
  variant?: "gallery" | "picker";
}

export function TemplateMiniPreview({ template: t, variant = "gallery" }: Props) {
  const primary = `#${t.primaryColor}`;
  const accent = `#${t.accentColor}`;
  const bg = `#${t.backgroundColor}`;
  const text = `#${t.textColor}`;

  const height = variant === "gallery" ? "h-52" : "h-20";

  return (
    <div
      className={`relative w-full ${height} overflow-hidden`}
      style={{ background: primary }}
    >
      {t.id === "midnight-pulse" && <MidnightPulse primary={primary} accent={accent} />}
      {t.id === "ivory-editorial" && <IvoryEditorial primary={primary} accent={accent} bg={bg} text={text} />}
      {t.id === "boardroom-blue" && <BoardroomBlue primary={primary} accent={accent} />}
      {t.id === "sunrise-gradient" && <SunriseGradient primary={primary} accent={accent} bg={bg} />}
      {t.id === "studio-mono" && <StudioMono primary={primary} accent={accent} />}
      {t.id === "verdant-pitch" && <VerdantPitch primary={primary} accent={accent} bg={bg} />}

      {variant === "gallery" && (
        <div className="absolute bottom-0 inset-x-0 px-4 py-3 flex items-end gap-2">
          <span
            className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest"
            style={{ background: accent, color: "#fff", opacity: 0.92 }}
          >
            {t.category}
          </span>
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   Template 1 — Midnight Pulse
   Dark navy + electric blue neon rings and bars
───────────────────────────────────────────────────────────── */
function MidnightPulse({ primary, accent }: { primary: string; accent: string }) {
  return (
    <>
      {/* Background gradient */}
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primary} 60%, #1e293b 100%)` }} />

      {/* Electric accent top bar */}
      <div className="absolute top-0 left-0 right-0 h-1" style={{ background: accent }} />

      {/* Large circle rings bottom-right */}
      {[100, 72, 48, 26].map((d, i) => (
        <div
          key={i}
          className="absolute rounded-full border"
          style={{
            width: d, height: d,
            right: -d * 0.35, bottom: -d * 0.35,
            borderColor: accent,
            opacity: 0.15 + i * 0.12,
          }}
        />
      ))}
      {/* Solid accent dot */}
      <div className="absolute rounded-full" style={{ width: 10, height: 10, right: 6, bottom: 6, background: accent }} />

      {/* Slide content lines */}
      <div className="absolute left-5 top-1/3 flex flex-col gap-2">
        <div className="rounded" style={{ width: 80, height: 8, background: accent, opacity: 0.9 }} />
        <div className="rounded" style={{ width: 110, height: 5, background: "#fff", opacity: 0.5 }} />
        <div className="rounded" style={{ width: 90, height: 5, background: "#fff", opacity: 0.35 }} />
        <div className="rounded" style={{ width: 70, height: 5, background: "#fff", opacity: 0.25 }} />
      </div>

      {/* Accent vertical bar left */}
      <div className="absolute left-3 top-1/4 bottom-1/4 w-1 rounded" style={{ background: accent, opacity: 0.7 }} />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Template 2 — Ivory Editorial
   Right panel dark, left panel warm cream, amber accents
───────────────────────────────────────────────────────────── */
function IvoryEditorial({ primary, accent, bg, text }: { primary: string; accent: string; bg: string; text: string }) {
  return (
    <>
      {/* Light left panel */}
      <div className="absolute inset-0" style={{ background: bg }} />

      {/* Dark right panel */}
      <div className="absolute right-0 top-0 bottom-0 w-2/5" style={{ background: primary }} />

      {/* Thick amber left border */}
      <div className="absolute left-0 top-0 bottom-0 w-1.5" style={{ background: accent }} />

      {/* Top accent rule */}
      <div className="absolute top-4 left-6" style={{ width: 40, height: 3, background: accent }} />

      {/* Editorial content lines left */}
      <div className="absolute left-6 top-10 flex flex-col gap-2">
        <div className="rounded" style={{ width: 85, height: 8, background: primary, opacity: 0.85 }} />
        <div className="rounded" style={{ width: 100, height: 4, background: text, opacity: 0.4 }} />
        <div className="rounded" style={{ width: 75, height: 4, background: text, opacity: 0.3 }} />
        <div className="rounded" style={{ width: 65, height: 4, background: text, opacity: 0.2 }} />
      </div>

      {/* Right panel decoration */}
      <div className="absolute right-0 top-0 bottom-0 w-2/5 flex flex-col justify-center items-center gap-2">
        <div className="rounded" style={{ width: 40, height: 40, border: `2px solid ${accent}`, opacity: 0.6 }} />
        <div style={{ width: 24, height: 3, background: accent, opacity: 0.8 }} />
      </div>

      {/* Byline dots */}
      <div className="absolute bottom-3 left-6 flex gap-1.5">
        {[accent, primary, accent].map((c, i) => (
          <div key={i} className="rounded-full" style={{ width: 6, height: 6, background: c, opacity: 0.7 + i * 0.1 }} />
        ))}
      </div>
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Template 3 — Boardroom Blue
   Deep navy + gold diagonal band, clean corporate
───────────────────────────────────────────────────────────── */
function BoardroomBlue({ primary, accent }: { primary: string; accent: string }) {
  return (
    <>
      <div className="absolute inset-0" style={{ background: primary }} />

      {/* Gold diagonal band top-right */}
      <div
        className="absolute"
        style={{
          width: 140, height: 140,
          top: -60, right: -40,
          background: accent,
          transform: "rotate(45deg)",
          opacity: 0.25,
        }}
      />
      {/* Thinner gold band */}
      <div
        className="absolute"
        style={{
          width: 60, height: 60,
          top: -20, right: 20,
          background: accent,
          transform: "rotate(45deg)",
          opacity: 0.4,
        }}
      />

      {/* Gold accent top bar */}
      <div className="absolute top-0 left-0 right-0 h-1" style={{ background: accent }} />

      {/* Content lines */}
      <div className="absolute left-5 top-1/3 flex flex-col gap-2">
        <div className="rounded" style={{ width: 90, height: 9, background: "#fff", opacity: 0.9 }} />
        <div className="rounded" style={{ width: 60, height: 3, background: accent, opacity: 0.9 }} />
        <div style={{ height: 6 }} />
        <div className="rounded" style={{ width: 100, height: 4, background: "#fff", opacity: 0.45 }} />
        <div className="rounded" style={{ width: 80, height: 4, background: "#fff", opacity: 0.35 }} />
        <div className="rounded" style={{ width: 90, height: 4, background: "#fff", opacity: 0.25 }} />
      </div>

      {/* Bottom gold rule */}
      <div className="absolute bottom-3 left-5 right-5 h-0.5 rounded" style={{ background: accent, opacity: 0.5 }} />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Template 4 — Sunrise Gradient
   Pink → orange gradient, warm bubbles
───────────────────────────────────────────────────────────── */
function SunriseGradient({ primary, accent, bg }: { primary: string; accent: string; bg: string }) {
  return (
    <>
      <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${primary} 0%, ${accent} 100%)` }} />

      {/* Large soft circle top-left */}
      <div
        className="absolute rounded-full"
        style={{ width: 120, height: 120, top: -40, left: -30, background: "#fff", opacity: 0.12 }}
      />
      {/* Medium circle bottom-right */}
      <div
        className="absolute rounded-full"
        style={{ width: 80, height: 80, bottom: -20, right: -10, background: "#fff", opacity: 0.18 }}
      />
      {/* Small accent circle */}
      <div
        className="absolute rounded-full"
        style={{ width: 36, height: 36, top: 16, right: 24, background: "#fff", opacity: 0.25 }}
      />

      {/* Warm card block center-left */}
      <div
        className="absolute left-5 top-1/4 rounded-lg"
        style={{ width: 110, height: 55, background: "#fff", opacity: 0.18 }}
      />

      {/* Content on card */}
      <div className="absolute left-8 top-1/3 flex flex-col gap-1.5">
        <div className="rounded" style={{ width: 75, height: 8, background: "#fff", opacity: 0.9 }} />
        <div className="rounded" style={{ width: 90, height: 4, background: "#fff", opacity: 0.6 }} />
        <div className="rounded" style={{ width: 65, height: 4, background: "#fff", opacity: 0.4 }} />
      </div>

      {/* Bottom warm bg footer */}
      <div className="absolute bottom-0 left-0 right-0 h-6 rounded-b" style={{ background: bg, opacity: 0.35 }} />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Template 5 — Studio Mono
   Pure B&W geometric, editorial grid
───────────────────────────────────────────────────────────── */
function StudioMono({ primary, accent }: { primary: string; accent: string }) {
  void accent;
  return (
    <>
      <div className="absolute inset-0" style={{ background: "#ffffff" }} />

      {/* Bold black left band */}
      <div className="absolute left-0 top-0 bottom-0" style={{ width: "40%", background: primary }} />

      {/* Horizontal rule across full width */}
      <div className="absolute left-0 right-0" style={{ top: "40%", height: 2, background: primary, opacity: 0.15 }} />

      {/* Large oversized letter "A" watermark on right */}
      <div
        className="absolute select-none"
        style={{
          right: 6, top: -8,
          fontFamily: "Georgia, serif",
          fontSize: 80,
          fontWeight: 700,
          color: primary,
          opacity: 0.06,
          lineHeight: 1,
        }}
      >
        A
      </div>

      {/* White text lines on black panel */}
      <div className="absolute left-3 top-1/3 flex flex-col gap-2" style={{ width: "32%" }}>
        <div className="rounded" style={{ height: 7, background: "#fff", opacity: 0.85 }} />
        <div className="rounded" style={{ height: 4, width: "70%", background: "#fff", opacity: 0.5 }} />
        <div className="rounded" style={{ height: 4, width: "55%", background: "#fff", opacity: 0.35 }} />
      </div>

      {/* Black content lines on white panel */}
      <div className="absolute right-3 top-1/3 flex flex-col gap-2" style={{ width: "52%" }}>
        <div className="rounded" style={{ height: 5, background: primary, opacity: 0.7 }} />
        <div className="rounded" style={{ width: "80%", height: 5, background: primary, opacity: 0.45 }} />
        <div className="rounded" style={{ width: "60%", height: 5, background: primary, opacity: 0.3 }} />
        <div style={{ height: 4 }} />
        <div className="rounded" style={{ width: "40%", height: 3, background: primary, opacity: 0.2 }} />
      </div>

      {/* Bottom mono rule */}
      <div className="absolute bottom-3 left-3 right-3 h-px" style={{ background: primary, opacity: 0.25 }} />
    </>
  );
}

/* ─────────────────────────────────────────────────────────────
   Template 6 — Verdant Pitch
   Emerald green + amber, organic shapes
───────────────────────────────────────────────────────────── */
function VerdantPitch({ primary, accent, bg }: { primary: string; accent: string; bg: string }) {
  return (
    <>
      <div className="absolute inset-0" style={{ background: primary }} />

      {/* Large soft blob top-right */}
      <div
        className="absolute rounded-full"
        style={{ width: 130, height: 100, top: -30, right: -30, background: "#fff", opacity: 0.07 }}
      />

      {/* Amber accent bar left */}
      <div className="absolute left-0 top-0 bottom-0" style={{ width: 5, background: accent }} />

      {/* Amber top ribbon */}
      <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: accent, opacity: 0.6 }} />

      {/* Leaf / organic oval shape */}
      <div
        className="absolute"
        style={{
          width: 60, height: 80,
          bottom: -20, right: 20,
          borderRadius: "50% 50% 50% 50% / 60% 60% 40% 40%",
          background: accent,
          opacity: 0.25,
          transform: "rotate(-20deg)",
        }}
      />

      {/* Content lines */}
      <div className="absolute left-8 top-1/3 flex flex-col gap-2">
        <div className="rounded" style={{ width: 88, height: 8, background: "#fff", opacity: 0.9 }} />
        <div className="rounded" style={{ width: 50, height: 3, background: accent, opacity: 0.9 }} />
        <div style={{ height: 4 }} />
        <div className="rounded" style={{ width: 100, height: 4, background: "#fff", opacity: 0.5 }} />
        <div className="rounded" style={{ width: 80, height: 4, background: "#fff", opacity: 0.35 }} />
        <div className="rounded" style={{ width: 70, height: 4, background: "#fff", opacity: 0.25 }} />
      </div>

      {/* Small amber dot grid bottom-left */}
      <div className="absolute bottom-3 left-8 flex gap-1.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="rounded-full" style={{ width: 5, height: 5, background: accent, opacity: 0.5 + i * 0.1 }} />
        ))}
      </div>
    </>
  );
}
