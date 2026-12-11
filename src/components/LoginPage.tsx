import LanguageSwitcher from "@/components/LanguageSwitcher";
import TitleLogo from "@/components/TitleLogo";
import { useTheme } from "next-themes";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import "@/i18n/i18n";
import ThemeSwitcher from "@/components/Admin/ThemeSwitcher";
import HelpButton from "@/components/HelpButton";
import { ERROR_CODES } from "@/i18n/errorCodes";
import { toast } from "sonner";
import { GameTheme } from "../types";

interface LoginPageProps {
  hostRoom: () => void;
  roomCode: string;
  setRoomCode: (code: string) => void;
  playerName: string;
  setPlayerName: (name: string) => void;
  joinRoom: () => void;
}

export default function LoginPage({
  hostRoom,
  roomCode,
  setRoomCode,
  playerName,
  setPlayerName,
  joinRoom,
}: LoginPageProps) {
  const { t } = useTranslation();
  const { theme } = useTheme();
  const [game, setGame] = useState<GameTheme>({ settings: { theme: theme || "default" } });

  const isValidRoomCode = (code: string) => code.length === 4;
  const isValidPlayerName = (name: string) => name.length > 0 && name.length <= 12;

  const handlePlay = () => {
    if (!isValidPlayerName(playerName)) {
      toast.error(t(ERROR_CODES.MISSING_INPUT, { message: t("name") }));
      return;
    }

    if (!isValidRoomCode(roomCode)) {
      toast.error(t("room code is not correct length, should be 4 characters"));
      return;
    }

    joinRoom();
  };

  return (
    <div className="flex min-h-screen w-full flex-col items-center gap-8 p-5 pb-28">
      <div className="flex w-full max-w-3xl flex-col items-center justify-between gap-2 sm:flex-row">
        <LanguageSwitcher />
        <ThemeSwitcher game={game} setGame={setGame} send={() => {}} />
        <HelpButton doc="/help" textSize="text-lg" padding=" px-5 py-2 " />
      </div>
      <div className="w-full max-w-xl">
        <TitleLogo insert="" />
      </div>
      <form
        className="glass flex w-full max-w-md flex-col gap-6 rounded-3xl p-6 sm:p-8"
        onSubmit={(e) => {
          e.preventDefault();
          handlePlay();
        }}
      >
        <label className="flex flex-col gap-2">
          <span className="px-1 text-lg text-foreground">{t("room code")}</span>
          <input
            className="w-full rounded-2xl border-2 border-white/15 bg-secondary-300/80 p-3 text-center font-display text-5xl font-black uppercase tracking-[0.4em] text-foreground placeholder:text-xl placeholder:font-normal placeholder:tracking-normal placeholder:text-secondary-900 focus:border-warning-500 focus:outline-none"
            id="roomCodeInput"
            onChange={(e) => setRoomCode(e.target.value)}
            maxLength={4}
            value={roomCode}
            autoCapitalize="characters"
            autoComplete="off"
            placeholder={t("4 letter room code")}
          ></input>
        </label>

        <label className="flex flex-col gap-2">
          <span className="flex flex-row justify-between px-1 text-lg text-foreground">
            <span>{t("name")}</span>
            <span className="text-secondary-900">{12 - playerName.length}</span>
          </span>
          <input
            className="w-full rounded-2xl border-2 border-white/15 bg-secondary-300/80 p-3 text-2xl uppercase text-foreground placeholder:text-secondary-900 focus:border-warning-500 focus:outline-none"
            id="playerNameInput"
            maxLength={12}
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            autoComplete="off"
            placeholder={t("enter your name")}
          ></input>
        </label>

        <div className="flex flex-row items-stretch gap-3">
          <button
            id="joinRoomButton"
            type="submit"
            className="press grow rounded-2xl bg-gradient-to-b from-warning-300 to-warning-500 p-4 font-display text-3xl font-black uppercase tracking-wide text-primary-900 shadow-[0_10px_30px_-10px_rgba(255,200,61,0.8)]"
          >
            {t("play")}
          </button>
          <button
            id="hostRoomButton"
            type="button"
            className="press rounded-2xl border-2 border-white/25 px-6 font-display text-2xl font-bold uppercase tracking-wide text-foreground"
            onClick={() => {
              hostRoom();
            }}
          >
            {t("host")}
          </button>
        </div>
      </form>
    </div>
  );
}
