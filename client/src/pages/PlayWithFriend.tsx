import { useEffect, useRef, useState } from "react";
import { io, Socket } from "socket.io-client";
import { Trophy, Handshake, X } from "lucide-react";
import CodeEditor from "../components/CodeEditor";
import { runPythonTestCase } from "../utils/runPython";
import Button from "../components/ui/Button";
import Input from "../components/ui/Input";
import Card from "../components/ui/Card";
import PageShell from "../components/layout/PageShell";
import PageHeader from "../components/layout/PageHeader";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

type Screen = "lobby" | "waiting" | "countdown" | "battle" | "result";

interface Problem {
  title: string;
  slug: string;
  description: string;
  examples: { input: string; output: string; explanation?: string }[];
  starterCode: string;
  functionName: string;
  testCases: { input: string; expectedOutput: string; isHidden: boolean }[];
}

interface Room {
  code: string;
  hostId: string;
  hostUsername: string;
  guestId: string | null;
  guestUsername: string | null;
  language: string;
  timerMinutes: number;
  problem: Problem;
}

interface BattleResult {
  winner: string | null;
  winnerUsername: string | null;
  reason: string;
  submissions: Record<string, { passedTests: number; totalTests: number; allPassed: boolean }>;
}

interface SubmitResult {
  passedTests: number;
  totalTests: number;
  allPassed: boolean;
}

const LANGUAGE_LABELS: Record<string, string> = {
  python: "Python",
};

const MONACO_LANG: Record<string, string> = {
  python: "python",
};

