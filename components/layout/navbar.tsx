import Link from "next/link";
import { Trophy } from "lucide-react";
import { primaryPageContainerClassName } from "@/lib/page-layout";
import { ToggleTheme } from "./toogle-theme";

export function Navbar() {
  return (
    <header className="fpl-masthead sticky top-0 z-30 pt-[env(safe-area-inset-top)]">
      <div className={`${primaryPageContainerClassName} flex h-14 items-center justify-between sm:h-16`}>
        <Link href="/" aria-label="Trang chủ FPL Vntrip" className="flex items-center gap-3">
          <span className="fpl-brand-mark grid h-8 w-8 place-items-center rounded-lg sm:h-9 sm:w-9">
            <Trophy className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base font-black tracking-tight sm:text-lg">
            FPL <span className="font-semibold">Vntrip</span>
          </span>
        </Link>
        <ToggleTheme />
      </div>
    </header>
  );
}
