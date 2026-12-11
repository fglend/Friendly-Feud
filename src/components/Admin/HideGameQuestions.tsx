import { Game, WSEvent } from "@/src/types/game";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";

interface HideGameQuestionsProps {
  game: Game;
  setGame: Dispatch<SetStateAction<Game | null>>;
  send: (data: WSEvent) => void;
}

export default function HideGameQuestions({ game, setGame, send }: HideGameQuestionsProps) {
  const { t } = useTranslation();

  const textContent = game.settings.hide_questions ? t("Show questions") : t("Hide questions");

  return (
    <button
      id="hideQuestionsInput"
      aria-keyshortcuts="A"
      aria-pressed={!game.settings.hide_questions}
      className="ui-btn ui-btn-neutral ui-btn-lg"
      onClick={() => {
        setGame((prevGame) => {
          if (prevGame === null) {
            return prevGame;
          }

          const hideGame = !game.settings.hide_questions;

          const updatedGame = {
            ...prevGame,
            settings: {
              ...prevGame.settings,
              hide_questions: hideGame,
            },
          };

          send({ action: "data", data: updatedGame });

          return updatedGame;
        });
      }}
      type="button"
      disabled={game.is_final_round}
    >
      {textContent}
    </button>
  );
}
