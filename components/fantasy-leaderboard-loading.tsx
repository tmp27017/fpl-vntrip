import { Skeleton } from "@/components/ui/skeleton";
import { primaryPageContainerClassName } from "@/lib/page-layout";

const managerRows = [0, 1, 2, 3, 4, 5, 6, 7] as const;

function StandingsSkeleton({ showHits }: { showHits: boolean }) {
  return (
    <section className={`fpl-table-panel min-w-0 overflow-hidden rounded-xl border bg-card ${showHits ? "max-sm:-mx-2" : ""}`}>
      <div className="fpl-table-banner flex justify-between gap-3 px-3 py-3 sm:px-4">
        <span className="text-sm font-extrabold">{showHits ? "Điểm Gameweek" : "Managers"}</span>
      </div>
      <div className="flex gap-2 border-b p-2 sm:px-3">
        <Skeleton className="h-9 w-36" />
        {showHits && <Skeleton className="ml-auto h-9 w-36" />}
      </div>
      <div className="fpl-standings" data-gameweek={showHits || undefined}>
        <div className="fpl-standings-heading fpl-standings-line">
          <div className="fpl-standings-columns">
            <span className="text-center">
              {showHits && <span aria-hidden="true" className="sm:hidden">#</span>}
              <span className={showHits ? "sr-only sm:not-sr-only" : undefined}>Hạng</span>
            </span>
            <span className="fpl-standings-team">Đội / Manager</span>
            <span className="text-right">
              <span className="hidden sm:inline">Điểm </span>GW
            </span>
            {showHits && <span className="text-right">Bench</span>}
            <span className="text-right">Tổng</span>
            {showHits && <span className="text-right">Hits</span>}
            {showHits && <span className="text-center">Chip</span>}
          </div>
        </div>
        {managerRows.map((row) => (
          <div key={row} className={`fpl-standings-line fpl-standings-item border-b last:border-b-0 ${showHits ? "h-[67px]" : "h-[52px]"}`}>
            <div className="fpl-standings-columns">
              <div className="flex justify-center"><Skeleton className="h-5 w-4" /></div>
              <div className="fpl-standings-team flex min-w-0 gap-1 sm:gap-3">
                <Skeleton className="h-6 w-6 shrink-0 rounded-full sm:h-8 sm:w-8" />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <Skeleton className="h-2.5 w-full max-w-32" />
                  <Skeleton className="h-2 w-3/4 max-w-24" />
                  {showHits && <Skeleton className="h-2 w-2/3 max-w-20" />}
                </div>
              </div>
              <div className="flex justify-end"><Skeleton className="h-3 w-5 sm:h-4 sm:w-6" /></div>
              {showHits && <div><Skeleton className="h-3 w-4" /></div>}
              <div className="flex justify-end"><Skeleton className="h-3 w-5" /></div>
              {showHits && <div><Skeleton className="h-3 w-3" /></div>}
              {showHits && <div><Skeleton className="h-5 w-6" /></div>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function ScoreboardSkeleton() {
  return (
    <section className="fpl-matchday overflow-hidden rounded-xl border bg-card lg:order-last">
      <div className="fpl-matchday-title px-3 py-3 text-sm font-extrabold sm:px-4">Tỉ số theo đội</div>
      <div className="grid grid-cols-2 lg:grid-cols-1">
        {[0, 1].map((team) => (
          <div key={team} className="fpl-matchday-team space-y-3 p-3 sm:p-4">
            <Skeleton className="h-4 w-20" />
            <Skeleton className="ml-auto h-8 w-14" />
            <Skeleton className="h-1 w-full" />
            <Skeleton className="h-5 w-20" />
          </div>
        ))}
      </div>
      <div className="flex justify-center border-t py-2">
        <Skeleton className="h-4 w-28" />
      </div>
    </section>
  );
}

export function FantasyLeaderboardContentSkeleton({
  activeTab = "teams",
}: {
  activeTab?: "teams" | "managers";
}) {
  const showTeams = activeTab === "teams";

  return (
    <div
      aria-busy="true"
      aria-live="polite"
      className={showTeams ? "grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-5" : undefined}
    >
      <span className="sr-only">Đang tải bảng xếp hạng</span>
      {showTeams && <ScoreboardSkeleton />}
      <StandingsSkeleton showHits={showTeams} />
    </div>
  );
}

export function FantasyLeaderboardLoadingSkeleton() {
  return (
    <main className={`${primaryPageContainerClassName} pb-10 pt-6 sm:pt-9`}>
      <div className="flex flex-wrap items-end justify-between gap-3 pb-5 sm:pb-6">
        <div>
          <p className="mb-1 text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">
            Fantasy Premier League
          </p>
          <h1 className="text-[1.8rem] font-black leading-tight tracking-[-0.055em] sm:text-[2.6rem]">
            Bảng xếp hạng
          </h1>
        </div>
        <div className="flex gap-2">
          <Skeleton className="h-9 w-28" />
          <Skeleton className="h-9 w-9" />
        </div>
      </div>
      <div aria-hidden="true" className="mb-5 flex h-10 items-center gap-5 border-b sm:mb-6 sm:gap-7">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-16" />
      </div>
      <FantasyLeaderboardContentSkeleton />
    </main>
  );
}
