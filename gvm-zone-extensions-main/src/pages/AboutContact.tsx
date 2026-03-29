import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { GraduationCap, Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck, Download, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { getPlatformSettings } from "@/services/settingsService";

export default function AboutContact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [loading, setLoading] = useState(false);
  const [contactInfo, setContactInfo] = useState({
    email: "support@gvmzone.edu",
    phone: "+91 (123) 456-7890",
    location: "GVM College Campus, Mumbai, Maharashtra, India 400001"
  });

  useEffect(() => {
    getPlatformSettings().then(settings => {
      if (settings && settings.contactEmail) {
        setContactInfo(prev => ({ ...prev, email: settings.contactEmail }));
      }
    }).catch(err => console.error("Error loading contact settings:", err));
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all required fields.");
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.from("contact_messages").insert([
        {
          name: formData.name,
          email: formData.email,
          subject: formData.subject || "General Inquiry",
          message: formData.message,
          created_at: new Date().toISOString()
        }
      ]);

      if (error) throw error;

      toast.success("Message sent successfully! We'll get back to you soon.");
      setFormData({ name: "", email: "", subject: "", message: "" });
    } catch (err) {
      console.error("Error sending message:", err);
      toast.error("Failed to send message. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-16">
      
      {/* --- About Section --- */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-16 h-16 rounded-2xl mx-auto gradient-primary flex items-center justify-center shadow-lg shadow-primary/20 mb-6"
          >
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </motion.div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-foreground tracking-tight">
            About <span className="gradient-text pr-2">GVM Zone</span>
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto leading-relaxed">
            GVM Zone is a premier academic resource-sharing platform designed to empower students and faculty. By providing a centralized hub for study materials, we make learning more accessible and organized.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Mission & Vision */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-card p-8 group hover:border-primary/20 transition-colors"
          >
            <h3 className="font-display font-semibold text-xl mb-4 text-foreground flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-primary" /> Our Mission
            </h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              Our goal is to improve access to structured academic resources. We strive to bridge the gap between educators and learners by providing a seamless, secure, and intuitive platform for sharing notes, quizzes, and preparation materials.
            </p>

            <h3 className="font-display font-semibold text-xl mb-4 text-foreground mt-8">
              Project Information
            </h3>
            <div className="space-y-3 bg-primary/5 p-5 rounded-xl border border-primary/10">
              <div className="flex justify-between items-center border-b border-primary/10 pb-2">
                <span className="text-muted-foreground text-sm font-medium">Project Name</span>
                <span className="text-foreground font-semibold">GVM Zone</span>
              </div>
              <div className="flex justify-between items-center border-b border-primary/10 pb-2">
                <span className="text-muted-foreground text-sm font-medium">Developed By</span>
                <span className="text-foreground font-semibold">Shweta Yadav</span>
              </div>
              <div className="flex justify-between items-center border-b border-primary/10 pb-2">
                <span className="text-muted-foreground text-sm font-medium">Course</span>
                <span className="text-foreground font-semibold">BSc IT</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span className="text-muted-foreground text-sm font-medium">Academic Year</span>
                <span className="text-foreground font-semibold">2025–2026</span>
              </div>
            </div>
          </motion.div>

          {/* Key Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="glass-card p-8 group hover:border-primary/20 transition-colors"
          >
            <h3 className="font-display font-semibold text-xl mb-6 text-foreground flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-primary" /> Key Features
            </h3>
            
            <div className="grid gap-4">
              {[
                { icon: Download, title: "Upload & Download Materials", desc: "Easily distribute and access study resources." },
                { icon: Users, title: "Organized Subject Notes", desc: "Find exactly what you need with structured categorization." },
                { icon: ShieldCheck, title: "Secure User Authentication", desc: "Protected access roles for students and faculty." },
                { icon: GraduationCap, title: "Admin Management System", desc: "Comprehensive dashboard for oversight and control." },
              ].map((feature, idx) => (
                <div key={idx} className="flex gap-4 p-4 rounded-xl bg-background/50 border border-border/50 hover:bg-muted/50 transition-colors">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <feature.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-medium text-foreground text-sm mb-1">{feature.title}</h4>
                    <p className="text-xs text-muted-foreground">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* --- Contact Section --- */}
      <section className="space-y-8 pt-8 border-t border-border/50">
        <div className="text-center space-y-3">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-foreground">
            Contact Us
          </h2>
          <p className="text-muted-foreground text-sm sm:text-base max-w-xl mx-auto">
            Have questions, feedback, or need assistance? Reach out to us below.
          </p>
        </div>

        <div className="grid md:grid-cols-5 gap-8">
          {/* Contact Details */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="md:col-span-2 space-y-4"
          >
            <div className="glass-card p-6 flex items-start gap-4 group hover:border-primary/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Mail className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground text-sm mb-1">Email Support</h4>
                <p className="text-muted-foreground text-sm">{contactInfo.email}</p>
              </div>
            </div>

            <div className="glass-card p-6 flex items-start gap-4 group hover:border-primary/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <Phone className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground text-sm mb-1">Phone</h4>
                <p className="text-muted-foreground text-sm">{contactInfo.phone}</p>
              </div>
            </div>

            <div className="glass-card p-6 flex items-start gap-4 group hover:border-primary/20 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h4 className="font-medium text-foreground text-sm mb-1">Location</h4>
                <p className="text-muted-foreground text-sm leading-relaxed whitespace-pre-line">
                  {contactInfo.location}
                </p>
              </div>
            </div>
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="md:col-span-3 glass-card p-8 relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />
            
            <form className="relative z-10 space-y-5" onSubmit={handleSendMessage}>
              <div className="grid sm:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Full Name</label>
                  <Input 
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="John Doe" 
                    className="bg-background/50 border-border/50 focus:border-primary/30" 
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground">Email Address</label>
                  <Input 
                    type="email" 
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="john@example.com" 
                    className="bg-background/50 border-border/50 focus:border-primary/30" 
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Subject</label>
                <Input 
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="How can we help?" 
                  className="bg-background/50 border-border/50 focus:border-primary/30" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Message</label>
                <Textarea 
                  value={formData.message}
                  onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Write your message here..." 
                  className="min-h-[120px] resize-none bg-background/50 border-border/50 focus:border-primary/30"
                  required
                />
              </div>

              <Button 
                type="submit" 
                disabled={loading}
                className="w-full sm:w-auto gradient-primary text-primary-foreground border-0 btn-glow mt-2"
              >
                {loading ? "Sending..." : "Send Message"} <Send className="w-4 h-4 ml-2" />
              </Button>
            </form>
          </motion.div>
        </div>
      </section>

    </div>
  );
}
