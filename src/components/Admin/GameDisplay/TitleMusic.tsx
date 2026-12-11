import { useTranslation } from "react-i18next";

export default function TitleMusic() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-row items-center gap-4">
      <h3 className="text-xl font-semibold text-foreground">{t("Title Music")}</h3>
      <audio controls id="titleMusicAudio">
        <source src="title.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}
