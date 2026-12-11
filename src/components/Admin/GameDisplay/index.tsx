import FinalRoundButtonControls from "@/components/Admin/GameDisplay/FinalRoundButtonControls";
import FinalRoundPointTotals from "@/components/Admin/GameDisplay/FinalRoundPointTotals";
import TeamControls from "@/components/Admin/GameDisplay/TeamControls";
import TitleMusic from "@/components/Admin/GameDisplay/TitleMusic";
import { ADMIN_SHORTCUTS, useAdminShortcuts } from "@/components/Admin/GameDisplay/useAdminShortcuts";
import HideGameQuestions from "@/components/Admin/HideGameQuestions";
import Players from "@/components/Admin/Players";
import BuzzerTable from "@/components/BuzzerTable";
import { getTeamDisplayName } from "@/src/lib/utils";
import { Game, WSEvent } from "@/src/types/game";
import Image from "next/image";
import { Dispatch, RefObject, SetStateAction } from "react";
import { useTranslation } from "react-i18next";

interface GameDisplayProps {
  ws: RefObject<WebSocket>;
  setGame: Dispatch<SetStateAction<Game | null>>;
  game: Game;
  room: string;
  send: (data: WSEvent) => void;
  setPointsGiven: Dispatch<SetStateAction<{ state: boolean; color: string; textColor: string }>>;
  pointsGiven: { state: boolean; color: string; textColor: string };
  timerStarted: boolean;
  timerCompleted: boolean;
  setTimerStarted: (timerStarted: boolean) => void;
  setTimerCompleted: (timerCompleted: boolean) => void;
}

