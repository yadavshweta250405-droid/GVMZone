import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileQuestion, Clock, Star, Play, RotateCcw, CheckCircle, X, ChevronRight, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getQuizzes, type Quiz, type QuizQuestion } from "@/services/quizService";
import { saveQuizResult } from "@/services/userActivityService";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

const difficultyStyle = {
  Easy: { cls: "bg-success/10 text-success border border-success/20" },
  Medium: { cls: "bg-warning/10 text-warning border border-warning/20" },
  Hard: { cls: "bg-destructive/10 text-destructive border border-destructive/20" },
};
const badgeClass: Record<string, string> = { new: "badge-new", trending: "badge-trending", premium: "badge-premium" };

// ------ Timer ------
function QuizTimer({ totalSeconds, onEnd }: { totalSeconds: number; onEnd: () => void }) {
  const [seconds, setSeconds] = useState(totalSeconds);
  useEffect(() => {
    if (seconds <= 0) { onEnd(); return; }
    const t = setTimeout(() => setSeconds(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds, onEnd]);
  const pct = (seconds / totalSeconds) * 100;
  const m = Math.floor(seconds / 60), s = seconds % 60;
  return (
    <div className="flex items-center gap-3">
      <div className="relative w-9 h-9">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="15" fill="none" stroke="hsl(var(--muted))" strokeWidth="3" />
          <circle cx="18" cy="18" r="15" fill="none" stroke={seconds < 30 ? "hsl(var(--destructive))" : "hsl(var(--primary))"} strokeWidth="3" strokeLinecap="round"
            strokeDasharray={`${2 * Math.PI * 15}`} strokeDashoffset={`${2 * Math.PI * 15 * (1 - pct / 100)}`}
            style={{ transition: "stroke-dashoffset 1s linear, stroke 0.5s" }}
          />
        </svg>
        <Clock className={cn("absolute inset-0 m-auto w-3.5 h-3.5", seconds < 30 ? "text-destructive" : "text-primary")} />
      </div>
      <span className={cn("font-display font-bold text-lg tabular-nums", seconds < 30 ? "text-destructive" : "text-foreground")}>
        {m}:{String(s).padStart(2, "0")}
      </span>
    </div>
  );
}

// ------ Score result circle ------
function ScoreCircle({ score, total }: { score: number; total: number }) {
  const pct = Math.round((score / total) * 100);
  const r = 48, circ = 2 * Math.PI * r;
  return (
    <motion.div initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 200, damping: 14 }} className="relative w-36 h-36 mx-auto mb-4">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 108 108">
        <circle cx="54" cy="54" r={r} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <motion.circle cx="54" cy="54" r={r} fill="none" stroke="url(#scoreGrad)" strokeWidth="8" strokeLinecap="round"
          strokeDasharray={circ} initial={{ strokeDashoffset: circ }} animate={{ strokeDashoffset: circ - (pct / 100) * circ }}
          transition={{ duration: 1.2, ease: "easeOut", delay: 0.2 }}
        />
        <defs><linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="hsl(var(--gradient-start))" /><stop offset="100%" stopColor="hsl(var(--gradient-end))" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <motion.span className="font-display text-3xl font-bold gradient-text" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>{pct}%</motion.span>
        <span className="text-xs text-muted-foreground">Score</span>
      </div>
    </motion.div>
  );
}

