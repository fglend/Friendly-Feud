import { useTranslation } from "react-i18next";
import "@/i18n/i18n";
import { Game } from "@/types/game";

interface RoundPointTallyProps {
  points: number;
  team: number | "total";
  fontWeight?: string;
  highlight?: boolean;
}

function RoundPointTally({ points, team, fontWeight = "normal", highlight = false }: RoundPointTallyProps) {
  const { t } = useTranslation();
  // start at font size 72 and get smaller as point values increase
  const size = 72 - `${points}`.length * 8;
  return (
    <div
      className={`w-[28vw] max-w-40 rounded-2xl border p-1 font-display ${
        highlight
          ? "border-warning-300/60 bg-gradient-to-b from-primary-700 to-primary-900 text-warning-500"
          : "border-white/15 bg-gradient-to-b from-primary-500 to-primary-900 text-white"
      }`}
      style={{ boxShadow: "inset 0 1px 0 rgb(255 255 255 / 0.25), 0 14px 30px -14px rgb(0 0 0 / 0.7)" }}
    >
      {/* text within svg can resize the text based on container*/}
      <svg viewBox="-50 -50 100 100" height="100%" width="100%" preserveAspectRatio="xMidYMid meet">
        <text
          fontWeight={fontWeight}
          fontSize={size}
          pointerEvents="auto"
          fill="currentColor"
          textAnchor="middle"
          dominantBaseline="middle"
          id={`roundPointsTeam${team}`}
        >
          {t("number", { count: points })}
        </text>
      </svg>
    </div>
  );
}

interface RoundProps {
  game: Game;
}

export default function Round({ game }: RoundProps) {
  const { t } = useTranslation();
  const current_round = game.round;
  const round = game.rounds[current_round];
  return (
    <div className="flex w-auto flex-col items-center space-y-1">
      <div className="flex h-28 flex-row justify-around space-x-3 md:h-32">
        <RoundPointTally points={game.teams[0].points} team={1} />
        <RoundPointTally points={game.point_tracker[game.round]} fontWeight="bold" team="total" highlight />
        <RoundPointTally points={game.teams[1].points} team={2} />
      </div>

      <div className="flex flex-row justify-center">
        {round.multiply > 1 ? (
          <div>
            <p
              id="roundMultiplyText"
              className="rounded-full bg-gradient-to-b from-warning-300 to-warning-500 px-4 py-0.5 font-display text-2xl font-black text-primary-900"
            >
              x{t("number", { count: round.multiply })}
            </p>
          </div>
        ) : null}
      </div>
      <div className="flex flex-row justify-center">
        {game.settings.hide_questions === false ? (
          <p
            id="roundQuestionText"
            className="max-w-4xl text-balance px-4 text-center font-display text-3xl font-bold tracking-wide text-foreground md:text-5xl"
            style={{ textShadow: "0 2px 12px rgb(0 0 0 / 0.35)" }}
          >
            {round.question}
          </p>
        ) : (
          <></>
        )}
      </div>
    </div>
  );
}
