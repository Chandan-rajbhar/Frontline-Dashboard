import type { ReactNode } from 'react';
import frontlineHero from '@/assets/frontline-hero.png';
import frontlineShield from '@/assets/frontline-shield.png';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white text-ink">
      <div className="flex flex-col justify-between px-6 py-6 sm:px-10 sm:py-8 bg-white">
        <div className="flex items-center gap-2.5">
          <img
            src={frontlineShield}
            alt="Frontline Coins USA"
            className="w-9 h-10 object-contain shrink-0"
          />
          <div>
            <div className="font-head text-[18px] font-bold text-navy leading-tight">
              Frontline Coins USA
            </div>
            <div className="text-[11.5px] font-medium text-mute leading-tight">
              Custom Challenge Coins
            </div>
          </div>
        </div>

        <div className="my-auto py-8">
          <div className="mx-auto w-full max-w-[400px] rounded-[12px] border border-line bg-white p-7 shadow-[0_10px_30px_rgba(11,31,58,0.07)]">
            {children}
          </div>
        </div>

        <div className="h-6" aria-hidden="true" />
      </div>

      <div className="hidden lg:block relative min-h-screen overflow-hidden bg-navy">
        <img
          src={frontlineHero}
          alt="Frontline Coins USA custom challenge coins and badges"
          className="absolute inset-0 w-full h-full object-cover"
        />
      </div>
    </div>
  );
}