// ------ Active Quiz Screen ------
function ActiveQuizScreen({ quiz, questions, onFinish }: {
  quiz: Quiz;
  questions: QuizQuestion[];
  onFinish: (score: number) => void;
}) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>(Array(questions.length).fill(null));
  const [showFeedback, setShowFeedback] = useState(false);

  const handleTimerEnd = useCallback(() => {
    // Force submit on timer end
    const score = answers.filter((a, i) => a === questions[i]?.correct).length;
    onFinish(score);
  }, [answers, questions, onFinish]);

  const handleSelect = (optIdx: number) => {
    if (showFeedback) return;
    setSelected(optIdx);
    const newAnswers = [...answers];
    newAnswers[current] = optIdx;
    setAnswers(newAnswers);
    setShowFeedback(true);
  };

  const handleNext = () => {
    setShowFeedback(false);
    setSelected(null);
    if (current + 1 >= questions.length) {
      const score = answers.filter((a, i) => a === questions[i]?.correct).length;
      onFinish(score);
    } else {
      setCurrent(c => c + 1);
    }
  };

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4">
        <div className="glass-card p-8 max-w-md w-full text-center">
          <FileQuestion className="w-12 h-12 mx-auto text-muted-foreground opacity-40 mb-4" />
          <h3 className="font-display font-bold text-xl text-foreground mb-2">No Questions Found</h3>
          <p className="text-muted-foreground text-sm mb-6">This quiz doesn't have questions stored yet. Faculty can add questions via the Quiz Management dashboard.</p>
          <Button onClick={() => onFinish(0)} className="gradient-primary text-primary-foreground border-0">Close</Button>
        </div>
      </div>
    );
  }

  const q = questions[current];
  const isCorrect = selected === q.correct;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-background/90 backdrop-blur-md overflow-y-auto">
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="w-full max-w-2xl">
          {/* Header */}
          <div className="glass-card p-4 mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display font-bold text-foreground text-sm line-clamp-1">{quiz.title}</h2>
              <p className="text-xs text-muted-foreground">Question {current + 1} of {questions.length}</p>
            </div>
            <QuizTimer totalSeconds={quiz.time * 60} onEnd={handleTimerEnd} />
          </div>

          {/* Progress bar */}
          <div className="h-1.5 bg-muted rounded-full mb-4 overflow-hidden">
            <motion.div
              className="h-full gradient-primary rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${((current + 1) / questions.length) * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>

          {/* Question */}
          <AnimatePresence mode="wait">
            <motion.div key={current} initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.25 }} className="glass-card p-6 mb-4">
              <p className="font-display font-semibold text-foreground text-lg leading-snug mb-6">{q.question}</p>

              <div className="space-y-3">
                {q.options.map((opt, idx) => {
                  let cls = "border-border bg-background/50 text-foreground hover:border-primary/40 hover:bg-primary/5";
                  if (showFeedback) {
                    if (idx === q.correct) cls = "border-success bg-success/10 text-success";
                    else if (idx === selected && selected !== q.correct) cls = "border-destructive bg-destructive/10 text-destructive";
                    else cls = "border-border bg-background/30 text-muted-foreground opacity-60";
                  } else if (selected === idx) {
                    cls = "border-primary bg-primary/10 text-primary";
                  }

                  return (
                    <button
                      key={idx}
                      onClick={() => handleSelect(idx)}
                      className={cn("w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-start gap-3", cls)}
                    >
                      <span className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5",
                        showFeedback && idx === q.correct ? "bg-success text-white" :
                        showFeedback && idx === selected && selected !== q.correct ? "bg-destructive text-white" :
                        "bg-muted text-muted-foreground"
                      )}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="text-sm font-medium leading-relaxed">{opt}</span>
                    </button>
                  );
                })}
              </div>

              {/* Feedback message */}
              <AnimatePresence>
                {showFeedback && (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={cn("mt-4 p-3 rounded-xl text-sm font-medium", isCorrect ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive")}>
                    {isCorrect ? "✓ Correct!" : `✗ Wrong — Correct answer: ${String.fromCharCode(65 + q.correct)}`}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </AnimatePresence>

          {/* Next button */}
          <Button
            onClick={handleNext}
            disabled={selected === null && !showFeedback}
            className="w-full gradient-primary text-primary-foreground border-0 h-12 font-semibold btn-glow"
          >
            {current + 1 >= questions.length ? (
              <><Trophy className="w-4 h-4 mr-2" />Submit Quiz</>
            ) : (
              <>Next <ChevronRight className="w-4 h-4 ml-2" /></>
            )}
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ------ Result Modal ------
function ResultModal({ quiz, score, onClose }: { quiz: Quiz; score: number; onClose: () => void }) {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [saving, setSaving] = useState(true);

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      saveQuizResult(quiz.id, quiz.title, score, quiz.questions, client)
        .then(() => toast.success(`Quiz saved! Scored ${score}/${quiz.questions}`))
        .catch(err => toast.error("Could not save score: " + err.message))
        .finally(() => setSaving(false));
    }
  }, [userProfile?.role, getSupabaseForRole]);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/30 backdrop-blur-sm p-4">
      <motion.div initial={{ scale: 0.85, y: 30, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} transition={{ type: "spring", stiffness: 220, damping: 18 }} className="glass-card p-8 max-w-sm w-full text-center relative">
        <button onClick={onClose} className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-muted transition-colors"><X className="w-4 h-4 text-muted-foreground" /></button>
        <CheckCircle className="w-10 h-10 text-success mx-auto mb-3" />
        <h3 className="font-display font-bold text-xl text-foreground mb-1">Quiz Completed!</h3>
        <p className="text-muted-foreground text-sm mb-5">{quiz.title}</p>
        <ScoreCircle score={score} total={quiz.questions} />
        <p className="text-sm text-muted-foreground mb-6">{score} / {quiz.questions} correct</p>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={onClose} disabled={saving}><RotateCcw className="w-4 h-4 mr-2" />Retry</Button>
          <Button className="flex-1 gradient-primary text-primary-foreground border-0 btn-glow" onClick={onClose} disabled={saving}>{saving ? "Saving..." : "Done"}</Button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ------ Main Quiz Page ------
export default function Quiz() {
  const { userProfile, getSupabaseForRole } = useAuth();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState<Quiz | null>(null);
  const [activeQuestions, setActiveQuestions] = useState<QuizQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [result, setResult] = useState<{ quiz: Quiz; score: number } | null>(null);

  useEffect(() => {
    if (userProfile?.role) {
      const client = getSupabaseForRole(userProfile.role);
      getQuizzes(client)
        .then(data => setQuizzes(data))
        .catch(console.error)
        .finally(() => setLoading(false));
    }
  }, [userProfile?.role, getSupabaseForRole]);

  const handleStartQuiz = async (quiz: Quiz) => {
    if (!userProfile?.role) return;
    setLoadingQuestions(true);
    const client = getSupabaseForRole(userProfile.role);
    try {
      // Fetch quiz_questions for this quiz from Supabase
      const { data, error } = await client
        .from("quiz_questions")
        .select("*")
        .eq("quiz_id", quiz.id);

      let questions: QuizQuestion[] = [];

      if (error || !data || data.length === 0) {
        // Fallback: use embedded quiz_questions if saved inline (from old CreateQuiz)
        if (quiz.quiz_questions && quiz.quiz_questions.length > 0) {
          questions = quiz.quiz_questions;
        }
        // else: ActiveQuizScreen handles empty questions gracefully
      } else {
        questions = data.map((row: any) => ({
          question: row.question,
          options: row.options,
          correct: row.correct_answer ?? row.correct ?? 0,
        }));
      }

      setActiveQuestions(questions);
      setActiveQuiz(quiz);
    } catch (err) {
      console.error(err);
      toast.error("Failed to load quiz questions");
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleFinish = (score: number) => {
    if (activeQuiz) {
      setResult({ quiz: activeQuiz, score });
      setActiveQuiz(null);
      setActiveQuestions([]);
    }
  };

  return (
    <>
      <div>
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Quiz Arena</h1>
            <p className="text-muted-foreground text-sm">Test your knowledge and earn XP</p>
          </div>
          <div className="glass-card px-4 py-2 flex items-center gap-2">
            <Star className="w-4 h-4 text-warning fill-warning" />
            <span className="text-sm font-semibold text-foreground">Quiz Hub</span>
          </div>
        </div>

        {loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="glass-card p-5 animate-pulse">
                <div className="h-10 w-10 rounded-xl bg-muted mb-3" />
                <div className="h-4 bg-muted rounded mb-2 w-3/4" />
                <div className="h-3 bg-muted rounded mb-4 w-1/2" />
                <div className="h-9 bg-muted rounded" />
              </div>
            ))}
          </div>
        )}

        {!loading && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {quizzes.map((q, i) => (
              <motion.div key={q.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="glass-card p-5 hover-lift gradient-border group relative">
                {q.badge && <span className={cn("absolute top-4 left-4", badgeClass[q.badge])}>{q.badge}</span>}
                <div className="flex items-center justify-between mb-3 mt-6">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center group-hover:scale-110 transition-transform duration-200">
                    <FileQuestion className="w-5 h-5 text-primary" />
                  </div>
                  <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full", difficultyStyle[q.difficulty].cls)}>{q.difficulty}</span>
                </div>
                <h3 className="font-display font-semibold text-foreground mb-1">{q.title}</h3>
                {q.description && <p className="text-xs text-muted-foreground mb-3 line-clamp-2">{q.description}</p>}
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Star className="w-3 h-3" /> {q.questions} Qs</span>
                  <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {q.time} min</span>
                </div>
                <Button
                  size="sm"
                  className="w-full gradient-primary text-primary-foreground border-0 btn-glow"
                  onClick={() => handleStartQuiz(q)}
                  disabled={loadingQuestions}
                >
                  <Play className="w-4 h-4 mr-2" />
                  {loadingQuestions ? "Loading..." : "Start Quiz"}
                </Button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Active Quiz Overlay */}
      <AnimatePresence>
        {activeQuiz && (
          <ActiveQuizScreen
            quiz={activeQuiz}
            questions={activeQuestions}
            onFinish={handleFinish}
          />
        )}
      </AnimatePresence>

      {/* Result Modal */}
      <AnimatePresence>
        {result && <ResultModal quiz={result.quiz} score={result.score} onClose={() => setResult(null)} />}
      </AnimatePresence>
    </>
  );
}
