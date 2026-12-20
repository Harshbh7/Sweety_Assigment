import { LogOut } from 'lucide-react';
import { BrandMark } from './BrandMark';

export function TopBar({ user, onLogout }) {
  const initial = user?.name ? user.name.trim().charAt(0).toUpperCase() : '?';

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <BrandMark className="w-8 h-8 shrink-0" />
          <span className="text-[19px] font-extrabold tracking-tight text-mybrand-ink">
            Sweety
          </span>
          <span className="hidden sm:inline-block ml-1 px-2.5 py-0.5 rounded-full bg-mybrand-soft text-mybrand-shade text-[11px] font-bold">
            Tracker
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-[#F3F4F6]">
            <span
              aria-hidden="true"
              className="w-7 h-7 rounded-full bg-mybrand text-mybrand-ink text-xs font-extrabold flex items-center justify-center"
            >
              {initial}
            </span>
            <div className="hidden sm:block leading-tight">
              <div className="text-xs font-bold text-ink">{user?.name}</div>
              <div className="text-[10px] text-muted">{user?.email}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-hairline bg-white text-xs font-bold text-[#364153] hover:bg-[#F3F4F6] hover:text-ink transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
