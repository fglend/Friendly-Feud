import { FinalRound, Game } from "@/src/types/game";
import { useTranslation } from "react-i18next";

interface FinalRoundPointTotalsTextFunctionProps {
  title: string;
  total: number;
  isFinalSecond: boolean;
  place: number;
}

function FinalRoundPointTotalsTextFunction({
  title,
  total,
  isFinalSecond,
  place,
}: FinalRoundPointTotalsTextFunctionProps) {
  const { t } = useTranslation();
  const backgroundColor =
    (isFinalSecond && place === 1) || (!isFinalSecond && place === 0)
      ? "border-warning-500 bg-warning-500/15"
      : "border-secondary-700/50 bg-secondary-300/60";
  return (
    <div
      className={`flex flex-row items-center gap-2 rounded-2xl border-2 px-5 py-3 text-xl text-foreground ${backgroundColor}`}
    >
      <p id={`finalRoundPointTotal${place}TitleText`}>{t(title)}: </p>
      <p id={`finalRoundPointTotal${place}TotalText`} className="font-display text-3xl font-black">
        {total}
      </p>
    </div>
  );
}

const calculateTotalPoints = (rounds: FinalRound[]) => rounds.reduce((total, round) => total + round.points, 0);

interface FinalRoundPointTotalsProps {
  game: Game;
}

export default function FinalRoundPointTotals({ game }: FinalRoundPointTotalsProps) {
  const roundOneTotal = calculateTotalPoints(game.final_round);
  const roundTwoTotal = calculateTotalPoints(game.final_round_2);
  return (
    <div className="flex flex-row flex-wrap items-center justify-center gap-3">
      <FinalRoundPointTotalsTextFunction
        title="Round one"
        total={roundOneTotal}
        isFinalSecond={game.is_final_second}
        place={0}
      />
      <FinalRoundPointTotalsTextFunction
        title="Round two"
        total={roundTwoTotal}
        isFinalSecond={game.is_final_second}
        place={1}
      />
      <FinalRoundPointTotalsTextFunction
        title="Total"
        total={roundOneTotal + roundTwoTotal}
        isFinalSecond={game.is_final_second}
        place={2}
      />
    </div>
  );
}
