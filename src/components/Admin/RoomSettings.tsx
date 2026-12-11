import CreateNewGameButton from "@/components/Admin/CreateNewGameButton";
import GameLoader from "@/components/Admin/GameLoader";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import { WSEvent } from "@/src/types";
import Link from "next/link";
import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import HelpButton from "../HelpButton";

interface RoomSettingsProps {
  room: string;
  gameSelector: string[];
  send: (data: WSEvent) => void;
  setCsvFileUpload: Dispatch<SetStateAction<File | null>>;
  setCsvFileUploadText: Dispatch<SetStateAction<string>>;
  quitGame: (host: boolean) => void;
}

export default function RoomSettings({
  room,
  gameSelector,
  send,
  setCsvFileUpload,
  setCsvFileUploadText,
  quitGame,
}: RoomSettingsProps) {
  const { i18n, t } = useTranslation();
  return (
    <div className="ui-panel flex flex-col gap-6">
      <div className="flex flex-col items-center justify-between gap-5 md:flex-row">
        {/* ROOM CODE TEXT */}
        <div className="flex flex-col items-center md:items-start">
          <span className="ui-label">{t("Room Code")}</span>
          <p id="roomCodeText" className="font-display text-7xl font-black uppercase tracking-[0.2em] text-foreground">
            {room}
          </p>
        </div>
        {/* ADMIN BUTTONS */}
        <div className="flex flex-row flex-wrap items-center justify-center gap-3">
          <Link href="/game" target="_blank" id="openGameWindowButton">
            <button className="ui-btn ui-btn-primary" tabIndex={-1}>
              {t("Open Game Window")}
            </button>
          </Link>
          <CreateNewGameButton />
          <HelpButton doc="/help" textSize="text-lg" />
          <button id="quitButton" className="ui-btn ui-btn-danger-ghost" onClick={() => quitGame(true)}>
            {t("Quit")}
          </button>
        </div>
      </div>
      <div className="flex flex-col items-start justify-between gap-5 border-t border-secondary-700/40 pt-5 md:flex-row md:items-end">
        <LanguageSwitcher
          onChange={(e) => {
            i18n.changeLanguage(e.target.value);
            send({ action: "change_lang", data: e.target.value });
          }}
        />
        <GameLoader
          gameSelector={gameSelector}
          send={send}
          setCsvFileUpload={setCsvFileUpload}
          setCsvFileUploadText={setCsvFileUploadText}
        />
      </div>
    </div>
  );
}
