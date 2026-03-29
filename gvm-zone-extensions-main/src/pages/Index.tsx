import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { GraduationCap, BookOpen, Trophy, Brain, ArrowRight, Play, Users, Star, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";

const features = [
  { icon: BookOpen, title: "Smart Notes", desc: "Organized study materials with quick access" },
  { icon: Brain, title: "AI Quiz Engine", desc: "Test your knowledge with adaptive quizzes" },
  { icon: Trophy, title: "Gamification", desc: "Earn XP, badges and climb leaderboards" },
  { icon: Play, title: "Video Library", desc: "Curated video references by subject" },
];

const stats = [
  { value: "50+", label: "Students" },
  { value: "10+", label: "Notes" },
  { value: "5+", label: "Quizzes" },
  { value: "10+", label: "Subjects" },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const fadeUp = { hidden: { opacity: 0, y: 30 }, show: { opacity: 1, y: 0, transition: { duration: 0.5 } } };

export default function Index() {
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const heroY = useTransform(scrollYProgress, [0, 1], [0, 80]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);

  return (
    <div className="overflow-hidden">
      {/* Hero */}
      <section ref={heroRef} className="relative pt-16 pb-24 px-4">
        {/* Floating shapes with parallax */}
        <motion.div style={{ y: heroY }} className="absolute inset-0 pointer-events-none">
          <div className="float-shape w-80 h-80 -top-24 -right-24" />
          <div className="float-shape w-[28rem] h-[28rem] top-40 -left-48" style={{ animationDelay: "2s" }} />
          <div className="float-shape w-72 h-72 bottom-0 right-1/4" style={{ animationDelay: "4s" }} />
          <div className="float-shape w-48 h-48 top-1/3 right-10" style={{ animationDelay: "6s" }} />
        </motion.div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="container mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15, duration: 0.5 }}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold mb-8 border border-primary/15 backdrop-blur-sm"
            >
              <Star className="w-4 h-4 fill-primary/30" /> Premium Academic Platform
            </motion.div>
            <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-6 leading-[1.1] tracking-tight">
              Learn Smarter with<br />
              <span className="gradient-text">GVM ZONE</span>
            </h1>
            <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
              Your all-in-one academic companion — notes, quizzes, video lectures,
              gamified learning, and smart study planning.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/login">
                <Button size="lg" className="gradient-primary text-primary-foreground border-0 px-8 h-13 text-base font-semibold btn-glow shadow-xl shadow-primary/25 rounded-xl">
                  Get Started <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
              <Link to="/notes">
                <Button size="lg" variant="outline" className="px-8 h-13 text-base rounded-xl border-border/80 hover:border-primary/30 hover:bg-primary/5 transition-all duration-300">
                  Browse Content
                </Button>
              </Link>
            </div>
          </motion.div>

          {/* Stats */}
          <motion.div
            id="stats"
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-2 md:grid-cols-4 gap-5 mt-24 max-w-3xl mx-auto"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                className={`glass-card p-7 text-center hover-lift stat-gradient-${(i % 4) + 1}`}
              >
                <div className="font-display text-3xl md:text-4xl font-bold gradient-text mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-4 relative">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 text-accent text-xs font-semibold mb-4 uppercase tracking-wider">
              Features
            </div>
            <h2 className="font-display text-3xl md:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Everything You Need to Excel
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto text-lg">
              A comprehensive suite of academic tools designed to boost your performance.
            </p>
          </motion.div>
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-60px" }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features.map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="glass-card p-7 hover-lift group cursor-pointer"
              >
                <div className="w-13 h-13 rounded-2xl gradient-primary flex items-center justify-center mb-5 group-hover:scale-110 group-hover:shadow-lg group-hover:shadow-primary/20 transition-all duration-300">
                  <f.icon className="w-6 h-6 text-primary-foreground" />
                </div>
                <h3 className="font-display font-semibold text-foreground text-lg mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="gradient-primary rounded-3xl p-12 md:p-20 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 opacity-10">
              <div className="absolute w-48 h-48 rounded-full bg-primary-foreground top-10 right-10 blur-xl" />
              <div className="absolute w-72 h-72 rounded-full bg-primary-foreground bottom-0 left-0 -translate-x-1/2 translate-y-1/2 blur-xl" />
              <div className="absolute w-32 h-32 rounded-full bg-primary-foreground top-1/2 left-1/3 blur-lg" />
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-primary-foreground mb-5 tracking-tight">
                Ready to Ace Your Academics?
              </h2>
              <p className="text-primary-foreground/80 mb-10 max-w-lg mx-auto text-lg">
                Join thousands of students already using GVM ZONE to supercharge their learning.
              </p>
              <Link to="/login">
                <Button size="lg" variant="secondary" className="px-10 h-13 text-base font-semibold rounded-xl shadow-xl hover:shadow-2xl transition-shadow duration-300">
                  Get Started Free <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/50 py-10 px-4">
        <div className="container mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg gradient-primary flex items-center justify-center">
              <GraduationCap className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-display font-semibold text-foreground">GVM ZONE</span>
          </div>
          <p>© 2026 GVM ZONE. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
