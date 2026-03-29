import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Trash2, Edit2, FileQuestion, RefreshCw, BarChart2, Clock, Target, Plus, X, PlusCircle, Trash, Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { EditableSelect } from "@/components/ui/editable-select";
import { useAuth } from "@/contexts/AuthContext";
import { getFacultyQuizzes, deleteQuiz, updateQuiz, getQuizQuestions } from "@/services/quizService";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const SUBJECTS = ["Data Structures", "Operating Systems", "DBMS", "Computer Networks", "Machine Learning", "Web Development", "Internet & Web", "Software Engineering", "Cyber Security"];
const DIFFICULTIES = ["Easy", "Medium", "Hard"];

interface Question { question: string; options: string[]; answer: number; }

export default function ManageQuizzes() {
    const { userProfile, getSupabaseForRole } = useAuth();
    const [searchParams] = useSearchParams();
    const [quizzes, setQuizzes] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [showForm, setShowForm] = useState(searchParams.get("create") === "true");
    
    // Creation Form State
    const [quizTitle, setQuizTitle] = useState("");
    const [subject, setSubject] = useState(SUBJECTS[0]);
    const [timeLimit, setTimeLimit] = useState("");
    const [difficulty, setDifficulty] = useState("Easy");
    const [questions, setQuestions] = useState<Question[]>([{ question: "", options: ["", "", "", ""], answer: 0 }]);
    const [publishing, setPublishing] = useState(false);

    useEffect(() => {
        if (userProfile?.uid) {
            fetchQuizzes();
        }
    }, [userProfile?.uid]);

    const fetchQuizzes = async () => {
        if (!userProfile?.role) return;
        const client = getSupabaseForRole(userProfile.role);
        try {
            setLoading(true);
            const data = await getFacultyQuizzes(userProfile!.uid, client);
            setQuizzes(data);
        } catch (error) {
            console.error(error);
            toast.error("Failed to load quizzes");
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: string, title: string) => {
        if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
        if (!userProfile?.role) return;
        const client = getSupabaseForRole(userProfile.role);
        try {
            await deleteQuiz(id, client);
            toast.success("Quiz deleted successfully");
            setQuizzes(prev => prev.filter(q => q.id !== id));
        } catch (error) {
            toast.error("Failed to delete quiz");
            console.error(error);
        }
    };

    // Creation logic
    const addQuestion = () => setQuestions(q => [...q, { question: "", options: ["", "", "", ""], answer: 0 }]);
    const removeQuestion = (i: number) => setQuestions(q => q.filter((_, idx) => idx !== i));
    const updateQuestion = (i: number, val: string) => setQuestions(q => q.map((q_, idx) => idx === i ? { ...q_, question: val } : q_));
    const updateOption = (qi: number, oi: number, val: string) => setQuestions(q => q.map((q_, idx) => idx === qi ? { ...q_, options: q_.options.map((o, j) => j === oi ? val : o) } : q_));

    const handlePublish = async () => {
        if (!quizTitle.trim()) { toast.error("Quiz title required"); return; }
        if (questions.some(q => !q.question.trim())) { toast.error("All questions must have text"); return; }
        if (!userProfile?.role) return;

        setPublishing(true);
        const client = getSupabaseForRole(userProfile.role);

        try {
            const { data: quizData, error: quizError } = await client.from("quizzes").insert({
                title: quizTitle.trim(),
                questions: questions.length,
                time: parseInt(timeLimit) || 15,
                difficulty,
                category: subject,
                badge: null,
                author_id: userProfile?.uid,
            }).select().single();

            if (quizError) throw quizError;

            if (quizData?.id && questions.length > 0) {
                const questionRows = questions.map(q => ({
                    quiz_id: quizData.id,
                    question: q.question,
                    options: q.options,
                    correct_answer: q.answer,
                }));

                const { error: qError } = await client.from("quiz_questions").insert(questionRows);
                if (qError) {
                    console.error("Questions insert error:", qError);
                    toast.error(`Quiz created but questions failed: ${qError.message}`);
                } else {
                    toast.success("Quiz and questions published successfully! 🎉");
                }
            } else {
                toast.success("Quiz published successfully! 🎉");
            }
            setQuizTitle(""); setTimeLimit("");
            setQuestions([{ question: "", options: ["", "", "", ""], answer: 0 }]);
            setShowForm(false);
            fetchQuizzes();
        } catch (err) {
            toast.error(err instanceof Error ? err.message : "Publish failed");
        } finally {
            setPublishing(false);
        }
    };

    const filteredQuizzes = quizzes.filter(q =>
        q.title?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="font-display text-2xl font-bold text-foreground">Manage Quizzes</h1>
                    <p className="text-muted-foreground text-sm">Create and manage assessments for your students</p>
                </div>
                <Button 
                    onClick={() => setShowForm(v => !v)} 
                    className="gradient-primary text-primary-foreground border-0 shadow-lg shadow-primary/20"
                >
                    {showForm ? <X className="w-4 h-4 mr-2" /> : <Plus className="w-4 h-4 mr-2" />}
                    {showForm ? "Cancel" : "Create Quiz"}
                </Button>
            </div>

            <AnimatePresence>
                {showForm && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden mb-8">
                        <div className="max-w-3xl space-y-6 py-2">
                            <div className="glass-card p-6 space-y-4 border-primary/20">
                                <h3 className="font-display font-semibold text-foreground">Quiz Information</h3>
                                <div className="space-y-4">
                                    <div>
                                        <label className="text-sm font-medium text-foreground mb-2 block">Quiz Title *</label>
                                        <Input placeholder="Enter quiz title..." value={quizTitle} onChange={e => setQuizTitle(e.target.value)} />
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div>
                                            <label className="text-sm font-medium text-foreground mb-2 block">Subject</label>
                                            <EditableSelect options={SUBJECTS} value={subject} onChange={setSubject} placeholder="Select subject" />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-foreground mb-2 block">Time (min)</label>
                                            <Input placeholder="15" type="number" value={timeLimit} onChange={e => setTimeLimit(e.target.value)} />
                                        </div>
                                        <div>
                                            <label className="text-sm font-medium text-foreground mb-2 block">Difficulty</label>
                                            <EditableSelect options={DIFFICULTIES} value={difficulty} onChange={setDifficulty} placeholder="Select difficulty" />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Questions */}
                            <div className="space-y-4">
                                {questions.map((q, qi) => (
                                    <motion.div key={qi} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border-l-4 border-l-primary/30">
                                        <div className="flex items-center justify-between mb-4">
                                            <h3 className="font-display font-semibold text-foreground">Question {qi + 1}</h3>
                                            {questions.length > 1 && (
                                                <button onClick={() => removeQuestion(qi)} className="text-muted-foreground hover:text-destructive transition-colors">
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                        <Input placeholder="Enter question..." className="mb-4 bg-background/50"
                                            value={q.question} onChange={e => updateQuestion(qi, e.target.value)} />
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            {q.options.map((opt, oi) => (
                                                <div key={oi} className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setQuestions(prevQ => prevQ.map((pq, idx) => idx === qi ? { ...pq, answer: oi } : pq))}
                                                        className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold transition-all shrink-0 ${q.answer === oi ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" : "bg-primary/5 text-primary hover:bg-primary/10"}`}>
                                                        {String.fromCharCode(65 + oi)}
                                                    </button>
                                                    <Input placeholder={`Option ${oi + 1}`} className="bg-background/30"
                                                        value={opt} onChange={e => updateOption(qi, oi, e.target.value)} />
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                ))}
                            </div>

                            <div className="flex flex-col sm:flex-row gap-3">
                                <Button variant="outline" onClick={addQuestion} className="flex-1 bg-background/50 border-dashed border-2 hover:border-primary/50 transition-all">
                                    <PlusCircle className="w-4 h-4 mr-2" /> Add Question
                                </Button>
                                <Button onClick={handlePublish} disabled={publishing || !quizTitle.trim()} className="flex-1 gradient-primary text-primary-foreground border-0 shadow-lg shadow-primary/20">
                                    {publishing ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <FileQuestion className="w-4 h-4 mr-2" />}
                                    {publishing ? "Publishing..." : "Publish Quiz"}
                                </Button>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-display font-semibold text-foreground">Your Active Quizzes</h2>
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search your quizzes..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 bg-background/50 border-border/50"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="h-40 flex items-center justify-center text-muted-foreground glass-card bg-muted/20">
                        <RefreshCw className="w-6 h-6 animate-spin mr-3 opacity-50" /> Loading your quizzes...
                    </div>
                ) : filteredQuizzes.length === 0 ? (
                    <div className="h-64 flex flex-col items-center justify-center text-muted-foreground glass-card bg-muted/5 border-dashed">
                        <FileQuestion className="w-12 h-12 opacity-20 mb-4" />
                        <p className="font-medium text-foreground mb-1">No quizzes found</p>
                        <p className="text-sm">Create your first quiz to get started!</p>
                    </div>
                ) : (
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 items-start">
                        {filteredQuizzes.map((q, i) => (
                            <QuizCard 
                                key={q.id} 
                                quiz={q} 
                                index={i}
                                onDelete={() => handleDelete(q.id, q.title)}
                                onUpdateSuccess={fetchQuizzes}
                                userProfile={userProfile}
                                getSupabaseForRole={getSupabaseForRole}
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function QuizCard({ quiz, index, onDelete, onUpdateSuccess, userProfile, getSupabaseForRole }: any) {
    const [isEditing, setIsEditing] = useState(false);
    const [isViewing, setIsViewing] = useState(false);
    const [loadingView, setLoadingView] = useState(false);
    const [viewingQuestions, setViewingQuestions] = useState<Question[]>([]);
    const [updating, setUpdating] = useState(false);
    const [editForm, setEditForm] = useState({ 
        title: quiz.title, 
        category: quiz.category, 
        difficulty: quiz.difficulty, 
        time: quiz.time.toString(), 
        questions: [] as Question[] 
    });

    const startEditing = async () => {
        setIsEditing(true);
        if (!userProfile?.role) return;
        const client = getSupabaseForRole(userProfile.role);
        try {
            const qsFromTable = await getQuizQuestions(quiz.id, client);
            const qs = qsFromTable.length > 0 ? qsFromTable : (quiz.quiz_questions || []);
            setEditForm(prev => ({
                ...prev,
                questions: qs.map((q_: any) => ({
                    question: q_.question,
                    options: q_.options,
                    answer: q_.correct_answer ?? q_.correct ?? 0
                }))
            }));
        } catch (error) {
            console.error(error);
            toast.error("Failed to load questions for editing");
        }
    };

    const toggleViewQuestions = async () => {
        if (isViewing) {
            setIsViewing(false);
            return;
        }
        setIsViewing(true);
        setLoadingView(true);
        if (!userProfile?.role) return;
        const client = getSupabaseForRole(userProfile.role);
        try {
            const qsFromTable = await getQuizQuestions(quiz.id, client);
            const qs = qsFromTable.length > 0 ? qsFromTable : (quiz.quiz_questions || []);
            setViewingQuestions(qs.map((q_: any) => ({
                question: q_.question,
                options: q_.options,
                answer: q_.correct_answer ?? q_.correct ?? 0
            })));
        } catch (error) {
            console.error(error);
            toast.error("Failed to load questions");
        } finally {
            setLoadingView(false);
        }
    };

    const handleUpdate = async () => {
        if (!editForm.title.trim() || !userProfile?.role) return;
        if (editForm.questions.some(q => !q.question.trim())) {
            toast.error("All questions must have text");
            return;
        }

        setUpdating(true);
        const client = getSupabaseForRole(userProfile.role);
        try {
            await updateQuiz(quiz.id, {
                title: editForm.title.trim(),
                category: editForm.category,
                difficulty: editForm.difficulty as any,
                time: parseInt(editForm.time) || 15,
                questions: editForm.questions.length
            }, client);

            await client.from("quiz_questions").delete().eq("quiz_id", quiz.id);
            const questionRows = editForm.questions.map(q => ({
                quiz_id: quiz.id,
                question: q.question,
                options: q.options,
                correct_answer: q.answer,
            }));
            const { error: qError } = await client.from("quiz_questions").insert(questionRows);
            if (qError) throw qError;

            toast.success("Quiz updated successfully");
            setIsEditing(false);
            onUpdateSuccess();
        } catch (error) {
            console.error(error);
            toast.error("Failed to update quiz");
        } finally {
            setUpdating(false);
        }
    };

    const addEditQuestion = () => setEditForm(f => ({ ...f, questions: [...f.questions, { question: "", options: ["", "", "", ""], answer: 0 }] }));
    const removeEditQuestion = (i: number) => setEditForm(f => ({ ...f, questions: f.questions.filter((_, idx) => idx !== i) }));
    const updateEditQuestion = (i: number, val: string) => setEditForm(f => ({ ...f, questions: f.questions.map((q_, idx) => idx === i ? { ...q_, question: val } : q_) }));
    const updateEditOption = (qi: number, oi: number, val: string) => setEditForm(f => ({ ...f, questions: f.questions.map((q_, idx) => idx === qi ? { ...q_, options: q_.options.map((o, j) => j === oi ? val : o) } : q_) }));
    const setEditAnswer = (qi: number, oi: number) => setEditForm(f => ({ ...f, questions: f.questions.map((q_, idx) => idx === qi ? { ...q_, answer: oi } : q_) }));

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ delay: index * 0.05 }}
            className="glass-card p-5 group flex flex-col relative overflow-hidden hover:border-primary/30 transition-all duration-300"
        >
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-bl-full -mr-4 -mt-4 transition-transform group-hover:scale-110" />

            <div className="flex justify-between items-start mb-4 relative z-10">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <FileQuestion className="w-5 h-5 text-primary" />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ${quiz.difficulty === 'Easy' ? 'bg-success/10 text-success' :
                    quiz.difficulty === 'Medium' ? 'bg-warning/10 text-warning' :
                        'bg-destructive/10 text-destructive'
                    }`}>
                    {quiz.difficulty || 'Standard'}
                </span>
            </div>

            <div className="mb-4 flex-1 relative z-10">
                {isEditing ? (
                    <div className="space-y-4">
                        <div className="space-y-3">
                            <Input 
                                value={editForm.title} 
                                onChange={e => setEditForm(f => ({ ...f, title: e.target.value }))}
                                className="h-9"
                                placeholder="Quiz Title"
                            />
                            <div className="grid grid-cols-2 gap-2">
                                <EditableSelect 
                                    options={SUBJECTS} 
                                    value={editForm.category} 
                                    onChange={v => setEditForm(f => ({ ...f, category: v }))}
                                    placeholder="Category"
                                />
                                <Input 
                                    type="number" 
                                    value={editForm.time} 
                                    onChange={e => setEditForm(f => ({ ...f, time: e.target.value }))}
                                    className="h-9"
                                    placeholder="Mins"
                                />
                            </div>
                            <EditableSelect 
                                options={DIFFICULTIES} 
                                value={editForm.difficulty} 
                                onChange={v => setEditForm(f => ({ ...f, difficulty: v }))}
                                placeholder="Difficulty"
                            />
                        </div>

                        <div className="border-t border-border/50 pt-4 space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                            <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                                    <FileQuestion className="w-4 h-4" /> Questions
                                </h4>
                                <Button variant="outline" size="sm" onClick={addEditQuestion} className="h-7 text-[10px] px-2">
                                    <PlusCircle className="w-3.5 h-3.5 mr-1" /> Add
                                </Button>
                            </div>
                            {editForm.questions.map((eq, eqi) => (
                                <div key={eqi} className="p-3 bg-muted/20 rounded-lg space-y-3 border border-border/30">
                                    <div className="flex items-center justify-between">
                                        <span className="text-[10px] font-bold text-muted-foreground uppercase">Q{eqi + 1}</span>
                                        {editForm.questions.length > 1 && (
                                            <button onClick={() => removeEditQuestion(eqi)} className="text-muted-foreground hover:text-destructive transition-colors">
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        )}
                                    </div>
                                    <Input 
                                        value={eq.question} 
                                        onChange={e => updateEditQuestion(eqi, e.target.value)}
                                        className="h-8 text-sm"
                                        placeholder="Enter question..."
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        {eq.options.map((opt, oi) => (
                                            <div key={oi} className="flex items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setEditAnswer(eqi, oi)}
                                                    className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold transition-all shrink-0 ${eq.answer === oi ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20" : "bg-primary/5 text-primary hover:bg-primary/10"}`}>
                                                    {String.fromCharCode(65 + oi)}
                                                </button>
                                                <Input 
                                                    placeholder={`Opt ${oi + 1}`} 
                                                    className="h-7 text-xs bg-background/30"
                                                    value={opt} 
                                                    onChange={e => updateEditOption(eqi, oi, e.target.value)} 
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ) : (
                    <>
                        <h3 className="font-display font-semibold text-foreground text-lg mb-1 line-clamp-2" title={quiz.title}>
                            {quiz.title}
                        </h3>
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDistanceToNow(new Date(quiz.created_at || Date.now()), { addSuffix: true })}
                        </p>
                        <Button 
                            variant="link" 
                            size="sm" 
                            className="h-auto p-0 text-primary text-[10px] mt-1"
                            onClick={toggleViewQuestions}
                        >
                            {isViewing ? "Hide Questions" : "Show Questions"}
                        </Button>

                        <AnimatePresence>
                            {isViewing && (
                                <motion.div 
                                    initial={{ opacity: 0, height: 0 }} 
                                    animate={{ opacity: 1, height: "auto" }} 
                                    exit={{ opacity: 0, height: 0 }}
                                    className="mt-3 space-y-2 border-t border-border/30 pt-3"
                                >
                                    {loadingView ? (
                                        <div className="flex items-center justify-center py-4">
                                            <RefreshCw className="w-4 h-4 animate-spin opacity-40" />
                                        </div>
                                    ) : viewingQuestions.length === 0 ? (
                                        <p className="text-[10px] text-muted-foreground text-center py-2 italic">No questions found.</p>
                                    ) : (
                                        viewingQuestions.map((vq, vqi) => (
                                            <div key={vqi} className="text-[11px] bg-muted/20 p-2 rounded-lg border border-border/20">
                                                <p className="font-semibold text-foreground leading-tight mb-1">Q{vqi + 1}: {vq.question}</p>
                                                <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 opacity-80">
                                                    {vq.options.map((vo, voi) => (
                                                        <span key={voi} className={vq.answer === voi ? "text-success font-bold" : "text-muted-foreground"}>
                                                            {String.fromCharCode(65 + voi)}. {vo}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </>
                )}
            </div>

            <div className="grid grid-cols-2 gap-2 mb-4 relative z-10">
                <div className="bg-muted/30 rounded-lg p-2 flex items-center gap-2">
                    <Target className="w-3.5 h-3.5 text-primary/70" />
                    <span className="text-xs font-medium text-foreground">{quiz.questions} Questions</span>
                </div>
                <div className="bg-muted/30 rounded-lg p-2 flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-primary/70" />
                    <span className="text-xs font-medium text-foreground">{quiz.time} min</span>
                </div>
            </div>

            <div className="relative z-10 flex border-t border-border/50 pt-4 mt-auto gap-2">
                {isEditing ? (
                    <>
                        <Button size="sm" onClick={handleUpdate} disabled={updating} className="flex-1 h-8">
                            {updating ? <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> : <Check className="w-3 h-3 mr-1" />}
                            Save
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setIsEditing(false)} className="flex-1 h-8">
                            <X className="w-3 h-3 mr-1" />
                            Cancel
                        </Button>
                    </>
                ) : (
                    <>
                        <button
                            onClick={startEditing}
                            className="flex-1 flex justify-center items-center gap-2 text-xs font-medium text-muted-foreground hover:text-primary transition-colors"
                        >
                            <Edit2 className="w-3.5 h-3.5" /> Edit
                        </button>
                        <button
                            onClick={onDelete}
                            className="flex-1 flex justify-center items-center gap-2 text-xs font-medium text-muted-foreground hover:text-destructive transition-colors border-l border-border/50"
                        >
                            <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                    </>
                )}
            </div>
        </motion.div>
    );
}
