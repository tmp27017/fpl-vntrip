"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search } from "lucide-react";

import type { LeaderboardEntry, LivePlayerData } from "@/types/fantasy";

type PickingTeam = {
  id: number;
  name: string;
  rank: number;
  isCaptain: boolean;
  isOnBench: boolean;
};

type PlayerPointsRow = {
  id: number;
  name: string;
  club?: string;
  points: number;
  bonus: number;
  teams: PickingTeam[];
};

function summarizePlayers(entries: LeaderboardEntry[]): PlayerPointsRow[] {
  const players = new Map<number, PlayerPointsRow>();

  for (const entry of entries) {
    for (const pick of entry.picks) {
      const team = {
        id: entry.entry,
        name: entry.teamName,
        rank: entry.rank,
        isCaptain: pick.is_captain === true,
        isOnBench: pick.position > 11 && !pick.isAutoSubIn && entry.activeChip !== "bboost",
      };
      const current = players.get(pick.element);
      if (current) {
        current.teams.push(team);
        continue;
      }

      // Count bonus from the same fixture breakdown that contributes to total_points.
      const fixtures: LivePlayerData["explain"] = pick.explain ?? [];
      const bonus = fixtures.reduce(
        (total, fixture) =>
          total + (fixture.stats.find((stat) => stat.identifier === "bonus")?.points ?? 0),
        0,
      );

      players.set(pick.element, {
        id: pick.element,
        name: pick.elementName || `Cầu thủ #${pick.element}`,
        club: pick.clubName,
        points: pick.stats?.total_points ?? 0,
        bonus,
        teams: [team],
      });
    }
  }

  return Array.from(players.values()).sort(
    (a, b) => b.points - a.points || b.teams.length - a.teams.length || a.name.localeCompare(b.name, "vi"),
  );
}

