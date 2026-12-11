import "@/i18n/i18n";
import ThemeSwitcher from "@/components/Admin/ThemeSwitcher";
import { Game, WSEvent } from "@/src/types/game";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import ToolTipIcon from "../../ui/tooltip";
import BuzzerSoundSettings from "./BuzzerSoundSettings";
import FinalRoundTitleChanger from "./FinalRoundTitleChanger";

interface AdminSettingsProps {
  game: Game;
  setGame: Dispatch<SetStateAction<Game | null>>;
  send: (data: WSEvent) => void;
  hostPassword: string;
}

export default function AdminSettings({ game, setGame, send, hostPassword }: AdminSettingsProps) {
  const { t } = useTranslation();
  return (
    <div className="ui-panel">
      <div className="grid items-start gap-6 md:grid-cols-2">
        <ThemeSwitcher game={game} setGame={setGame} send={send} />
        <FinalRoundTitleChanger game={game} setGame={setGame} send={send} />
        <BuzzerSoundSettings game={game} setGame={setGame} send={send} />
        <div className="flex flex-row items-center gap-3">
          <ToolTipIcon message={t("Used when setting up buzzers on an external admin device.")} />
          <p className="text-lg capitalize text-foreground">{t("host password")}:</p>
          <p
            id="hostPassword"
            className="rounded-xl border border-secondary-700/60 bg-secondary-300/80 px-3 py-1.5 font-mono text-lg tracking-wider text-foreground"
          >
            {hostPassword}
          </p>
        </div>
      </div>
    </div>
  );
}
