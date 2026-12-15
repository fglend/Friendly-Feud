import { Game } from "@/types/game";
import Image from "next/image";

interface TeamNameProps {
  team: number;
  game: Game;
  /** Smaller sizing for the game window, where everything must fit on one screen */
  compact?: boolean;
}

export default function TeamName({ team, game, compact = false }: TeamNameProps) {
  return (
    <div
      className={`flex flex-col text-center ${compact ? "items-center gap-[0.8vh]" : "space-y-2 text-3xl"}`}
      style={{
        minWidth: 0,
        maxWidth: "100%",
      }}
    >
      <div
        className="max-w-full rounded-2xl border border-white/15 bg-gradient-to-b from-primary-500 to-primary-900"
        style={{ boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.25), 0 14px 30px -14px rgb(0 0 0 / 0.7)" }}
      >
        <p
          id={`team${team}TeamName`}
          className={`font-display uppercase tracking-wide text-white ${
            compact ? "px-[1.6vw] py-[0.8vh] text-[clamp(1rem,3.2vh,2.25rem)]" : "px-6 py-4"
          }`}
          style={{
            fontWeight: 700,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            flex: 1,
            textShadow: "1px 2px 4px black",
          }}
        >
          {game.teams[team].name}
        </p>
      </div>
      <div
        id={`team${team}MistakesList`}
        className={`flex flex-row justify-center text-center ${compact ? "h-[5.5vh] gap-[0.6vh]" : "space-x-2"}`}
      >
        {Array.from({ length: game.teams[team].mistakes }, (_, i) => (
          <div key={i} className={compact ? "h-full" : "shrink"}>
            <Image
              width={139}
              height={160}
              src="/x.png"
              alt="Team Mistake Indicator"
              className={compact ? "h-full w-auto" : undefined}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
