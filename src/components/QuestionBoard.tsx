import { useTranslation } from "react-i18next";
import "@/i18n/i18n";
import { Round } from "@/types/game";

interface QuestionBoardProps {
  round: Round;
}

export default function QuestionBoard({ round }: QuestionBoardProps) {
  const { t } = useTranslation();
  // On wide screens the board has columns of 4: fill the last column with blank panels
  const blankSlots = (4 - (round.answers.length % 4)) % 4;
  return (
    <div className="flex flex-row items-center justify-center">
      <div className="board grid grow gap-3 lg:grid-flow-col lg:grid-rows-4">
        {round.answers.map((x, index) => (
          <div
            key={`qboard-answer-${index}`}
            className={`tile font-display font-extrabold uppercase ${x.trig ? "is-revealed" : ""}`}
          >
            <div className="tile-inner">
              {/* Front: numbered panel, shown until the answer is revealed */}
              <div className="tile-face justify-center bg-gradient-to-b from-primary-500 via-primary-700 to-primary-900">
                {!x.trig && (
                  <div
                    className="flex min-w-[3.5rem] items-center justify-center rounded-full border-2 border-white/60 bg-gradient-to-b from-primary-700 to-primary-900 px-5 py-[0.4vh]"
                    style={{ boxShadow: "0 4px 10px rgb(0 0 0 / 0.45), inset 0 1px 0 rgb(255 255 255 / 0.3)" }}
                  >
                    <p
                      id={`answer${index}UnAnswered`}
                      className="text-[clamp(1.5rem,4.4vh,2.25rem)] font-black leading-none text-white"
                      style={{ textShadow: "0 2px 4px rgb(0 0 0 / 0.6)" }}
                    >
                      {t("number", { count: index + 1 })}
                    </p>
                  </div>
                )}
              </div>

              {/* Back: answer and points. Only rendered once revealed so answers never reach the page early */}
              <div className="tile-face tile-back bg-gradient-to-b from-primary-300 via-primary-500 to-primary-700">
                {x.trig && (
                  <>
                    <p
                      id={`answer${index}Answered`}
                      className="min-w-0 grow truncate px-5 text-left text-[clamp(1.25rem,4vh,2rem)] tracking-wide text-white"
                      style={{ textShadow: "0 2px 6px rgb(0 0 0 / 0.55)" }}
                    >
                      {x.ans}
                    </p>
                    <div className="flex h-full min-w-[4.5rem] items-center justify-center bg-gradient-to-b from-warning-300 to-warning-500 px-4">
                      <p
                        className="text-[clamp(1.5rem,4.4vh,2.25rem)] font-black text-primary-900"
                        id={`answer${index}PointsText`}
                      >
                        {t("number", { count: x.pnt })}
                      </p>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}
        {Array.from({ length: blankSlots }, (_, i) => (
          <div key={`qboard-blank-${i}`} className="tile hidden lg:block" aria-hidden="true">
            <div className="tile-inner">
              <div className="tile-face bg-gradient-to-b from-primary-700 to-primary-900 opacity-50" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