export default function PlayWithFriend() {
  const socketRef = useRef<Socket | null>(null);

  const [screen, setScreen] = useState<Screen>("lobby");
  const [mode, setMode] = useState<"create" | "join">("create");
  const [timerMinutes, setTimerMinutes] = useState(10);
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [room, setRoom] = useState<Room | null>(null);
  const [isHost, setIsHost] = useState(false);
  const [countdownCount, setCountdownCount] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [code, setCode] = useState("");
  const [submitResult, setSubmitResult] = useState<SubmitResult | null>(null);
  const [runResult, setRunResult] = useState<SubmitResult | null>(null);
  const [runError, setRunError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [opponentStatus, setOpponentStatus] = useState<string>("");
  const [battleResult, setBattleResult] = useState<BattleResult | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pyodideLoading, setPyodideLoading] = useState(false);

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const userId = JSON.parse(localStorage.getItem("user") || "{}")?.id;

  useEffect(() => {
    const token = localStorage.getItem("token");
    const socket = io(API_BASE, { auth: { token } });
    socketRef.current = socket;

    socket.on("guest_joined", ({ guestUsername, room: updatedRoom }) => {
      setRoom(updatedRoom);
      setOpponentStatus(`${guestUsername} joined the room!`);
    });

    socket.on("countdown", ({ count }) => {
      setScreen("countdown");
      setCountdownCount(count);
    });

    socket.on("battle_start", ({ timerMinutes: mins, startedAt }) => {
      setScreen("battle");
      setCountdownCount(null);
      setCode("");
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      const totalSeconds = mins * 60 - elapsed;
      setTimeLeft(totalSeconds);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    });

    socket.on("opponent_submitted", ({ username, passedTests, totalTests }) => {
      setOpponentStatus(`${username} submitted: ${passedTests}/${totalTests} tests passed`);
    });

    socket.on("battle_end", (result: BattleResult) => {
      setBattleResult(result);
      if (timerRef.current) clearInterval(timerRef.current);
      setScreen("result");
    });

    socket.on("opponent_disconnected", ({ username }) => {
      setOpponentStatus(`${username} disconnected`);
      setError(`${username} left the battle.`);
    });

    socket.on("connect_error", (err) => {
      setError(`Connection error: ${err.message}`);
    });

    return () => {
      socket.disconnect();
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const handleCreateRoom = () => {
    if (!socketRef.current) return;
    setLoading(true);
    setError("");
    socketRef.current.emit(
      "create_room",
      { language: "python", timerMinutes },
      (res: { error?: string; room?: Room }) => {
        setLoading(false);
        if (res.error) return setError(res.error);
        setRoom(res.room!);
        setIsHost(true);
        setScreen("waiting");
      }
    );
  };

  const handleJoinRoom = () => {
    if (!socketRef.current || !joinCode.trim()) return;
    setLoading(true);
    setError("");
    socketRef.current.emit("join_room", joinCode.trim().toUpperCase(), (res: { error?: string; room?: Room }) => {
      setLoading(false);
      if (res.error) return setError(res.error);
      setRoom(res.room!);
      setIsHost(false);
      setScreen("waiting");
    });
  };

  const handleStartBattle = () => {
    if (!socketRef.current) return;
    socketRef.current.emit("start_battle", (res: { error?: string }) => {
      if (res?.error) setError(res.error);
    });
  };

  const handleSubmit = async () => {
    if (!socketRef.current || submitting || !room) return;
    setSubmitting(true);
    setSubmitResult(null);
    setSubmitError("");
    setError("");

    try {
      const isFirstLoad = !(window as { pyodide?: unknown }).pyodide;
      if (isFirstLoad) {
        setPyodideLoading(true);
      }

      let passedTests = 0;
      let lastError = "";
      const totalTests = room.problem.testCases?.length || 0;

      for (const testCase of room.problem.testCases || []) {
        const { output, error: pyError } = await runPythonTestCase(
          code,
          room.problem.functionName || "",
          testCase.input
        );

        if (pyError) {
          lastError = pyError;
          continue;
        }

        const parsedOutput = JSON.parse(output);
        const parsedExpected = JSON.parse(testCase.expectedOutput);

        if (JSON.stringify(parsedOutput) === JSON.stringify(parsedExpected)) {
          passedTests++;
        }
      }

      const allPassed = passedTests === totalTests;
      setSubmitResult({ totalTests, passedTests, allPassed });
      setSubmitError(lastError);
      setRunResult(null);

      socketRef.current.emit(
        "battle_submit",
        { passedTests, totalTests, allPassed },
        (res: { error?: string }) => {
          setSubmitting(false);
          if (res.error) setError(res.error);
        }
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
      setSubmitting(false);
    } finally {
      setPyodideLoading(false);
    }
  };

  const handleRun = async () => {
    if (!room || submitting) return;
    setSubmitting(true);
    setRunResult(null);
    setRunError("");
    setError("");

    try {
      const isFirstLoad = !(window as { pyodide?: unknown }).pyodide;
      if (isFirstLoad) {
        setPyodideLoading(true);
      }

      let passedTests = 0;
      let lastError = "";
      const totalTests = room.problem.testCases?.length || 0;

      for (const testCase of room.problem.testCases || []) {
        const { output, error: pyError } = await runPythonTestCase(
          code,
          room.problem.functionName || "",
          testCase.input
        );

        if (pyError) {
          lastError = pyError;
          continue;
        }

        const parsedOutput = JSON.parse(output);
        const parsedExpected = JSON.parse(testCase.expectedOutput);

        if (JSON.stringify(parsedOutput) === JSON.stringify(parsedExpected)) {
          passedTests++;
        }
      }

      const allPassed = passedTests === totalTests;
      setRunResult({ totalTests, passedTests, allPassed });
      setRunError(lastError);
      setSubmitResult(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
      setPyodideLoading(false);
    }
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60)
      .toString()
      .padStart(2, "0");
    const s = (seconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  };

  if (screen === "lobby") {
    return (
      <PageShell width="narrow">
        <PageHeader
          eyebrow="Live match"
          title="Challenge a friend"
          description="Create a room or join with an 8-character code."
        />

        <div className="mb-5 grid grid-cols-2 rounded-md border border-line bg-surface p-1">
          {(["create", "join"] as const).map((m) => (
            <button
              key={m}
              onClick={() => {
                setMode(m);
                setError("");
              }}
              className={`rounded-sm py-2.5 text-sm font-medium transition-colors duration-150 ${
                mode === m ? "bg-canvas text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {m === "create" ? "Create room" : "Join room"}
            </button>
          ))}
        </div>

        {mode === "create" ? (
          <Card>
            <label className="mb-2 block text-sm font-medium text-muted">Timer: {timerMinutes} minutes</label>
            <input
              type="range"
              min={5}
              max={60}
              step={5}
              value={timerMinutes}
              onChange={(e) => setTimerMinutes(Number(e.target.value))}
              className="w-full accent-accent"
            />
            <div className="mt-1 flex justify-between text-xs text-muted">
              <span>5 min</span>
              <span>60 min</span>
            </div>

            {error && (
              <div className="mt-5 rounded-md border border-danger/30 bg-danger/10 p-4 text-sm text-danger" role="alert">
                {error}
              </div>
            )}

            <Button onClick={handleCreateRoom} disabled={loading} loading={loading} className="mt-6 w-full">
              {loading ? "Creating room..." : "Create room"}
            </Button>
          </Card>
        ) : (
          <Card>
            <Input
              label="Room code"
              placeholder="ABCD1234"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
              maxLength={8}
              className="text-center font-mono tracking-[0.3em]"
            />

            {error && (
              <div className="mt-5 rounded-md border border-danger/30 bg-danger/10 p-4 text-sm text-danger" role="alert">
                {error}
              </div>
            )}

            <Button
              onClick={handleJoinRoom}
              disabled={loading || joinCode.length !== 8}
              loading={loading}
              className="mt-6 w-full"
            >
              {loading ? "Joining..." : "Join room"}
            </Button>
          </Card>
        )}
      </PageShell>
    );
  }

  if (screen === "waiting") {
    return (
      <PageShell width="narrow">
        <PageHeader eyebrow="Lobby" title="Battle lobby" description="Share the room code and wait for your opponent." />

        <Card>
          <p className="text-xs font-medium uppercase tracking-wide text-muted">Room code</p>
          <p className="mt-2 font-mono text-3xl font-semibold tracking-[0.28em] text-accent-soft">{room?.code}</p>
          <p className="mt-2 text-xs text-muted">Share this code with your friend</p>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-md border border-line bg-elevated p-3">
              <p className="text-xs text-muted">Language</p>
              <p className="mt-1 font-medium text-fg">{LANGUAGE_LABELS[room?.language || ""] || room?.language}</p>
            </div>
            <div className="rounded-md border border-line bg-elevated p-3">
              <p className="text-xs text-muted">Timer</p>
              <p className="mt-1 font-medium text-fg">{room?.timerMinutes} minutes</p>
            </div>
          </div>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 rounded-md border border-success/20 bg-success/5 p-3">
              <div className="h-2.5 w-2.5 rounded-full bg-success" />
              <span className="text-sm text-fg">{room?.hostUsername} (Host)</span>
            </div>
            <div
              className={`flex items-center gap-3 rounded-md border p-3 ${
                room?.guestUsername ? "border-success/20 bg-success/5" : "border-line bg-elevated"
              }`}
            >
              <div className={`h-2.5 w-2.5 rounded-full ${room?.guestUsername ? "bg-success" : "animate-pulse bg-muted"}`} />
              <span className="text-sm text-muted">{room?.guestUsername || "Waiting for opponent..."}</span>
            </div>
          </div>

          {opponentStatus && <p className="mt-5 text-sm text-accent-soft">{opponentStatus}</p>}

          {error && (
            <div className="mt-5 rounded-md border border-danger/30 bg-danger/10 p-4 text-sm text-danger" role="alert">
              {error}
            </div>
          )}

          {isHost && room?.guestUsername && (
            <Button onClick={handleStartBattle} className="mt-6 w-full">
              Start battle
            </Button>
          )}

          {!isHost && <p className="mt-6 text-sm text-muted">Waiting for the host to start the battle...</p>}
        </Card>
      </PageShell>
    );
  }

  if (screen === "countdown") {
    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-canvas">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-soft">Get ready</p>
          <div
            key={countdownCount}
            className="mt-3 animate-fade-in font-mono text-[clamp(4rem,18vw,8rem)] font-semibold tabular-nums text-fg"
          >
            {countdownCount}
          </div>
        </div>
      </div>
    );
  }

  if (screen === "battle" && room) {
    const timerColor = timeLeft > 60 ? "text-success" : timeLeft > 30 ? "text-warning" : "text-danger";

    return (
      <div className="min-h-[calc(100dvh-4rem)] bg-canvas px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-4 grid grid-cols-1 items-center gap-3 rounded-lg border border-line bg-surface px-5 py-3 sm:grid-cols-3">
            <div className="text-sm text-muted">
              <span className="font-medium text-fg">{room.hostUsername}</span>
              <span className="mx-2 text-line">vs</span>
              <span className="font-medium text-fg">{room.guestUsername}</span>
            </div>
            <div className={`text-center font-mono text-2xl font-semibold tabular-nums ${timerColor}`}>
              {formatTime(timeLeft)}
            </div>
            <div className="text-right text-sm text-muted">{LANGUAGE_LABELS[room.language] || room.language}</div>
          </div>

          {opponentStatus && (
            <div className="mb-4 rounded-md border border-accent/20 bg-accent/5 px-4 py-2 text-sm text-accent-soft">
              {opponentStatus}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card className="p-5">
              <h2 className="font-display text-lg font-semibold tracking-tight text-fg">{room.problem.title}</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted">{room.problem.description}</p>
              {room.problem.examples.length > 0 && (
                <div className="mt-5 space-y-2">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted">Examples</p>
                  {room.problem.examples.slice(0, 2).map((ex, i) => (
                    <div key={i} className="rounded-md bg-elevated p-3 font-mono text-xs">
                      <div>
                        <span className="text-muted">Input: </span>
                        <span className="text-fg">{ex.input}</span>
                      </div>
                      <div>
                        <span className="text-muted">Output: </span>
                        <span className="text-fg">{ex.output}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            <div className="flex flex-col gap-3">
              <div className="overflow-hidden rounded-md border border-line">
                <CodeEditor
                  value={code}
                  onChange={setCode}
                  language={MONACO_LANG[room.language] || "javascript"}
                  height="420px"
                />
              </div>
              <p className="text-xs text-muted">Write a function solution, for example: def twoSum(nums, target):</p>

              {submitResult && (
                <div
                  className={`rounded-md border p-4 ${
                    submitResult.allPassed && !submitError
                      ? "border-success/30 bg-success/10"
                      : "border-danger/30 bg-danger/10"
                  }`}
                >
                  <p className={`font-semibold ${submitResult.allPassed && !submitError ? "text-success" : "text-danger"}`}>
                    {submitResult.allPassed && !submitError ? "All tests passed" : "Some tests failed"}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Passed {submitResult.passedTests} / {submitResult.totalTests} test cases
                  </p>
                  {submitError && (
                    <p className="mt-3 whitespace-pre-wrap font-mono text-xs text-danger">{submitError}</p>
                  )}
                </div>
              )}

              {runResult && (
                <div
                  className={`rounded-md border p-4 ${
                    runResult.allPassed && !runError ? "border-success/30 bg-success/10" : "border-danger/30 bg-danger/10"
                  }`}
                >
                  <p className={`font-semibold ${runResult.allPassed && !runError ? "text-success" : "text-danger"}`}>
                    {runResult.allPassed && !runError ? "All tests passed" : "Some tests failed"}
                  </p>
                  <p className="mt-1 text-sm text-muted">
                    Passed {runResult.passedTests} / {runResult.totalTests} test cases
                  </p>
                  {runError && <p className="mt-3 whitespace-pre-wrap font-mono text-xs text-danger">{runError}</p>}
                </div>
              )}

              {error && (
                <p className="rounded-md border border-danger/30 bg-danger/10 p-3 text-sm text-danger">{error}</p>
              )}

              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={handleRun}
                  disabled={submitting || pyodideLoading}
                  className="flex-1"
                >
                  {pyodideLoading ? "Loading Python..." : submitting ? "Running..." : "Run tests"}
                </Button>
                <Button
                  onClick={handleSubmit}
                  disabled={submitting || pyodideLoading || !!submitResult?.allPassed}
                  className="flex-1"
                >
                  {pyodideLoading
                    ? "Loading Python..."
                    : submitting
                      ? "Submitting..."
                      : submitResult?.allPassed
                        ? "Submitted"
                        : "Submit"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const getAnnouncement = () => {
    if (opponentStatus) return opponentStatus;
    if (battleResult) {
      if (!battleResult.winner) return `Battle ended in a draw. ${battleResult.reason}`;
      const iWon = battleResult.winner === userId;
      if (iWon) return `You won the battle. ${battleResult.reason}`;
      return `${battleResult.winnerUsername} won the battle. ${battleResult.reason}`;
    }
    if (error) return error;
    return "";
  };

  if (screen === "result") {
    const iWon = battleResult?.winner === userId;
    const isDraw = !battleResult?.winner;

    return (
      <div className="flex min-h-[calc(100dvh-4rem)] items-center justify-center bg-canvas px-4">
        <div className="sr-only" aria-live="polite" role="status">
          {getAnnouncement()}
        </div>

        <div className="w-full max-w-md">
          <Card className={isDraw ? "" : iWon ? "border-success/40" : "border-danger/40"}>
            <div className="mb-5 flex justify-center">
              {isDraw ? (
                <Handshake className="h-14 w-14 text-muted" />
              ) : iWon ? (
                <Trophy className="h-14 w-14 text-success" />
              ) : (
                <X className="h-14 w-14 text-danger" />
              )}
            </div>
            <h1
              className={`font-display text-center text-2xl font-semibold tracking-tight ${
                isDraw ? "text-fg" : iWon ? "text-success" : "text-danger"
              }`}
            >
              {isDraw ? "Draw" : iWon ? "You won" : "You lost"}
            </h1>
            {battleResult?.winnerUsername && !isDraw && (
              <p className="mt-2 text-center text-sm text-muted">
                {iWon ? "Congratulations." : `${battleResult.winnerUsername} won`}
              </p>
            )}
            <p className="mt-1 text-center text-sm text-muted">{battleResult?.reason}</p>

            {battleResult?.submissions && room && (
              <div className="mt-6 space-y-2">
                {[
                  { id: room.hostId, username: room.hostUsername },
                  { id: room.guestId, username: room.guestUsername },
                ].map((player) => {
                  const sub = battleResult.submissions[player.id || ""];
                  return (
                    <div
                      key={player.id}
                      className="flex items-center justify-between rounded-md border border-line bg-elevated px-4 py-3"
                    >
                      <span className="text-sm font-medium text-fg">{player.username}</span>
                      <span className="text-sm text-muted">
                        {sub ? `${sub.passedTests}/${sub.totalTests} tests` : "No submission"}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <Button
              onClick={() => {
                setScreen("lobby");
                setRoom(null);
                setBattleResult(null);
                setSubmitResult(null);
                setOpponentStatus("");
                setError("");
                setCode("");
              }}
              className="mt-6 w-full"
            >
              Play again
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}
