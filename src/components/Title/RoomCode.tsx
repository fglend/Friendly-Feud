import { useTranslation } from "react-i18next";

interface RoomCodeProps {
  code: string;
}

export default function RoomCode({ code }: RoomCodeProps) {
  const { t } = useTranslation();
  if (!code) return null;

  return (
    <div className="flex flex-row items-center justify-center text-center">
      <div className="glass flex h-fit flex-col items-center gap-3 rounded-3xl px-6 py-5 xl:px-8">
        <p className="text-lg font-semibold text-foreground/80">{t("Room Code")}</p>
        {/* Each letter on its own tile, like the answer board. The plain code stays in the DOM for tests. */}
        <p className="sr-only" id="roomCodeText">
          {code}
        </p>
        <div className="flex gap-2" aria-hidden="true">
          {code.split("").map((letter, i) => (
            <span
              key={`${letter}-${i}`}
              className="letter-tile size-14 font-display text-5xl font-black xl:size-20 xl:text-6xl"
            >
              {letter}
            </span>
          ))}
        </div>
        {process.env.NEXT_PUBLIC_TITLE_URL && (
          <p className="pt-1 text-2xl text-foreground xl:text-3xl">
            {t("Join at")} <span className="font-bold">{process.env.NEXT_PUBLIC_TITLE_URL}</span>
          </p>
        )}
      </div>
    </div>
  );
}
