import { useTranslation } from "react-i18next";
import "@/i18n/i18n";
import { FinalRound, Game } from "@/types/game";

interface AnswersProps {
  round: FinalRound[];
  finalRoundNumber: number;
}

function Answers({ round, finalRoundNumber }: AnswersProps) {
  const { t } = useTranslation();
  return round.map((x, i) => (
    <div
      key={`final-round-answers-${i}`}
      className="flex flex-row space-x-2"
      style={{
        minWidth: 0,
      }}
    >
      <div
        className="shrink grow items-center rounded-xl bg-gradient-to-b from-primary-700 to-primary-900 px-5 py-4 text-center font-display font-extrabold uppercase tracking-wide"
        style={{ minHeight: 70, minWidth: 0 }}
      >
        {x.revealed && (
          <p
            id={`finalRound${finalRoundNumber}Answer${i}Text`}
            className="text-3xl"
            style={{
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              flex: 1,
            }}
          >
            {x.input}
          </p>
        )}
      </div>
      <div className="flex w-20 items-center justify-center rounded-xl bg-gradient-to-b from-warning-300 to-warning-500 font-display font-black uppercase text-primary-900">
        {x.revealed && (
          <p id={`finalRound${finalRoundNumber}PointsTotalText`} className="text-3xl">
            {t("number", { count: x.points })}
          </p>
        )}
      </div>
    </div>
  ));
}

interface FinalPageProps {
  game: Game;
  timer: number;
}

export default function FinalPage({ game, timer }: FinalPageProps) {
  const { t } = useTranslation();
  let total = 0;

  game.final_round.forEach((round) => {
    console.debug("round one total: ");
    total = total + round.points;
  });
  game.final_round_2.forEach((round) => {
    console.debug("round two total", total);
    total = total + round.points;
  });
  return (
    <div>
      <div className="my-10 text-center">
        <p
          id="finalRoundTitle"
          className="font-display text-5xl font-black uppercase tracking-wide text-foreground"
          style={{ textShadow: "0 2px 12px rgb(0 0 0 / 0.35)" }}
        >
          {game.settings.final_round_title || t("Fast Money")}
        </p>
      </div>
      <div className="board grid gap-3 text-fastm-text lg:grid-flow-col">
        {!game.hide_first_round && (
          <div className="grid gap-3 lg:grid-flow-row">
            <Answers finalRoundNumber={1} round={game.final_round} />
          </div>
        )}
        <div className="h-1 rounded-full bg-warning-500 lg:hidden" />
        {game.is_final_second && (
          <div className="grid gap-3 lg:grid-flow-row">
            <Answers finalRoundNumber={2} round={game.final_round_2} />
          </div>
        )}
      </div>
      <div className="my-6 flex flex-row items-center justify-evenly align-middle">
        {/* Timer */}
        <div className="glass inline-block rounded-2xl px-5 py-3">
          <p
            id="finalRoundTimerLabel"
            className="font-display text-4xl font-bold uppercase tracking-wide text-foreground"
          >
            {t("timer")} &nbsp;&nbsp;<span id="finalRoundTimerValue">{t("number", { count: timer })}</span>
          </p>
        </div>
        {/* Total */}
        <div className="glass inline-block rounded-2xl px-5 py-3">
          <p
            id="finalRoundTotalPointsText"
            className="font-display text-4xl font-bold uppercase tracking-wide text-foreground"
          >
            {t("total")} &nbsp;&nbsp;{t("number", { count: total })}
          </p>
        </div>
      </div>

      {/* WIN TEXT */}
      <div className="text-center">
        {total >= 200 ? (
          <p
            id="finalRoundWinText"
            className="font-display text-7xl font-black uppercase text-warning-500"
            style={{ textShadow: "0 0 30px rgb(255 200 61 / 0.6)" }}
          >
            {t("win")}
          </p>
        ) : null}
      </div>
    </div>
  );
}
