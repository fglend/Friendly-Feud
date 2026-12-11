interface TeamProps {
  team: string;
  players: string[];
}

export default function Team({ team, players }: TeamProps) {
  return (
    <div className="glass flex h-full flex-col overflow-hidden rounded-3xl text-center">
      <p
        className="px-3 pb-2 pt-4 font-display text-4xl font-extrabold uppercase tracking-wide text-foreground"
        id="team-name"
      >
        {team}
      </p>
      <div className="relative min-h-0 flex-1">
        <div className="absolute inset-0 overflow-y-auto">
          <div className="flex flex-row flex-wrap justify-center gap-2 px-3 pb-3">
            {players.map((m, index) => (
              <div key={`${m}-${index}`} className="w-24 rounded-full bg-primary-500/80 px-3 py-1.5 xl:w-32">
                <p className="truncate font-bold text-white">{m}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
