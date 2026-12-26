import type { ReactNode } from 'react';

interface MobileShellProps {
  children: ReactNode;
  dock: ReactNode;
  overlay?: ReactNode;
  toast?: ReactNode;
}

function AmbientMeshOrbs() {
  return (
    <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
      <div
        className="orb-drift-a absolute -top-16 -left-16 h-72 w-72 rounded-full blur-3xl opacity-75"
        style={{
          background:
            'radial-gradient(circle, rgba(183, 207, 164, 0.78) 0%, rgba(183, 207, 164, 0) 70%)',
        }}
      />
      <div
        className="orb-drift-b absolute top-1/3 -right-20 h-80 w-80 rounded-full blur-3xl opacity-70"
        style={{
          background:
            'radial-gradient(circle, rgba(232, 223, 197, 0.85) 0%, rgba(232, 223, 197, 0) 70%)',
        }}
      />
      <div
        className="orb-drift-c absolute bottom-12 -left-12 h-72 w-72 rounded-full blur-3xl opacity-65"
        style={{
          background:
            'radial-gradient(circle, rgba(155, 192, 131, 0.55) 0%, rgba(227, 233, 216, 0) 72%)',
        }}
      />
    </div>
  );
}

export default function MobileShell({ children, dock, overlay, toast }: MobileShellProps) {
  return (
    <div
      className="relative min-h-dvh w-full overflow-x-hidden flex flex-col"
      style={{ backgroundColor: 'var(--verdant-canvas)' }}
    >
      {/* Drifting Ambient Orbs behind Frosted Mirror Glass */}
      <AmbientMeshOrbs />

      {/* Strictly Mobile Edge-to-Edge Container */}
      <main
        className="relative z-10 flex-1 w-full max-w-[480px] mx-auto"
        style={{
          paddingTop: 'env(safe-area-inset-top)',
          paddingBottom: 'calc(112px + env(safe-area-inset-bottom))',
        }}
      >
        {children}
      </main>

      {/* Toast Notifications */}
      {toast}

      {/* Floating Smoked-Forest Bottom Dock */}
      {dock}

      {/* Global Slide-Up Sheet Overlay */}
      {overlay}
    </div>
  );
}