export default function GameDisplay({
  ws,
  setGame,
  game,
  room,
  send,
  setPointsGiven,
  pointsGiven,
  timerStarted,
  timerCompleted,
  setTimerStarted,
  setTimerCompleted,
}: GameDisplayProps) {
  const { t } = useTranslation();
  useAdminShortcuts();

  if (game.rounds == null) {
    {
      /* SHOW ERRORS TO ADMIN */
    }
    return <p className="py-20 text-center text-2xl text-secondary-900">[{t("Please load a game")}]</p>;
  }

  let current_screen;
  if (game.title) {
    current_screen = t("title");
  } else if (!game.is_final_round) {
    current_screen = `${t("round")} ${t("number", {
      count: game.round + 1,
    })}`;
  } else if (!game.is_final_second) {
    current_screen = `${t("Final Round")} ${t("number", { count: 1 })}`;
  } else {
    current_screen = `${t("Final Round")} ${t("number", { count: 2 })}`;
  }

  // var put it into function scope
  const current_round = game.rounds[game.round];
  console.debug("Current round:", current_round);

  return (
    <div className="flex flex-col gap-6">
      <div className="ui-panel flex flex-col gap-5">
        <div className="flex flex-row flex-wrap items-center justify-between gap-4">
          <TitleMusic buzzCount={game.buzzed?.length ?? 0} />
          {/* CURRENT SCREEN TEXT */}
          <p
            id="currentScreenText"
            className="rounded-full border border-warning-500/60 bg-warning-500/15 px-5 py-2 text-center text-xl font-semibold text-foreground"
          >
            {" "}
            {t("Current Screen")}: {current_screen}
          </p>
        </div>

        {/* KEYBOARD SHORTCUTS LEGEND */}
        <div
          id="adminShortcutsLegend"
          className="flex flex-row flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-secondary-900"
        >
          {[
            [0, `${t("Show questions")} / ${t("Hide questions")}`],
            [1, t("Start Round 1")],
            [2, t("Next Round")],
            [3, t("mistake")],
            [4, `${getTeamDisplayName(game.teams[0].name, 0, t)}: ${t("Gets Points")}`],
            [5, `${getTeamDisplayName(game.teams[1].name, 1, t)}: ${t("Gets Points")}`],
            [6, t("Clear Buzzers")],
          ].map(([i, label]) => (
            <span key={`shortcut-${i}`} className="flex items-center gap-1.5">
              <kbd className="rounded-md border border-secondary-700 bg-secondary-300 px-2 py-0.5 font-mono text-foreground">
                {ADMIN_SHORTCUTS[i as number].label}
              </kbd>
              {label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {/* TITLE SCREEN BUTTON */}
          <button
            id="titleCardButton"
            aria-pressed={game.title}
            className="ui-btn ui-btn-neutral ui-btn-lg"
            onClick={() => {
              game.title = true;
              game.round = 0;
              game.is_final_round = false;
              game.is_final_second = false;
              // @ts-expect-error: need a better way to update these values
              setGame((prv) => ({ ...prv }));
              send({ action: "data", data: game });
            }}
          >
            {t("Title Card")}
          </button>

          <HideGameQuestions game={game} setGame={setGame} send={send} />

          {/* FINAL ROUND BUTTON */}
          {game.final_round ? (
            <button
              id="finalRoundButton"
              aria-pressed={game.is_final_round}
              className="ui-btn ui-btn-neutral ui-btn-lg"
              onClick={() => {
                game.title = false;
                game.is_final_round = true;
                game.is_final_second = false;
                // @ts-expect-error: need a better way to update these values
                setGame((prv) => ({ ...prv }));
                send({ action: "data", data: game });
                send({
                  action: "set_timer",
                  data: game.final_round_timers[0],
                });
              }}
            >
              {t("Final Round")}
            </button>
          ) : null}

          {/* ROUND SELECTOR */}
          <select
            className="ui-input min-h-20 rounded-[20px] text-xl font-semibold"
            id="roundSelector"
            value={game.round}
            onChange={(e) => {
              game.round = parseInt(e.target.value);
              game.is_final_round = false;
              game.is_final_second = false;
              game.teams[0].mistakes = 0;
              game.teams[1].mistakes = 0;
              game.title = false;
              // @ts-expect-error: need a better way to update these values
              setGame((prv) => ({ ...prv }));
              setPointsGiven({
                state: false,
                color: "bg-success-500",
                textColor: "text-foreground",
              });
              send({ action: "data", data: game });
            }}
          >
            {game.rounds.map((key, index) => (
              <option value={index} key={`round-select-${index}`}>
                {t("round")} {t("number", { count: index + 1 })}
              </option>
            ))}
          </select>
        </div>
        {/* START ROUND 1 BUTTON */}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <button
            id="startRoundOneButton"
            aria-keyshortcuts="S"
            className="ui-btn ui-btn-primary ui-btn-lg"
            onClick={() => {
              game.title = false;
              game.is_final_round = false;
              game.is_final_second = false;
              game.round = 0;
              // @ts-expect-error: need a better way to update these values
              setGame((prv) => ({
                ...prv,
              }));
              setPointsGiven({
                state: false,
                color: "bg-success-500",
                textColor: "text-foreground",
              });
              send({ action: "data", data: game });
            }}
          >
            {t("Start Round 1")}
          </button>

          {/* NEXT ROUND BUTTON */}
          <button
            className="ui-btn ui-btn-primary ui-btn-lg"
            id="nextRoundButton"
            aria-keyshortcuts="N"
            onClick={() => {
              game.title = false;
              game.is_final_round = false;
              game.is_final_second = false;
              game.teams[0].mistakes = 0;
              game.teams[1].mistakes = 0;
              if (game.round < game.rounds.length - 1) {
                game.round = game.round + 1;
              }
              // @ts-expect-error: need a better way to update these values
              setGame((prv) => ({ ...prv }));
              setPointsGiven({
                state: false,
                color: "bg-success-500",
                textColor: "text-foreground",
              });
              console.debug(game.round);
              send({ action: "data", data: game });
            }}
          >
            {t("Next Round")}
          </button>
          <button
            id="showMistakeButton"
            aria-keyshortcuts="X"
            className="ui-btn ui-btn-neutral ui-btn-lg"
            onClick={() => {
              send({ action: "show_mistake" });
            }}
          >
            <Image
              width={150}
              height={150}
              className="h-12 w-auto drop-shadow"
              style={{ objectFit: "contain" }}
              src="/x.svg"
              alt="Show Mistake"
            />
          </button>
          <button
            id="resetMistakesButton"
            className="ui-btn ui-btn-ghost ui-btn-lg"
            onClick={() => {
              for (const team in game.teams) {
                game.teams[team].mistakes = 0;
              }
              // @ts-expect-error: need a better way to update these values
              setGame((prv) => ({ ...prv }));
              send({ action: "data", data: game });
            }}
          >
            {t("Reset Mistakes")}
          </button>
        </div>

        {/* GETS POINTS MISTAKE */}
        <div className="grid grid-flow-col grid-rows-2 gap-3">
          <TeamControls
            game={game}
            setGame={setGame}
            team={0}
            send={send}
            setPointsGiven={setPointsGiven}
            pointsGiven={pointsGiven}
          />
          <TeamControls
            game={game}
            setGame={setGame}
            send={send}
            team={1}
            setPointsGiven={setPointsGiven}
            pointsGiven={pointsGiven}
          />
        </div>
      </div>

      {/* IS NOT THE FINAL ROUND */}
      {!game.is_final_round ? (
        // GAME BOARD CONTROLS
        <div className="flex flex-col gap-6">
          <div className="ui-panel flex flex-col gap-4">
            {/* QUESTION */}
            <p id="currentRoundQuestionText" className="font-display text-4xl font-bold tracking-wide text-foreground">
              {current_round.question}
            </p>
            {/* POINT TRACKER */}
            <div className="flex flex-row items-center justify-between gap-5 rounded-2xl border border-secondary-700/50 bg-secondary-300/60 px-4 py-2">
              <div className="flex flex-row items-center space-x-5">
                <h3 id="pointsText" className="text-xl  text-foreground">
                  {t("Points")}:{" "}
                </h3>
                <h3 id="pointsNumberText" className="grow font-display text-4xl font-black text-warning-500">
                  {t("number", { count: game.point_tracker[game.round] })}
                </h3>
              </div>
              <div className="flex flex-row items-center space-x-2">
                <h3 id="multiplierText" className="text-xl text-foreground">
                  {t("multiplier")}:{" "}
                </h3>
                <h3 className="text-2xl text-foreground">x</h3>
                <input
                  type="number"
                  id="multiplierInput"
                  min="1"
                  className="ui-input w-24 text-center"
                  value={current_round.multiply}
                  placeholder={t("multiplier")}
                  onChange={(e) => {
                    let value = parseInt(e.target.value);
                    if (value === 0) {
                      value = 1;
                    }
                    current_round.multiply = value;
                    // @ts-expect-error: need a better way to update these values
                    setGame((prv) => ({ ...prv }));
                    send({ action: "data", data: game });
                  }}
                />
              </div>
            </div>

            {/* GAME BOARD BUTTONS */}
            <div className="grid grid-flow-col grid-rows-4 gap-3">
              {current_round.answers.map((x, index) => (
                <div key={`answer-${index}`} className="text-xl font-bold uppercase">
                  <button
                    aria-pressed={x.trig}
                    className={`ui-btn ui-btn-lg w-full justify-between font-display text-2xl tracking-wide ${
                      x.trig ? "ui-btn-neutral opacity-60" : "ui-btn-primary"
                    }`}
                    id={`question${index}Button`}
                    onClick={() => {
                      x.trig = !x.trig;
                      // @ts-expect-error: need a better way to update these values
                      setGame((prv) => ({ ...prv }));

                      if (x.trig) {
                        game.point_tracker[game.round] =
                          game.point_tracker[game.round] + x.pnt * current_round.multiply;
                        // @ts-expect-error: need a better way to update these values
                        setGame((prv) => ({ ...prv }));
                        send({ action: "reveal" });
                      } else {
                        game.point_tracker[game.round] =
                          game.point_tracker[game.round] - x.pnt * current_round.multiply;
                        if (game.point_tracker[game.round] < 0) {
                          game.point_tracker[game.round] = 0;
                        }
                        // @ts-expect-error: need a better way to update these values
                        setGame((prv) => ({ ...prv }));
                      }
                      send({ action: "data", data: game });
                    }}
                  >
                    <div className="grow text-left">{x.ans}</div>
                    <div id={`answer${index}PointsText`} className="rounded-lg bg-black/20 px-3 py-1 font-black">
                      {t("number", { count: x.pnt })}
                    </div>
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* BUZZERS AND PLAYERS */}
          <div className="grid gap-6 md:grid-cols-2">
            <div className="ui-panel flex flex-col gap-3">
              <h2 className="text-xl font-semibold capitalize text-foreground">{t("Buzzer Order")}</h2>
              <div className="h-48 overflow-y-auto text-center">
                <div className="flex h-full  flex-col justify-between space-y-2">
                  <div className="">
                    {game.buzzed.length > 0 ? (
                      <div className="flex flex-row items-center space-x-5">
                        {/* active clear buzzers button */}
                        <button
                          id="clearBuzzersButton"
                          aria-keyshortcuts="C"
                          className="ui-btn ui-btn-danger py-2"
                          onClick={() => {
                            send({ action: "clearbuzzers" });
                          }}
                        >
                          {t("Clear Buzzers")}
                        </button>
                        <p className="text-secondary-900">{t("Changing rounds also clears buzzers")}</p>
                      </div>
                    ) : (
                      <div className="flex flex-row items-center space-x-5">
                        {/* disabled clear buzzers button */}
                        <button id="clearBuzzersButtonDisabled" className="ui-btn ui-btn-neutral py-2" disabled>
                          {t("Clear Buzzers")}
                        </button>
                        <p className="text-secondary-900">{t("Changing rounds also clears buzzers")}</p>
                      </div>
                    )}
                  </div>
                  <div className="grow border-t border-secondary-700/40 pt-2">
                    <BuzzerTable game={game} />
                  </div>
                </div>
              </div>
            </div>
            <div className="ui-panel flex flex-col gap-3">
              <h2 className="text-xl font-semibold capitalize text-foreground">{t("players")}</h2>
              <Players game={game} setGame={setGame} ws={ws} room={room} />
            </div>
          </div>
        </div>
      ) : (
        // FINAL ROUND
        <div className="flex flex-col gap-6">
          <div className="ui-panel">
            <Players game={game} setGame={setGame} ws={ws} room={room} />
          </div>
          <div className="ui-panel flex flex-col gap-4">
            {/* FINAL ROUND TEXT */}
            <h2 id="finalRoundNumberText" className="text-center font-display text-6xl font-black text-foreground">
              {t("Final Round")} {t("number", { count: game.is_final_second ? 2 : 1 })}
            </h2>
            <div className="flex flex-row flex-wrap items-center justify-evenly gap-4 border-t border-secondary-700/40 pt-4">
              {/* START FINAL ROUND 2 */}
              {!game.is_final_second ? (
                <button
                  id="startFinalRound2Button"
                  className="ui-btn ui-btn-neutral ui-btn-lg"
                  disabled={timerStarted}
                  onClick={() => {
                    console.debug(game);
                    game.is_final_second = true;
                    game.hide_first_round = true;
                    // @ts-expect-error: need a better way to update these values
                    setGame((prv) => ({ ...prv }));
                    send({ action: "data", data: game });
                    send({
                      action: "set_timer",
                      data: game.final_round_timers[1],
                    });
                    setTimerCompleted(false);
                  }}
                >
                  {t("start")} {t("Final Round")} {t("number", { count: 2 })}
                </button>
              ) : (
                <div className="flex flex-row flex-wrap items-center justify-evenly gap-4">
                  {/* GO BACK TO FINAL ROUND 1 */}
                  <button
                    id="backToRound1FinalButton"
                    className="ui-btn ui-btn-neutral ui-btn-lg"
                    disabled={timerStarted}
                    onClick={() => {
                      game.is_final_round = true;
                      game.hide_first_round = false;
                      game.is_final_second = false;
                      // @ts-expect-error: need a better way to update these values
                      setGame((prv) => ({ ...prv }));
                      send({ action: "data", data: game });
                      send({
                        action: "set_timer",
                        data: game.final_round_timers[0],
                      });
                    }}
                  >
                    {t("Back To")} {t("Final Round")} {t("number", { count: 1 })}
                  </button>
                  {game.is_final_second ? (
                    <div>
                      {/* REVEAL FIRST ROUND ANSWERS */}
                      {game.hide_first_round ? (
                        <button
                          id="revealFirstRoundFinalButton"
                          className="ui-btn ui-btn-neutral ui-btn-lg"
                          onClick={() => {
                            game.hide_first_round = false;
                            // @ts-expect-error: need a better way to update these values
                            setGame((prv) => ({ ...prv }));
                            send({ action: "data", data: game });
                          }}
                        >
                          {t("Reveal First Round Answers")}
                        </button>
                      ) : (
                        // HIDE FIRST ROUND ANSWERS
                        <button
                          id="hideFirstRoundAnswersButton"
                          className="ui-btn ui-btn-neutral ui-btn-lg"
                          onClick={() => {
                            game.hide_first_round = true;
                            // @ts-expect-error: need a better way to update these values
                            setGame((prv) => ({ ...prv }));
                            send({ action: "data", data: game });
                          }}
                        >
                          {t("Hide First Round Answers")}
                        </button>
                      )}
                    </div>
                  ) : null}
                </div>
              )}
              <div className="flex gap-2">
                {!timerStarted ? (
                  /* START TIMER */
                  <button
                    id="startTimerButton"
                    className="ui-btn ui-btn-success ui-btn-lg"
                    disabled={timerCompleted}
                    onClick={() => {
                      if (game.is_final_second) {
                        send({
                          action: "start_timer",
                          data: game.final_round_timers[1],
                        });
                      } else {
                        send({
                          action: "start_timer",
                          data: game.final_round_timers[0],
                        });
                      }
                      setTimerStarted(true);
                      setTimerCompleted(false);
                    }}
                  >
                    {t("Start Timer")}
                  </button>
                ) : (
                  /* STOP TIMER */
                  <button
                    id="stopTimerButton"
                    className="ui-btn ui-btn-neutral ui-btn-lg"
                    onClick={() => {
                      send({ action: "stop_timer" });
                      setTimerStarted(false);
                    }}
                  >
                    {t("Stop Timer")}
                  </button>
                )}
                <button
                  className="ui-btn ui-btn-ghost ui-btn-lg"
                  disabled={timerStarted}
                  id="resetTimerButton"
                  onClick={() => {
                    if (!timerStarted) {
                      if (game.is_final_second) {
                        send({
                          action: "set_timer",
                          data: game.final_round_timers[1],
                        });
                      } else {
                        send({
                          action: "set_timer",
                          data: game.final_round_timers[0],
                        });
                      }
                    }
                    setTimerCompleted(false);
                  }}
                >
                  {t("Reset Timer")}
                </button>
              </div>
            </div>
            <FinalRoundPointTotals game={game} />
            {/* FINAL ROUND QUESTIONS AND ANSWERS */}
            <FinalRoundButtonControls game={game} setGame={setGame} send={send} />
          </div>
        </div>
      )}
    </div>
  );
}
