import { useTranslation } from "react-i18next";
import "@/i18n/i18n";
import TeamName from "@/components/TeamName";
import { Game } from "@/types/game";

interface RoundPointTallyProps {
  points: number;
  team: number | "total";
  fontWeight?: string;
  highlight?: boolean;
  className?: string;
}

function RoundPointTally({
  points,
  team,
  fontWeight = "normal",
  highlight = false,
  className = "w-[28vw] max-w-40",
}: RoundPointTallyProps) {
  const { t } = useTranslation();
  // start at font size 72 and get smaller as point values increase
  const size = 72 - `${points}`.length * 8;
  return (
    <div
      className={`${className} rounded-2xl border p-1 font-display ${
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
  /** Game window layout: team names and strikes beside the scores, sized to fit one screen */
  compact?: boolean;
}

export default function Round({ game, compact = false }: RoundProps) {
  const { t } = useTranslation();
  const current_round = game.round;
  const round = game.rounds[current_round];
  if (compact) {
    const tally = "h-[clamp(4rem,11vh,8.5rem)] w-[clamp(5rem,14vh,10rem)] shrink-0";
    return (
      <div className="flex w-full flex-col items-center gap-[1.5vh]">
        <div className="grid w-full grid-cols-[1fr_auto_1fr] items-start gap-[2vw]">
          <div className="flex min-w-0 flex-row items-start justify-end gap-[1.2vw]">
            <TeamName game={game} team={0} compact />
            <RoundPointTally points={game.teams[0].points} team={1} className={tally} />
          </div>
          <div className="flex flex-col items-center gap-[0.8vh]">
            <RoundPointTally
              points={game.point_tracker[game.round]}
              fontWeight="bold"
              team="total"
              highlight
              className={tally}
            />
            {round.multiply > 1 ? (
              <p
                id="roundMultiplyText"
                className="rounded-full bg-gradient-to-b from-warning-300 to-warning-500 px-4 py-0.5 font-display text-[clamp(1rem,2.8vh,1.75rem)] font-black leading-tight text-primary-900"
              >
                x{t("number", { count: round.multiply })}
              </p>
            ) : null}
          </div>
          <div className="flex min-w-0 flex-row items-start justify-start gap-[1.2vw]">
            <RoundPointTally points={game.teams[1].points} team={2} className={tally} />
            <TeamName game={game} team={1} compact />
          </div>
        </div>
        {game.settings.hide_questions === false ? (
          <p
            id="roundQuestionText"
            className="max-w-5xl text-balance px-4 text-center font-display text-[clamp(1.4rem,4.6vh,3.25rem)] font-bold leading-tight tracking-wide text-foreground"
            style={{ textShadow: "0 2px 12px rgb(0 0 0 / 0.35)" }}
          >
            {round.question}
          </p>
        ) : null}
      </div>
    );
  }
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
