import { useState } from 'react';
import { Check, Copy, Leaf, Smartphone } from 'lucide-react';

export default function DesktopBlocker() {
  const [copied, setCopied] = useState(false);
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const displayHost = typeof window !== 'undefined' ? window.location.host : 'this link';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div
      className="relative min-h-dvh w-full overflow-hidden flex items-center justify-center p-6"
      style={{ backgroundColor: 'var(--verdant-canvas)' }}
    >
      {/* Drifting Botanical Orbs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div
          className="orb-drift-a absolute -top-24 left-[15%] h-[420px] w-[420px] rounded-full blur-3xl opacity-65"
          style={{
            background: 'radial-gradient(circle, rgba(183, 207, 164, 0.78) 0%, transparent 70%)',
          }}
        />
        <div
          className="orb-drift-b absolute -bottom-24 right-[12%] h-[460px] w-[460px] rounded-full blur-3xl opacity-70"
          style={{
            background: 'radial-gradient(circle, rgba(232, 223, 197, 0.85) 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Smoked Forest Frosted Glass Card */}
      <div className="forest-glass specular-sheen relative z-10 w-full max-w-[400px] rounded-[32px] p-8 text-center space-y-6">
        <div className="flex flex-col items-center gap-4">
          <div className="relative flex items-center justify-center h-20 w-20">
            <div
              className="aura-breathe absolute inset-0 rounded-full blur-md"
              style={{
                background:
                  'radial-gradient(circle, rgba(155, 192, 131, 0.42) 0%, rgba(214, 184, 114, 0.22) 60%, transparent 78%)',
              }}
            />
            <div
              className="relative h-16 w-16 rounded-[20px] flex items-center justify-center"
              style={{
                background: 'rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
              }}
            >
              <Smartphone size={28} className="text-[#D6B872]" strokeWidth={1.8} />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-[#9BC083] bg-white/8 border border-white/14">
            <Leaf size={12} />
            Verdant
          </div>

          <div className="space-y-2">
            <h1 className="font-serif-editorial text-[28px] font-semibold text-[#F5F6F0] leading-tight">
              Mobile Only
            </h1>
            <p className="text-[13.5px] leading-relaxed text-[#F5F6F0]/72">
              Verdant is crafted exclusively for mobile devices. Open this page on your phone to track your daily habits.
            </p>
          </div>
        </div>

        <div
          className="rounded-[20px] p-4 space-y-2.5"
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            border: '1px solid rgba(255, 255, 255, 0.14)',
          }}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#F5F6F0]/55">
            Open on your phone
          </p>
          <p className="text-[13.5px] font-bold text-[#F5F6F0] truncate">{displayHost}</p>
          <button
            type="button"
            onClick={handleCopy}
            className="mt-1 w-full h-10 rounded-full flex items-center justify-center gap-2 text-[12.5px] font-bold transition-colors cursor-pointer"
            style={{
              background: 'linear-gradient(135deg, #9BC083 0%, #6F935F 100%)',
              color: '#1B3123',
            }}
          >
            {copied ? <Check size={14} strokeWidth={2.6} /> : <Copy size={14} />}
            {copied ? 'Link Copied' : 'Copy Link'}
          </button>
        </div>
      </div>
    </div>
  );
}
