import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, MessageSquare, Briefcase, Code, GraduationCap, RefreshCw, ChevronDown, ChevronUp } from "lucide-react";
import { Input } from "@/components/ui/input";
import { getAllQuestions } from "@/services/interviewService";
import { cn } from "@/lib/utils";

const CATEGORIES = ["All", "Technical Interview", "HR Interview", "Aptitude", "Company Specific"];

const categoryIcons: Record<string, React.ElementType> = {
    "All": Search,
    "Technical Interview": Code,
    "HR Interview": MessageSquare,
    "Aptitude": GraduationCap,
    "Company Specific": Briefcase,
};

export default function InterviewPrep() {
    const [questions, setQuestions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [activeCategory, setActiveCategory] = useState("All");
    const [expandedId, setExpandedId] = useState<string | null>(null);

    useEffect(() => {
        fetchQuestions();
    }, []);

    const fetchQuestions = async () => {
        try {
            setLoading(true);
            const data = await getAllQuestions();
            setQuestions(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const filteredQuestions = questions.filter(q => {
        const matchesSearch = q.question.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = activeCategory === "All" || q.category === activeCategory;
        return matchesSearch && matchesCategory;
    });

    return (
        <div className="space-y-8 max-w-5xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-foreground mb-2">Interview Preparation</h1>
                    <p className="text-muted-foreground text-sm sm:text-base">Practice common interview questions by category.</p>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search questions..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-9 h-11 bg-background/50 border-border/50 focus-visible:ring-primary/20 transition-all rounded-xl"
                    />
                </div>
                <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0 scrollbar-hide">
                    {CATEGORIES.map(cat => {
                        const Icon = categoryIcons[cat];
                        const isActive = activeCategory === cat;
                        return (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={cn(
                                    "flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 whitespace-nowrap border",
                                    isActive
                                        ? "bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20"
                                        : "bg-background/50 text-muted-foreground border-border/50 hover:bg-muted hover:text-foreground"
                                )}
                            >
                                <Icon className="w-4 h-4" />
                                {cat}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Questions List */}
            <div className="space-y-4">
                {loading ? (
                    <div className="h-40 flex items-center justify-center text-muted-foreground bg-muted/20 border border-border/50 rounded-2xl">
                        <RefreshCw className="w-6 h-6 animate-spin mr-3 opacity-50" /> Loading questions...
                    </div>
                ) : filteredQuestions.length === 0 ? (
                    <div className="h-48 flex flex-col items-center justify-center text-muted-foreground bg-muted/20 border border-border/50 rounded-2xl">
                        <MessageSquare className="w-10 h-10 opacity-20 mb-3" />
                        <p className="font-medium">No questions found.</p>
                        <p className="text-sm opacity-70 mt-1">Try adjusting your filters or search term.</p>
                    </div>
                ) : (
                    <div className="grid gap-3">
                        <AnimatePresence>
                            {filteredQuestions.map((q, i) => {
                                const Icon = categoryIcons[q.category] || MessageSquare;
                                const isExpanded = expandedId === q.id;

                                return (
                                    <motion.div
                                        key={q.id}
                                        layout
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, scale: 0.98 }}
                                        transition={{ delay: i * 0.03, duration: 0.2 }}
                                        className={cn(
                                            "glass-card overflow-hidden transition-colors duration-300",
                                            isExpanded ? "border-primary/30 shadow-md" : "hover:border-primary/20"
                                        )}
                                    >
                                        <button
                                            onClick={() => setExpandedId(isExpanded ? null : q.id)}
                                            className="w-full text-left p-5 flex items-start sm:items-center gap-4 focus:outline-none"
                                        >
                                            <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                                                <Icon className="w-5 h-5 text-primary" />
                                            </div>
                                            <div className="flex-1 min-w-0 pr-4">
                                                <div className="flex items-center gap-2 mb-1.5">
                                                    <span className="text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-md bg-muted text-muted-foreground">
                                                        {q.category}
                                                    </span>
                                                </div>
                                                <p className="text-foreground font-medium text-sm sm:text-base leading-snug">
                                                    {q.question}
                                                </p>
                                            </div>
                                            <div className="shrink-0 text-muted-foreground p-2 rounded-full hover:bg-muted transition-colors">
                                                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                                            </div>
                                        </button>
                                        
                                        <AnimatePresence>
                                            {isExpanded && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: "auto", opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="border-t border-border/50 bg-muted/10"
                                                >
                                                    <div className="p-5 pl-19 text-sm text-muted-foreground leading-relaxed">
                                                        <div className="bg-background/50 p-4 rounded-xl border border-border/50 inline-block w-full">
                                                            <div className="flex items-center gap-2 mb-2 text-primary font-medium text-xs uppercase tracking-wide">
                                                                <MessageSquare className="w-3.5 h-3.5" /> Practice Tip
                                                            </div>
                                                            Take a moment to formulate your answer before checking other resources or discussing with peers. Structure your answer using the STAR method (Situation, Task, Action, Result) if applicable.
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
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
