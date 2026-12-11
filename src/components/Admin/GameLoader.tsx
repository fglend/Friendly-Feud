import ToolTipIcon from "@/components/ui/tooltip";
import { ERROR_CODES } from "@/i18n/errorCodes";
import { handleCsvFile, handleJsonFile, isValidFileType } from "@/lib/utils";
import { WSEvent } from "@/src/types";
import { FileUp } from "lucide-react";
import { Dispatch, SetStateAction, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";

interface GameLoaderProps {
  gameSelector: string[];
  send: (data: WSEvent) => void;
  setCsvFileUpload: Dispatch<SetStateAction<File | null>>;
  setCsvFileUploadText: Dispatch<SetStateAction<string>>;
}

const GameLoader = ({ gameSelector, send, setCsvFileUpload, setCsvFileUploadText }: GameLoaderProps) => {
  const [selectedGame, setSelectedGame] = useState("");
  const MAX_SIZE_MB = process.env.NEXT_PUBLIC_MAX_CSV_UPLOAD_SIZE_MB
    ? parseInt(process.env.NEXT_PUBLIC_MAX_CSV_UPLOAD_SIZE_MB, 10) // type safety
    : 2; // default to 2MB
  const { i18n, t } = useTranslation();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  function handleGameUpload() {
    const file = fileInputRef.current?.files?.[0];
    if (!file) {
      console.error("file object in handleGameUpload is undefined");
      return;
    }
    if (file) {
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        console.error("This csv file is too large");
        toast.error(t(ERROR_CODES.CSV_TOO_LARGE));
        return;
      }
    }

    const allowedTypes = {
      json: {
        pattern: /^application\/(json|.*\+json)$/,
        handler: (file: File) =>
          handleJsonFile(file, {
            t,
            send,
          }),
      },
      csv: {
        pattern: /^(text\/csv|application\/(vnd\.ms-excel|csv|x-csv|text-csv))$/,
        handler: (file: File) =>
          handleCsvFile(file, {
            t,
            setCsvFileUpload,
            setCsvFileUploadText,
          }),
      },
    };

    const fileType = isValidFileType(file, allowedTypes);
    if (!fileType || !file) {
      toast.error(t(ERROR_CODES.UNKNOWN_FILE_TYPE));
      return;
    }

    const fileExtension = file.name.toLowerCase().split(".").pop();
    allowedTypes[fileExtension as keyof typeof allowedTypes].handler(file);

    console.debug(file);

    // allow same file to be selected again
    fileInputRef.current!.value = "";
  }
  return (
    <div className="flex flex-col gap-2">
      <span className="ui-label">{t("Load Game")}</span>
      <div className="flex flex-row flex-wrap items-center gap-3">
        {gameSelector.length > 0 ? (
          <select
            id="gameSelector"
            value={selectedGame}
            className="ui-input min-w-64"
            onChange={(e) => {
              setSelectedGame(e.target.value);
              send({
                action: "load_game",
                file: e.target.value,
                lang: i18n.language,
              });
            }}
          >
            <option disabled value="">
              {t("Select question set")}
            </option>
            {gameSelector.map((value, index) => (
              <option key={`set-${index}`} value={value}>
                {value.replace(".json", "")}
              </option>
            ))}
          </select>
        ) : null}
        <div id="gamePickerFileUploadButton">
          <label htmlFor="gamePickerFileUpload" className="ui-btn ui-btn-ghost py-2">
            <ToolTipIcon
              Icon={FileUp}
              size={24}
              cursor="pointer"
              message={`CSV ${t("Expected format")}: ${t("Question")}, ${t("Answer")}, ${t("Points")}, ${t("Answer")}, ${t("Points")} ...`}
            />
            <span className="flex flex-col items-start leading-tight">
              <span className="text-base">{t("upload game")}</span>
              <span className="text-xs font-normal opacity-60">.json, .csv</span>
            </span>
          </label>
          {/* CSV Upload */}
          <input
            className="hidden"
            type="file"
            accept=".json, .csv"
            id="gamePickerFileUpload"
            ref={fileInputRef}
            onChange={handleGameUpload}
          />
        </div>
      </div>
    </div>
  );
};

export default GameLoader;
