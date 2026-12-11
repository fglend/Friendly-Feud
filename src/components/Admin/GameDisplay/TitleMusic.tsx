import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";

// Start the title music quieter than full volume so it sits under the host's voice
const TITLE_MUSIC_VOLUME = 0.35;
const PAUSE_FADE_MS = 400;

interface TitleMusicProps {
  // Number of players who have buzzed in this round; the music pauses when the first one does
  buzzCount: number;
}

export default function TitleMusic({ buzzCount }: TitleMusicProps) {
  const { t } = useTranslation();
  const audioRef = useRef<HTMLAudioElement>(null);
  const previousBuzzCount = useRef(buzzCount);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = TITLE_MUSIC_VOLUME;
  }, []);

  // Pause (with a short fade) when someone buzzes in
  useEffect(() => {
    const audio = audioRef.current;
    const firstBuzz = previousBuzzCount.current === 0 && buzzCount > 0;
    previousBuzzCount.current = buzzCount;
    if (!audio || !firstBuzz || audio.paused) return;

    const startVolume = audio.volume;
    const steps = 8;
    let step = 0;
    const fade = window.setInterval(() => {
      step++;
      audio.volume = Math.max(0, startVolume * (1 - step / steps));
      if (step >= steps) {
        window.clearInterval(fade);
        audio.pause();
        audio.volume = startVolume; // ready at the same level when the host presses play again
      }
    }, PAUSE_FADE_MS / steps);
    return () => {
      // A second buzz during the fade: finish the pause right away
      window.clearInterval(fade);
      if (step < steps) {
        audio.pause();
        audio.volume = startVolume;
      }
    };
  }, [buzzCount]);

  return (
    <div className="flex flex-row items-center gap-4">
      <h3 className="text-xl font-semibold text-foreground">{t("Title Music")}</h3>
      <audio controls loop ref={audioRef} id="titleMusicAudio">
        <source src="title.mp3" type="audio/mpeg" />
      </audio>
    </div>
  );
}
