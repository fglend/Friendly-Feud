import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

// Start the title music quieter than full volume so it sits under the host's voice
const TITLE_MUSIC_VOLUME = 0.35;

export default function TitleMusic() {
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = TITLE_MUSIC_VOLUME;
  }, []);

  return (
    <div className="flex flex-row items-center gap-4">
      <h3 className="text-xl font-semibold text-foreground">{t("Title Music")}</h3>
      <audio controls loop ref={audioRef} id="titleMusicAudio">
        <source src="title.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}