function PickingTeams({ player }: { player: PlayerPointsRow }) {
  const [placement, setPlacement] = useState<"above" | "below" | null>(null);
  const container = useRef<HTMLDivElement>(null);
  const listId = useId();
  const isOpen = placement !== null;

  const openList = () => {
    const bounds = container.current?.getBoundingClientRect();
    if (!bounds) return;
    const spaceBelow = window.innerHeight - bounds.bottom;
    setPlacement(spaceBelow < Math.min(208, window.innerHeight * 0.45) && bounds.top > spaceBelow
      ? "above"
      : "below");
  };

  useEffect(() => {
    if (!isOpen) return;

    const dismissOnOutsidePress = (event: PointerEvent) => {
      if (event.target instanceof Node && !container.current?.contains(event.target)) {
        setPlacement(null);
      }
    };
    document.addEventListener("pointerdown", dismissOnOutsidePress);
    return () => document.removeEventListener("pointerdown", dismissOnOutsidePress);
  }, [isOpen]);

  return (
    <div
      ref={container}
      className="relative"
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse") openList();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse") setPlacement(null);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") setPlacement(null);
      }}
    >
      <button
        type="button"
        className="h-8 min-w-8 rounded-md px-1 text-right font-semibold tabular-nums text-primary underline decoration-dotted underline-offset-4 hover:bg-primary/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        aria-label={`${player.teams.length} đội chọn ${player.name}`}
        aria-expanded={isOpen}
        aria-controls={isOpen ? listId : undefined}
        onBlur={() => setPlacement(null)}
        onClick={openList}
      >
        {player.teams.length}
      </button>
      {isOpen && (
        <div
          id={listId}
          className={`absolute right-0 z-20 max-h-[min(13rem,45dvh)] w-52 max-w-[70vw] overflow-y-auto rounded-lg border bg-popover p-2 text-left text-xs text-popover-foreground shadow-lg ${placement === "above" ? "bottom-full" : "top-full"}`}
        >
          <ul aria-label={`Đội chọn ${player.name}`} className="space-y-0.5">
            {player.teams.map((team) => (
              <li key={team.id} className="flex items-start gap-2 rounded bg-muted/55 px-2 py-1.5">
                <span className="w-4 shrink-0 text-right text-muted-foreground tabular-nums">{team.rank}</span>
                <span
                  className={`min-w-0 flex-1 break-words font-semibold${team.isOnBench ? " text-red-700 line-through dark:text-red-300" : ""}`}
                  title={team.isOnBench ? "Dự bị" : undefined}
                >
                  {team.name}
                  {team.isOnBench && <span className="sr-only"> (Dự bị)</span>}
                </span>
                {team.isCaptain && (
                  <span
                    className="shrink-0 rounded bg-amber-400/20 px-1 font-bold text-amber-800 dark:text-amber-300"
                    title="Đội trưởng"
                  >
                    <span aria-hidden="true">C</span>
                    <span className="sr-only">Đội trưởng</span>
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export function PlayerPointsTable({
  entries,
  gameweek,
}: {
  entries: LeaderboardEntry[];
  gameweek: number;
}) {
  const [query, setQuery] = useState("");
  const players = useMemo(() => summarizePlayers(entries), [entries]);
  const term = query.trim().toLocaleLowerCase("vi");
  const filtered = players.filter((player) =>
    player.name.toLocaleLowerCase("vi").includes(term) ||
    player.club?.toLocaleLowerCase("vi").includes(term),
  );

  return (
    <section className="fpl-table-panel w-full min-w-0 max-w-3xl rounded-xl border bg-card">
      <div className="fpl-table-banner flex items-center justify-between gap-2 rounded-t-xl px-3 py-3 sm:px-4">
        <h2 className="text-sm font-extrabold tracking-tight">Điểm cầu thủ</h2>
        <span className="rounded-md bg-white/45 px-2 py-0.5 text-xs font-bold tabular-nums">
          GW {gameweek}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-2 sm:px-3">
        <label className="relative w-full max-w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm cầu thủ hoặc câu lạc bộ"
            placeholder="Tìm cầu thủ hoặc CLB…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 w-full rounded-lg border bg-card pl-8 pr-3 text-xs outline-none focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/15"
          />
        </label>
        <p className="px-1 text-xs tabular-nums text-muted-foreground">
          {filtered.length}/{players.length} cầu thủ
        </p>
      </div>
      <table aria-label="Điểm cầu thủ theo Gameweek" className="w-full table-fixed text-xs sm:text-sm">
        <colgroup>
          <col />
          <col className="w-[4.25rem] sm:w-32" />
          <col className="w-[4.25rem] sm:w-28" />
          <col className="w-[3.5rem] sm:w-28" />
        </colgroup>
        <thead className="border-b bg-muted text-[10px] font-extrabold uppercase tracking-wide text-muted-foreground sm:text-xs">
          <tr>
            <th scope="col" className="px-3 py-2.5 text-left sm:px-4">Cầu thủ</th>
            <th scope="col" aria-sort="descending" className="px-1 py-2.5 text-right sm:px-3">Điểm GW</th>
            <th scope="col" className="px-1 py-2.5 text-right sm:px-3">Đội chọn</th>
            <th scope="col" className="px-2 py-2.5 text-right sm:px-4">
              <span className="sr-only">Đội chọn làm đội trưởng</span>
              <span aria-hidden="true">Cap</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((player) => (
            <tr key={player.id} className="border-b even:bg-[hsl(var(--fpl-stripe))] last:border-b-0">
              <th scope="row" className="px-3 py-2 text-left sm:px-4">
                <span className="block truncate font-extrabold" title={player.name}>{player.name}</span>
                {player.club && (
                  <span className="block truncate text-[11px] font-medium text-muted-foreground">{player.club}</span>
                )}
              </th>
              <td className="px-1 py-2 text-right tabular-nums sm:px-3">
                <span className="block font-black text-primary">{player.points}</span>
                {player.bonus > 0 && (
                  <span className="block whitespace-nowrap text-[10px] font-semibold text-muted-foreground">+{player.bonus} bonus</span>
                )}
              </td>
              <td className="px-1 py-1 text-right sm:px-3"><PickingTeams player={player} /></td>
              <td className="px-2 py-2 text-right font-semibold tabular-nums sm:px-4">
                {player.teams.filter((team) => team.isCaptain).length}
              </td>
            </tr>
          ))}
          {filtered.length === 0 && (
            <tr>
              <td colSpan={4} className="px-3 py-10 text-center text-muted-foreground">
                {players.length === 0 ? "Chưa có dữ liệu cầu thủ cho Gameweek này." : "Không tìm thấy cầu thủ phù hợp."}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}
