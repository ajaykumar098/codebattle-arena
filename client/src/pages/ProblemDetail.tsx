import { useEffect, useState } from "react";
import { useParams, useLocation, useNavigate, Link } from "react-router-dom";
import { Check, X, ChevronUp, ChevronDown, ArrowLeft } from "lucide-react";
import CodeEditor from "../components/CodeEditor";
import { runPythonTestCase } from "../utils/runPython";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import Card from "../components/ui/Card";

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

interface Example {
  input: string;
  output: string;
  explanation?: string;
}

interface Problem {
  _id: string;
  title: string;
  slug: string;
  description: string;
  difficulty: "Easy" | "Medium" | "Hard";
  tags: string[];
  examples: Example[];
  starterCode: string;
  functionName: string;
  testCases: { input: string; expectedOutput: string; isHidden: boolean }[];
}

interface RunState {
  runProblems: { slug: string; title: string; difficulty: string }[];
  runIndex: number;
}

interface SubmitResult {
  totalTests: number;
  passedTests: number;
  allPassed: boolean;
  xpAwarded: number | null;
}

export default function ProblemDetail() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const navigate = useNavigate();

  const runState = location.state as RunState | null;
  const isInRun = !!(runState?.runProblems && runState.runProblems.length > 0);
  const runIndex = runState?.runIndex ?? 0;
  const runProblems = runState?.runProblems ?? [];

  const [problem, setProblem] = useState<Problem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [code, setCode] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [pyodideLoading, setPyodideLoading] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [activeTab, setActiveTab] = useState("problem");
  const [consoleOpen, setConsoleOpen] = useState(false);
  const [userClosedConsole, setUserClosedConsole] = useState(false);

  useEffect(() => {
    const loadProblem = async () => {
      setLoading(true);
      setError("");
      setSubmitError("");
      setResult(null);

      try {
        const res = await fetch(`${API_BASE}/api/problems/${slug}`);
        if (!res.ok) throw new Error("Problem not found");
        const data = await res.json();
        setProblem(data);
        setCode("");
      } catch (err) {
        setError(err instanceof Error ? err.message : "Problem not found");
      } finally {
        setLoading(false);
      }
    };

    loadProblem();
  }, [slug]);

  const handleSubmit = async () => {
    if (!problem) return;
    setSubmitting(true);
    setResult(null);
    setError("");
    setSubmitError("");

    try {
      const isFirstLoad = !(window as { pyodide?: unknown }).pyodide;
      if (isFirstLoad) {
        setPyodideLoading(true);
      }

      let passedTests = 0;
      const totalTests = problem.testCases.length;
      let lastError = "";

      for (const testCase of problem.testCases) {
        const { output, error: pyError } = await runPythonTestCase(code, problem.functionName, testCase.input);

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
      let xpAwarded = null;

      if (allPassed) {
        try {
          const token = localStorage.getItem("token");
          const completeRes = await fetch(`${API_BASE}/api/problems/${problem.slug}/complete`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ allPassed, passedTests, totalTests }),
          });
          const completeData = await completeRes.json();
          xpAwarded = completeData.xpAwarded || null;
        } catch (xpErr) {
          console.error("Failed to save XP:", xpErr);
        }
      }

      setResult({ totalTests, passedTests, allPassed, xpAwarded });
      setSubmitError(lastError);
      setActiveTab("output");
      if (!userClosedConsole) {
        setConsoleOpen(true);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
      setPyodideLoading(false);
    }
  };

  const getAnnouncement = () => {
    if (!result) return "";
    if (result.allPassed && !submitError) {
      return `Accepted, ${result.passedTests} of ${result.totalTests} tests passed`;
    }
    if (submitError) {
      return `Wrong answer, ${result.passedTests} of ${result.totalTests} tests passed`;
    }
    return `${result.passedTests} of ${result.totalTests} tests passed`;
  };

  const goToNext = () => {
    const nextIndex = runIndex + 1;
    if (nextIndex < runProblems.length) {
      navigate(`/problems/${runProblems[nextIndex].slug}`, {
        state: { runProblems, runIndex: nextIndex },
      });
    } else {
      navigate("/coding");
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] bg-canvas p-8">
        <div className="mx-auto max-w-6xl space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 rounded-lg border border-line bg-surface" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] bg-canvas p-8">
        <div className="mx-auto max-w-6xl rounded-lg border border-danger/30 bg-danger/10 p-6 text-danger">
          {error || "Problem not found"}
        </div>
      </div>
    );
  }

  const ProblemPanel = () => (
    <div className="space-y-5">
      {isInRun && (
        <div className="flex items-center justify-between rounded-md border border-line bg-surface px-4 py-3">
          <div className="flex gap-2">
            {runProblems.map((p, i) => (
              <span
                key={p.slug}
                className={`h-2 w-2 rounded-full ${
                  i < runIndex ? "bg-success" : i === runIndex ? "bg-accent" : "bg-line"
                }`}
              />
            ))}
          </div>
          <span className="font-mono text-xs text-muted">
            Problem {runIndex + 1} of {runProblems.length}
          </span>
        </div>
      )}

      {!isInRun && (
        <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-accent-soft hover:text-accent">
          <ArrowLeft className="h-4 w-4" />
          Back to problems
        </Link>
      )}

      <div className="flex items-start justify-between gap-4">
        <h1 className="font-display text-xl font-semibold tracking-tight text-fg sm:text-2xl">{problem.title}</h1>
        <Badge variant={problem.difficulty.toLowerCase() as "easy" | "medium" | "hard"}>{problem.difficulty}</Badge>
      </div>

      {problem.tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {problem.tags.map((tag) => (
            <span key={tag} className="rounded-sm bg-elevated px-2 py-1 text-xs text-muted">
              {tag}
            </span>
          ))}
        </div>
      )}

      <Card className="p-5">
        <p className="whitespace-pre-line text-sm leading-7 text-fg/90">{problem.description}</p>
      </Card>

      {problem.examples.length > 0 && (
        <div>
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-muted">Examples</h2>
          <div className="space-y-3">
            {problem.examples.map((ex, i) => (
              <div key={i} className="rounded-md border border-line bg-elevated p-4 font-mono text-sm">
                <div>
                  <span className="text-muted">Input: </span>
                  <span className="text-fg">{ex.input}</span>
                </div>
                <div>
                  <span className="text-muted">Output: </span>
                  <span className="text-fg">{ex.output}</span>
                </div>
                {ex.explanation && <div className="mt-2 text-muted">Explanation: {ex.explanation}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const CodePanel = () => (
    <div className="flex h-full min-h-0 flex-col">
      <div className="mb-3 flex shrink-0 items-center justify-between">
        <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Your solution</h2>
        <Badge variant="accent">Python</Badge>
      </div>
      <div className="min-h-0 flex-1 overflow-hidden rounded-md border border-line">
        <CodeEditor
          value={code}
          onChange={setCode}
          language="python"
          height="100%"
          options={{ automaticLayout: true }}
        />
      </div>
      <div className="mt-3 flex shrink-0 items-start justify-between gap-4">
        <p className="text-xs leading-5 text-muted">
          Submit records your solution.
          <br />
          Press Esc then Tab to leave the editor.
        </p>
        <Button
          onClick={handleSubmit}
          disabled={submitting || pyodideLoading}
          loading={submitting || pyodideLoading}
          className="shrink-0"
        >
          {pyodideLoading ? "Loading Python..." : submitting ? "Submitting..." : "Submit"}
        </Button>
      </div>
    </div>
  );

  const OutputPanel = () => (
    <div className="space-y-4">
      {result ? (
        <Card className={result.allPassed && !submitError ? "border-success/40" : "border-danger/40"}>
          <div className="mb-2 flex items-center gap-2">
            {result.allPassed && !submitError ? (
              <Check className="h-5 w-5 text-success" />
            ) : (
              <X className="h-5 w-5 text-danger" />
            )}
            <p className={`font-semibold ${result.allPassed && !submitError ? "text-success" : "text-danger"}`}>
              {result.allPassed && !submitError ? "All tests passed" : "Some tests failed"}
            </p>
          </div>
          <p className="text-sm text-muted">
            Passed {result.passedTests} / {result.totalTests} test cases
          </p>
          {submitError && (
            <div className="mt-3 rounded-md border border-danger/30 bg-danger/10 p-3">
              <p className="mb-1 text-xs font-semibold text-danger">Error</p>
              <p className="whitespace-pre-wrap font-mono text-xs text-danger">{submitError}</p>
            </div>
          )}
          {result.xpAwarded != null && (
            <p className="mt-2 text-sm text-accent-soft">XP awarded — total XP is now {result.xpAwarded}</p>
          )}
          {isInRun && (
            <Button onClick={goToNext} className="mt-4">
              {runIndex + 1 < runProblems.length ? "Next problem" : "Finish run"}
            </Button>
          )}
        </Card>
      ) : (
        <Card>
          <p className="text-sm text-muted">Submit your solution to see results.</p>
        </Card>
      )}
    </div>
  );

  const tabClass = (id: string) =>
    `px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
      activeTab === id ? "border-accent text-fg" : "border-transparent text-muted hover:text-fg"
    }`;

  return (
    <div className="h-[calc(100dvh-4rem)] overflow-hidden bg-canvas">
      <div className="sr-only" aria-live="polite" role="status">
        {getAnnouncement()}
      </div>

      <div className="hidden h-full md:block">
        <div className="grid h-full grid-cols-12">
          <div className="col-span-5 min-h-0 overflow-y-auto border-r border-line p-6">{ProblemPanel()}</div>

          <div className="col-span-7 flex min-h-0 flex-col">
            <div className="min-h-0 flex-1 p-6">{CodePanel()}</div>

            {consoleOpen && (
              <div className="shrink-0 border-t border-line p-6" style={{ height: "35%" }} id="results-console">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Results</h2>
                  <button
                    onClick={() => {
                      setConsoleOpen(false);
                      setUserClosedConsole(true);
                    }}
                    className="flex items-center gap-1 text-xs text-muted hover:text-fg"
                    aria-expanded="true"
                    aria-controls="results-console"
                  >
                    <ChevronUp className="h-4 w-4" />
                    Close
                  </button>
                </div>
                <div className="overflow-y-auto" style={{ maxHeight: "calc(100% - 40px)" }}>
                  {OutputPanel()}
                </div>
              </div>
            )}

            {!consoleOpen && (
              <div className="shrink-0 border-t border-line p-2">
                <button
                  onClick={() => setConsoleOpen(true)}
                  className="flex w-full items-center justify-center gap-1 py-2 text-xs text-muted hover:text-fg"
                  aria-expanded="false"
                  aria-controls="results-console"
                >
                  <ChevronDown className="h-4 w-4" />
                  Results
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="h-[calc(100dvh-7.5rem)] pb-20 md:hidden">
        <div className="sticky top-0 z-10 flex border-b border-line bg-canvas" role="tablist">
          <button onClick={() => setActiveTab("problem")} className={tabClass("problem")} role="tab" aria-selected={activeTab === "problem"}>
            Problem
          </button>
          <button onClick={() => setActiveTab("code")} className={tabClass("code")} role="tab" aria-selected={activeTab === "code"}>
            Code
          </button>
          <button onClick={() => setActiveTab("output")} className={tabClass("output")} role="tab" aria-selected={activeTab === "output"}>
            Output
          </button>
        </div>

        <div className="h-full">
          {activeTab === "problem" && (
            <div className="h-full overflow-y-auto p-4" role="tabpanel">
              {ProblemPanel()}
            </div>
          )}

          {activeTab === "code" && (
            <div className="flex h-full min-h-0 flex-col p-4" role="tabpanel">
              <div className="mb-2 flex shrink-0 items-center justify-between">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-muted">Your solution</h2>
                <Badge variant="accent">Python</Badge>
              </div>
              <div
                className="min-h-0 flex-1 overflow-hidden rounded-md border border-line"
                style={{ height: "calc(100dvh - 280px)" }}
              >
                <CodeEditor
                  value={code}
                  onChange={setCode}
                  language="python"
                  height="100%"
                  options={{ automaticLayout: true }}
                />
              </div>
              <p className="mt-2 shrink-0 text-xs text-muted">Press Esc then Tab to leave the editor.</p>
            </div>
          )}

          {activeTab === "output" && (
            <div className="h-full overflow-y-auto p-4" role="tabpanel" aria-live="polite">
              {OutputPanel()}
            </div>
          )}
        </div>

        <div
          className="fixed right-0 bottom-0 left-0 flex gap-2 border-t border-line bg-surface p-4 md:hidden"
          style={{ paddingBottom: "max(16px, env(safe-area-inset-bottom))" }}
        >
          {isInRun && !result && (
            <Button variant="secondary" onClick={goToNext} className="flex-1">
              Skip
            </Button>
          )}
          <Button
            onClick={handleSubmit}
            disabled={submitting || pyodideLoading}
            loading={submitting || pyodideLoading}
            className="flex-1"
          >
            {pyodideLoading ? "Loading Python..." : submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </div>
    </div>
  );
}
