import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit2, Search, MessageSquare, Briefcase, Code, GraduationCap, RefreshCw, X, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAuth } from "@/contexts/AuthContext";
import { getAllQuestions, createQuestion, deleteQuestion, updateQuestion } from "@/services/interviewService";
import { toast } from "sonner";
import { formatDistanceToNow } from "date-fns";

const CATEGORIES = ["Technical Interview", "HR Interview", "Aptitude", "Company Specific"];

const categoryIcons: Record<string, React.ElementType> = {
    "Technical Interview": Code,
    "HR Interview": MessageSquare,
    "Aptitude": GraduationCap,
    "Company Specific": Briefcase,
};

export default function ManageInterviewPrep() {
    const { userProfile, getSupabaseForRole } = useAuth();
    const [questions, setQuestions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");

    // New Question State
    const [newQuestion, setNewQuestion] = useState("");
    const [newCategory, setNewCategory] = useState(CATEGORIES[0]);

    // Editing State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState({ question: "", category: "" });
    const [updating, setUpdating] = useState(false);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        if (!userProfile?.role) return;
        const client = getSupabaseForRole(userProfile.role);
        try {
            setLoading(true);
            const data = await getAllQuestions(client);
            setQuestions(data);
        } catch (error) {
            console.error("Fetch Questions Error:", error);
            toast.error("Failed to load interview questions");
        } finally {
            setLoading(false);
        }
    };

    const handleAddQuestion = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newQuestion.trim() || !userProfile?.role) return;

        setSubmitting(true);
        const client = getSupabaseForRole(userProfile.role);
        try {
            await createQuestion(newCategory, newQuestion.trim(), userProfile.uid, client);
            toast.success("Question added successfully!");
            setNewQuestion("");
            fetchQuestions(); // Refresh list
        } catch (error) {
            console.error("Add Question Error:", error);
            toast.error(error instanceof Error ? error.message : "Failed to add question");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this question?")) return;
        if (!userProfile?.role) return;
        const client = getSupabaseForRole(userProfile.role);
        try {
            await deleteQuestion(id, client);
            toast.success("Question deleted");
            setQuestions(questions.filter(q => q.id !== id));
        } catch (error) {
            console.error("Delete Question Error:", error);
            toast.error("Failed to delete question");
        }
    };

    const handleUpdate = async (id: string) => {
        if (!editForm.question.trim() || !userProfile?.role) return;
        setUpdating(true);
        const client = getSupabaseForRole(userProfile.role);
        try {
            await updateQuestion(id, {
                question: editForm.question.trim(),
                category: editForm.category
            }, client);
            toast.success("Question updated successfully");
            setEditingId(null);
            fetchQuestions();
        } catch (error) {
            console.error("Update Question Error:", error);
            toast.error("Failed to update question");
        } finally {
            setUpdating(false);
        }
    };

    const startEditing = (q: any) => {
        setEditingId(q.id);
        setEditForm({ question: q.question, category: q.category });
    };

    const filteredQuestions = questions.filter(q =>
        q.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        q.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-8">
            <div>
                <h1 className="font-display text-2xl font-bold text-foreground">Manage Interview Prep</h1>
                <p className="text-muted-foreground text-sm">Add or remove interview questions for students to practice.</p>
            </div>

            {/* Add New Question */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-card p-6 border-l-4 border-l-primary/60">
                <h2 className="font-display font-semibold text-lg mb-4">Add New Question</h2>
                <form onSubmit={handleAddQuestion} className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-full sm:w-1/4">
                        <Select value={newCategory} onValueChange={setNewCategory}>
                            <SelectTrigger className="w-full bg-background border-border">
                                <SelectValue placeholder="Category" />
                            </SelectTrigger>
                            <SelectContent>
                                {CATEGORIES.map(cat => (
                                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="flex-1 w-full">
                        <Input
                            placeholder="E.g., What are the four pillars of OOP?"
                            value={newQuestion}
                            onChange={(e) => setNewQuestion(e.target.value)}
                            className="w-full"
                        />
                    </div>
                    <Button type="submit" disabled={submitting || !newQuestion.trim()} className="w-full sm:w-auto gradient-primary text-primary-foreground border-0 shadow-md">
                        {submitting ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                        Add Question
                    </Button>
                </form>
            </motion.div>

            {/* Questions List */}
            <div className="space-y-4">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <h2 className="font-display font-semibold text-lg">Existing Questions ({questions.length})</h2>
                    <div className="relative w-full sm:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                            placeholder="Search questions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 h-9"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="h-40 flex items-center justify-center text-muted-foreground bg-muted/20 border border-border/50 rounded-xl">
                        <RefreshCw className="w-6 h-6 animate-spin mr-3 opacity-50" /> Loading questions...
                    </div>
                ) : filteredQuestions.length === 0 ? (
                    <div className="h-40 flex flex-col items-center justify-center text-muted-foreground bg-muted/20 border border-border/50 rounded-xl">
                        <MessageSquare className="w-8 h-8 opacity-20 mb-3" />
                        <p>No questions found.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        <AnimatePresence>
                            {filteredQuestions.map((q) => {
                                const Icon = categoryIcons[q.category] || MessageSquare;
                                return (
                                    <motion.div
                                        key={q.id}
                                        layout
                                        initial={{ opacity: 0, scale: 0.98 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="glass-card p-5 group hover:border-primary/20 transition-colors flex items-start gap-4"
                                    >
                                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                                            <Icon className="w-5 h-5 text-primary" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                                                    {q.category}
                                                </span>
                                                <span className="text-[11px] text-muted-foreground/60">
                                                    {formatDistanceToNow(new Date(q.created_at || Date.now()), { addSuffix: true })}
                                                </span>
                                            </div>
                                            {editingId === q.id ? (
                                                <div className="space-y-3 mt-2">
                                                    <Select value={editForm.category} onValueChange={(v) => setEditForm(prev => ({ ...prev, category: v }))}>
                                                        <SelectTrigger className="w-full h-9 bg-background/50 border-border/50">
                                                            <SelectValue placeholder="Category" />
                                                        </SelectTrigger>
                                                        <SelectContent>
                                                            {CATEGORIES.map(cat => (
                                                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                                                            ))}
                                                        </SelectContent>
                                                    </Select>
                                                    <Input
                                                        value={editForm.question}
                                                        onChange={(e) => setEditForm(prev => ({ ...prev, question: e.target.value }))}
                                                        className="w-full"
                                                        placeholder="Question text..."
                                                    />
                                                    <div className="flex gap-2">
                                                        <Button size="sm" onClick={() => handleUpdate(q.id)} disabled={updating} className="h-8">
                                                            {updating ? <RefreshCw className="w-3 h-3 mr-1 animate-spin" /> : <Check className="w-3 h-3 mr-1" />}
                                                            Save
                                                        </Button>
                                                        <Button size="sm" variant="ghost" onClick={() => setEditingId(null)} className="h-8">
                                                            <X className="w-3 h-3 mr-1" />
                                                            Cancel
                                                        </Button>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-foreground font-medium text-sm md:text-base leading-snug">{q.question}</p>
                                            )}
                                        </div>
                                        <div className="flex flex-col gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                            {!editingId && (
                                                <button
                                                    onClick={() => startEditing(q)}
                                                    className="p-2 text-muted-foreground hover:bg-primary/10 hover:text-primary rounded-lg transition-colors"
                                                    title="Edit question"
                                                >
                                                    <Edit2 className="w-4 h-4" />
                                                </button>
                                            )}
                                            <button
                                                onClick={() => handleDelete(q.id)}
                                                className="p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-lg transition-colors"
                                                title="Delete question"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>
                )}
            </div>
        </div>
    );
}
