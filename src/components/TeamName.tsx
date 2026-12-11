import { Game } from "@/types/game";
import Image from "next/image";

interface TeamNameProps {
  team: number;
  game: Game;
}

export default function TeamName({ team, game }: TeamNameProps) {
  return (
    <div
      className="flex flex-col space-y-2 text-center text-3xl"
      style={{
        minWidth: 0,
      }}
    >
      <div
        className="rounded-2xl border border-white/15 bg-gradient-to-b from-primary-500 to-primary-900"
        style={{ boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.25), 0 14px 30px -14px rgb(0 0 0 / 0.7)" }}
      >
        <p
          id={`team${team}TeamName`}
          className="px-6 py-4 font-display uppercase tracking-wide text-white"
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
      <div id={`team${team}MistakesList`} className="flex flex-row justify-center space-x-2 text-center">
        {Array(game.teams[team].mistakes).fill(
          <div className="shrink">
            <Image width={139} height={160} src="/x.png" alt="Team Mistake Indicator" />
          </div>
        )}
      </div>
    </div>
  );
}
