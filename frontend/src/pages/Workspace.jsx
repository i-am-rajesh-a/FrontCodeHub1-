import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";
import {
  ResizablePanel,
  ResizablePanelGroup,
  ResizableHandle,
} from "@/components/ui/resizable";
import { Skeleton } from "@/components/ui/skeleton";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  Play,
  Send,
  RotateCcw,
  RefreshCcw,
  ExternalLink,
  ArrowLeft,
  FileCode2,
  Paintbrush,
  Braces,
  Trophy,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import DifficultyBadge from "@/components/DifficultyBadge";
import CodeEditor from "@/components/CodeEditor";
import ConsolePanel from "@/components/ConsolePanel";
import TestsPanel from "@/components/TestsPanel";
import { buildSrcDoc } from "@/lib/sandbox";

const FRAME_ID = "ff-workspace";

export default function Workspace() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refresh } = useAuth();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [html, setHtml] = useState("");
  const [css, setCss] = useState("");
  const [js, setJs] = useState("");
  const [activeTab, setActiveTab] = useState("html");
  const [srcDoc, setSrcDoc] = useState("");
  const [logs, setLogs] = useState([]);
  const [testResults, setTestResults] = useState([]);
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [rightTab, setRightTab] = useState("preview");

  const iframeRef = useRef(null);
  const runResolveRef = useRef(null);
  const readyResolveRef = useRef(null);
  const logsRef = useRef([]);
  const nonceRef = useRef(0);

  const storageKey = useMemo(() => (id ? `ff_draft_${id}` : null), [id]);

  // Load problem
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/problems/${id}`);
        if (cancelled) return;
        setProblem(data);
        // Restore draft or fall back to starter
        const saved = storageKey ? localStorage.getItem(storageKey) : null;
        if (saved) {
          try {
            const draft = JSON.parse(saved);
            setHtml(draft.html ?? data.starter_code.html ?? "");
            setCss(draft.css ?? data.starter_code.css ?? "");
            setJs(draft.js ?? data.starter_code.js ?? "");
          } catch {
            setHtml(data.starter_code.html ?? "");
            setCss(data.starter_code.css ?? "");
            setJs(data.starter_code.js ?? "");
          }
        } else {
          setHtml(data.starter_code.html ?? "");
          setCss(data.starter_code.css ?? "");
          setJs(data.starter_code.js ?? "");
        }
      } catch (e) {
        if (cancelled) return;
        if (e?.response?.status === 404) {
          toast.error("Problem not found");
          navigate("/problems");
        } else {
          toast.error("Could not load problem. Please retry.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Persist draft
  useEffect(() => {
    if (!storageKey) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(storageKey, JSON.stringify({ html, css, js }));
      } catch {}
    }, 500);
    return () => clearTimeout(t);
  }, [html, css, js, storageKey]);

  // Debounced preview rebuild
  useEffect(() => {
    if (!problem) return;
    const t = setTimeout(() => {
      const doc = buildSrcDoc({
        html,
        css,
        js,
        libs: problem.preview_libs || [],
        frameId: FRAME_ID,
      });
      setSrcDoc(doc);
    }, 350);
    return () => clearTimeout(t);
  }, [html, css, js, problem]);

  // Message listener from iframe
  useEffect(() => {
    const handler = (ev) => {
      const d = ev.data;
      if (!d || !d.__ff || d.frameId !== FRAME_ID) return;
      if (d.kind === "console") {
        setLogs((prev) => {
          const next = [...prev, d.payload];
          logsRef.current = next;
          return next;
        });
      } else if (d.kind === "READY") {
        if (readyResolveRef.current) {
          readyResolveRef.current();
          readyResolveRef.current = null;
        }
      } else if (d.kind === "TEST_RESULTS") {
        if (runResolveRef.current) {
          runResolveRef.current(d.payload);
          runResolveRef.current = null;
        }
      }
    };
    window.addEventListener("message", handler);
    return () => window.removeEventListener("message", handler);
  }, []);

  const clearConsole = () => setLogs([]);

  const resetCode = () => {
    if (!problem) return;
    if (!window.confirm("Reset your code to the starter template?")) return;
    setHtml(problem.starter_code.html ?? "");
    setCss(problem.starter_code.css ?? "");
    setJs(problem.starter_code.js ?? "");
    setTestResults([]);
    setLogs([]);
    if (storageKey) localStorage.removeItem(storageKey);
    toast.info("Code reset to starter");
  };

  const refreshPreview = () => {
    // Force rebuild of srcdoc with a harmless timestamp comment
    const doc = buildSrcDoc({
      html: html + `\n<!-- ${Date.now()} -->`,
      css,
      js,
      libs: problem?.preview_libs || [],
      frameId: FRAME_ID,
    });
    setSrcDoc(doc);
    setLogs([]);
  };

  const runTests = useCallback(async () => {
    if (!problem || !iframeRef.current) return;
    setRunning(true);
    setRightTab("tests");
    setLogs([]);
    logsRef.current = [];

    // Build fresh srcdoc with unique nonce to force iframe reload
    nonceRef.current += 1;
    const nonce = nonceRef.current;
    const freshDoc = buildSrcDoc({
      html: html + `\n<!--nonce:${nonce}-->`,
      css,
      js,
      libs: problem.preview_libs || [],
      frameId: FRAME_ID,
    });

    const readyPromise = new Promise((resolve) => {
      readyResolveRef.current = resolve;
    });
    setSrcDoc(freshDoc);

    try {
      // Wait for the iframe to signal READY (with timeout)
      await Promise.race([
        readyPromise,
        new Promise((_, rej) => setTimeout(() => rej(new Error("preview-ready-timeout")), 4000)),
      ]);
    } catch (e) {
      toast.error("Preview did not initialize in time");
      setRunning(false);
      readyResolveRef.current = null;
      return;
    }

    // Give user JS a moment to execute after ready
    await new Promise((r) => setTimeout(r, 150));

    const tests = problem.test_cases || [];

    const resultPromise = new Promise((resolve) => {
      runResolveRef.current = resolve;
    });
    try {
      const cw = iframeRef.current?.contentWindow;
      if (!cw) throw new Error("no contentWindow");
      cw.postMessage(
        { __ff: true, frameId: FRAME_ID, kind: "RUN_TESTS", payload: tests },
        "*"
      );
    } catch (e) {
      toast.error("Could not send tests to preview");
      setRunning(false);
      return;
    }

    let results = [];
    try {
      const timer = new Promise((_, reject) =>
        setTimeout(() => reject(new Error("Test run timed out")), 5000)
      );
      results = await Promise.race([resultPromise, timer]);
    } catch (e) {
      toast.error(e.message || "Test run failed");
      setRunning(false);
      return;
    }

    // Let any trailing console messages arrive
    await new Promise((r) => setTimeout(r, 120));
    const latestLogs = logsRef.current;
    results = results.map((r) => {
      if (r.deferred) {
        const tc = tests.find((t) => t.id === r.id);
        const ok = latestLogs.some((l) => (l.message || "").includes(String(tc?.expected || "")));
        return {
          ...r,
          passed: ok,
          deferred: false,
          message: ok
            ? "Console contains expected string"
            : `Console did not contain "${tc?.expected}"`,
        };
      }
      return r;
    });

    setTestResults(results);
    setRunning(false);
    const passed = results.filter((r) => r.passed).length;
    if (passed === results.length && results.length > 0) {
      toast.success(`All ${results.length} tests passed!`);
    } else {
      toast.message(`${passed}/${results.length} tests passed`);
    }
  }, [html, css, js, problem]);

  const submit = async () => {
    if (!user) {
      toast.error("Please log in to submit");
      navigate("/login", { state: { from: `/problems/${id}` } });
      return;
    }
    if (!problem) return;
    if (testResults.length === 0) {
      toast.message("Run tests first to evaluate your solution.");
      return;
    }
    setSubmitting(true);
    try {
      const passed = testResults.filter((r) => r.passed).length;
      const total = testResults.length;
      const score = testResults.reduce((acc, r) => acc + (r.passed ? r.points || 0 : 0), 0);
      const { data } = await api.post("/submissions", {
        problem_id: problem.id,
        code: { html, css, js },
        passed_tests: passed,
        total_tests: total,
        score,
        test_results: testResults,
      });
      if (data.submission.status === "accepted") {
        toast.success(
          data.first_solve
            ? `Accepted! +${data.points_earned} points`
            : "Accepted! (already solved earlier)"
        );
        if (data.newly_earned_badges?.length) {
          data.newly_earned_badges.forEach((b) =>
            toast.success(`Badge unlocked: ${b.name}`, { description: b.description, icon: "🏅" })
          );
        }
        await refresh();
      } else {
        toast.error(`Submission recorded: ${passed}/${total} tests passing.`);
      }
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading || !problem) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Skeleton className="h-6 w-48 mb-4" />
        <Skeleton className="h-[70vh] rounded-xl" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-3.5rem)] md:h-[calc(100vh-4rem)] flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 px-3 md:px-6 h-12 border-b border-border/70 bg-background/80 backdrop-blur flex-shrink-0">
        <div className="flex items-center gap-3 min-w-0 flex-1 overflow-hidden">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/problems")}
            data-testid="workspace-back-button"
            className="h-8 px-2 text-muted-foreground hover:text-foreground flex-shrink-0"
          >
            <ArrowLeft className="h-4 w-4 mr-1" />
            <span className="hidden sm:inline">Problems</span>
          </Button>
          <div className="h-5 w-px bg-border hidden sm:block flex-shrink-0" />
          <span className="text-xs text-muted-foreground font-mono hidden sm:inline flex-shrink-0">#{problem.order}</span>
          <span className="font-display text-sm md:text-base font-semibold truncate" data-testid="workspace-problem-title">
            {problem.title}
          </span>
          <div className="flex-shrink-0">
            <DifficultyBadge difficulty={problem.difficulty} />
          </div>
          <span className="hidden lg:inline-flex items-center gap-1 text-xs text-primary font-medium flex-shrink-0">
            <Trophy className="h-3.5 w-3.5" /> {problem.points} pts
          </span>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
          <Button
            variant="ghost"
            size="sm"
            onClick={resetCode}
            className="h-8 hidden sm:inline-flex"
            data-testid="workspace-reset-button"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
            Reset
          </Button>
          <Button
            size="sm"
            onClick={runTests}
            disabled={running}
            className="h-8"
            data-testid="workspace-run-tests-button"
          >
            <Play className="h-3.5 w-3.5 mr-1.5" />
            {running ? "Running..." : "Run Tests"}
          </Button>
          <Button
            size="sm"
            variant="default"
            onClick={submit}
            disabled={submitting || running}
            className="h-8 bg-emerald-500 hover:bg-emerald-500/90 text-emerald-950"
            data-testid="workspace-submit-button"
          >
            <Send className="h-3.5 w-3.5 mr-1.5" />
            {submitting ? "Submitting..." : "Submit"}
          </Button>
        </div>
      </div>

      {/* Main 3-pane split */}
      <div className="flex-1 min-h-0">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Left: description */}
          <ResizablePanel defaultSize={28} minSize={20} maxSize={45}>
            <div className="h-full flex flex-col border-r border-border/70 bg-card/40">
              <div className="px-4 py-2 border-b border-border/70 flex items-center justify-between">
                <div className="text-xs font-medium text-muted-foreground">Problem</div>
                {problem.solved && (
                  <span className="inline-flex items-center gap-1 text-xs text-emerald-300">
                    <Sparkles className="h-3.5 w-3.5" /> Solved
                  </span>
                )}
              </div>
              <div className="flex-1 overflow-auto px-5 py-5">
                <article
                  className="prose prose-invert max-w-none prose-headings:font-display prose-headings:tracking-tight prose-p:text-sm prose-li:text-sm prose-code:text-primary prose-strong:text-slate-100"
                  data-testid="workspace-problem-description"
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {problem.description || ""}
                  </ReactMarkdown>
                </article>
                <div className="mt-6 pt-5 border-t border-border/50">
                  <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
                    Tags
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(problem.tags || []).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-md bg-muted text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                {(problem.preview_libs || []).length > 0 && (
                  <div className="mt-4 text-xs text-muted-foreground">
                    <span className="font-medium">Libraries enabled:</span>{" "}
                    {problem.preview_libs.join(", ")}
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle className="bg-border/70 hover:bg-primary/50 transition-colors w-px data-[resize-handle-active]:w-0.5" />

          {/* Middle: editor tabs */}
          <ResizablePanel defaultSize={40} minSize={25}>
            <div className="h-full flex flex-col border-r border-border/70">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="px-2 border-b border-border/70 bg-secondary/40">
                  <TabsList className="bg-transparent h-10 p-0" data-testid="workspace-editor-tabs">
                    <TabsTrigger
                      value="html"
                      className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 h-10"
                    >
                      <FileCode2 className="h-3.5 w-3.5 mr-1.5 text-orange-400" />
                      index.html
                    </TabsTrigger>
                    <TabsTrigger
                      value="css"
                      className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 h-10"
                    >
                      <Paintbrush className="h-3.5 w-3.5 mr-1.5 text-sky-400" />
                      styles.css
                    </TabsTrigger>
                    <TabsTrigger
                      value="js"
                      className="data-[state=active]:bg-background data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-3 h-10"
                    >
                      <Braces className="h-3.5 w-3.5 mr-1.5 text-amber-300" />
                      script.js
                    </TabsTrigger>
                  </TabsList>
                </div>
                <TabsContent value="html" forceMount className={`flex-1 m-0 bg-[#0b1220] ${activeTab === "html" ? "flex" : "hidden"}`}>
                  <CodeEditor language="html" value={html} onChange={setHtml} />
                </TabsContent>
                <TabsContent value="css" forceMount className={`flex-1 m-0 bg-[#0b1220] ${activeTab === "css" ? "flex" : "hidden"}`}>
                  <CodeEditor language="css" value={css} onChange={setCss} />
                </TabsContent>
                <TabsContent value="js" forceMount className={`flex-1 m-0 bg-[#0b1220] ${activeTab === "js" ? "flex" : "hidden"}`}>
                  <CodeEditor language="js" value={js} onChange={setJs} />
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>

          <ResizableHandle className="bg-border/70 hover:bg-primary/50 transition-colors w-px" />

          {/* Right: preview/console/tests */}
          <ResizablePanel defaultSize={32} minSize={20}>
            <div className="h-full flex flex-col">
              <Tabs value={rightTab} onValueChange={setRightTab} className="flex-1 flex flex-col">
                <div className="px-2 border-b border-border/70 bg-secondary/40 flex items-center justify-between">
                  <TabsList className="bg-transparent h-10 p-0">
                    <TabsTrigger
                      value="preview"
                      className="data-[state=active]:bg-background rounded-md px-3 h-8"
                      data-testid="workspace-preview-tab"
                    >
                      Preview
                    </TabsTrigger>
                    <TabsTrigger
                      value="console"
                      className="data-[state=active]:bg-background rounded-md px-3 h-8"
                      data-testid="workspace-console-tab"
                    >
                      Console
                      {logs.length > 0 && (
                        <span className="ml-1.5 text-[10px] px-1.5 py-0 rounded bg-primary/20 text-primary">
                          {logs.length}
                        </span>
                      )}
                    </TabsTrigger>
                    <TabsTrigger
                      value="tests"
                      className="data-[state=active]:bg-background rounded-md px-3 h-8"
                      data-testid="workspace-tests-tab"
                    >
                      Tests
                      {testResults.length > 0 && (
                        <span
                          className={`ml-1.5 text-[10px] px-1.5 py-0 rounded ${
                            testResults.every((r) => r.passed)
                              ? "bg-emerald-500/20 text-emerald-300"
                              : "bg-rose-500/20 text-rose-300"
                          }`}
                        >
                          {testResults.filter((r) => r.passed).length}/{testResults.length}
                        </span>
                      )}
                    </TabsTrigger>
                  </TabsList>
                  {rightTab === "preview" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={refreshPreview}
                      className="h-7 px-2 text-xs"
                      data-testid="workspace-preview-refresh-button"
                    >
                      <RefreshCcw className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>

                <TabsContent value="preview" forceMount className={`flex-1 m-0 p-0 bg-white ${rightTab === "preview" ? "flex" : "hidden"}`}>
                  <iframe
                    ref={iframeRef}
                    srcDoc={srcDoc}
                    title="preview"
                    sandbox="allow-scripts"
                    className="w-full h-full border-0 bg-white"
                    data-testid="workspace-preview-iframe"
                  />
                </TabsContent>
                <TabsContent value="console" forceMount className={`flex-1 m-0 p-0 ${rightTab === "console" ? "flex flex-col" : "hidden"}`}>
                  <ConsolePanel logs={logs} onClear={clearConsole} />
                </TabsContent>
                <TabsContent value="tests" forceMount className={`flex-1 m-0 p-0 ${rightTab === "tests" ? "flex flex-col" : "hidden"}`}>
                  <TestsPanel
                    results={testResults}
                    running={running}
                    totalTests={problem.test_cases?.length || 0}
                  />
                </TabsContent>
              </Tabs>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
}
