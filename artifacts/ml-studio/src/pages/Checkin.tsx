import { useEffect } from "react";
import { useSubmitCheckin } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { motion, AnimatePresence } from "framer-motion";
import { cn, formatRiskScore } from "@/lib/utils";
import confetti from "canvas-confetti";
import { useForm } from "react-hook-form";
import { CheckinInput } from "@workspace/api-client-react";
import { Loader2, ArrowRight, CheckCircle2, Zap } from "lucide-react";
import { Link, useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

const QUESTIONS = [
  { id: 'highScreenTime', emoji: '📱', question: 'Do you use screens for 6+ hours daily?', desc: 'Includes phone, laptop, tablet' },
  { id: 'heavySocialMedia', emoji: '📲', question: 'Do you spend 3+ hours on social media?', desc: 'Instagram, TikTok, Twitter, etc.' },
  { id: 'gaming', emoji: '🎮', question: 'Do you game for 2+ hours per day?', desc: 'Video games, mobile games' },
  { id: 'poorSleep', emoji: '😴', question: 'Do you sleep less than 6 hours a night?', desc: 'Chronic sleep deprivation' },
  { id: 'nightPhoneChecks', emoji: '🌙', question: 'Do you check your phone during sleep hours?', desc: 'Waking up to check notifications' },
  { id: 'compulsiveChecking', emoji: '🔄', question: 'Do you check apps 10+ times per hour?', desc: 'Compulsive habit checking' },
  { id: 'lateNightUsage', emoji: '🦉', question: 'Do you use your phone after 11 PM regularly?', desc: 'Late night scrolling' },
  { id: 'highNotifications', emoji: '🔔', question: 'Do you get 100+ notifications per day?', desc: 'High notification volume' },
  { id: 'heavyStreaming', emoji: '📺', question: 'Do you stream video for 3+ hours daily?', desc: 'Netflix, YouTube, etc.' },
];

export default function Checkin() {
  const submitMutation = useSubmitCheckin({ request: { credentials: "include" } });
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  const { register, handleSubmit, setValue, watch, formState: { isValid } } = useForm<CheckinInput>({
    defaultValues: {
       highScreenTime: false, heavySocialMedia: false, gaming: false, poorSleep: false,
       nightPhoneChecks: false, compulsiveChecking: false, lateNightUsage: false,
       highNotifications: false, heavyStreaming: false, age: 22
    }
  });

  const onSubmit = (data: CheckinInput) => {
    submitMutation.mutate({ data }, {
      onSuccess: () => {
         // Invalidate dashboard queries so they refresh
         queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
         queryClient.invalidateQueries({ queryKey: ["/api/checkin/history"] });
         
         const duration = 3000;
         const end = Date.now() + duration;

         const frame = () => {
            confetti({
               particleCount: 5,
               angle: 60,
               spread: 55,
               origin: { x: 0, y: 0.8 },
               colors: ['#00ffff', '#9632ff', '#f97316']
            });
            confetti({
               particleCount: 5,
               angle: 120,
               spread: 55,
               origin: { x: 1, y: 0.8 },
               colors: ['#00ffff', '#9632ff', '#f97316']
            });
            if (Date.now() < end) requestAnimationFrame(frame);
         };
         frame();
      }
    });
  };

  const result = submitMutation.data;

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
           <AnimatePresence mode="wait">
             {!result ? (
               <motion.div key="form" initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-50, filter: "blur(10px)"}}>
                 <div className="text-center mb-12 mt-4">
                    <h1 className="text-5xl font-display font-bold mb-4 drop-shadow-md">Daily Check-In</h1>
                    <p className="text-xl text-muted-foreground">Calibrate your neural parameters. Answer honestly to maintain your streak.</p>
                 </div>

                 {submitMutation.error && (
                   <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="mb-8 p-6 bg-destructive/10 border-2 border-destructive text-destructive rounded-2xl text-center font-bold text-lg shadow-[0_0_30px_rgba(255,0,0,0.2)]">
                     {submitMutation.error.message || "Diagnostic failed. You may have already logged data today."}
                   </motion.div>
                 )}

                 <form onSubmit={handleSubmit(onSubmit)} className="space-y-10 pb-20">
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                       {QUESTIONS.map((q, i) => {
                          const val = watch(q.id as keyof CheckinInput);
                          return (
                            <motion.div 
                              initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: i * 0.05}}
                              key={q.id} 
                              className={cn(
                                "glass-card p-8 rounded-3xl flex flex-col text-center transition-all duration-300 transform", 
                                val ? "border-primary shadow-[0_0_30px_rgba(0,255,255,0.15)] -translate-y-1 bg-primary/5" : ""
                              )}
                            >
                               <div className="text-6xl mb-6 drop-shadow-2xl">{q.emoji}</div>
                               <h3 className="font-bold text-lg text-foreground mb-2 leading-tight">{q.question}</h3>
                               <p className="text-sm text-muted-foreground mb-8 font-medium">{q.desc}</p>
                               <div className="flex gap-4 mt-auto">
                                  <button type="button" onClick={() => setValue(q.id as any, true)} className={cn("flex-1 py-4 rounded-xl font-bold text-sm transition-all duration-300", val === true ? "bg-primary text-primary-foreground glow-primary shadow-lg" : "bg-card border-2 border-border text-muted-foreground hover:bg-muted hover:text-foreground")}>YES</button>
                                  <button type="button" onClick={() => setValue(q.id as any, false)} className={cn("flex-1 py-4 rounded-xl font-bold text-sm transition-all duration-300", val === false ? "bg-secondary text-secondary-foreground shadow-lg border-2 border-transparent" : "bg-card border-2 border-border text-muted-foreground hover:bg-muted hover:text-foreground")}>NO</button>
                               </div>
                            </motion.div>
                          )
                       })}
                       
                       <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay: QUESTIONS.length * 0.05}} className="glass-card p-8 rounded-3xl flex flex-col text-center justify-center items-center bg-accent/5">
                          <div className="text-6xl mb-6 drop-shadow-2xl">🎂</div>
                          <h3 className="font-bold text-lg text-foreground mb-2 leading-tight">What is your age?</h3>
                          <p className="text-sm text-muted-foreground mb-6 font-medium">For baseline comparison</p>
                          <input type="number" {...register('age', { valueAsNumber: true, min: 10, max: 100 })} className="w-32 bg-background border-2 border-border text-center text-3xl font-display font-bold py-4 rounded-2xl focus:ring-4 focus:ring-accent/30 focus:border-accent outline-none transition-all shadow-inner" />
                       </motion.div>
                    </div>

                    <div className="fixed bottom-0 left-0 w-full p-6 bg-background/80 backdrop-blur-xl border-t border-border z-40 flex justify-center">
                       <button 
                         type="submit" 
                         disabled={submitMutation.isPending} 
                         className="w-full max-w-sm px-8 py-5 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-2xl font-black text-xl tracking-wider hover:shadow-[0_0_40px_rgba(0,255,255,0.4)] hover:-translate-y-1 transition-all duration-300 disabled:opacity-50 disabled:transform-none flex items-center justify-center gap-3"
                       >
                         {submitMutation.isPending ? <Loader2 className="animate-spin w-7 h-7" /> : <Zap className="w-7 h-7" />}
                         {submitMutation.isPending ? "ANALYZING DATA..." : "SUBMIT LOG"}
                       </button>
                    </div>
                 </form>
               </motion.div>
             ) : (
               <motion.div key="result" initial={{opacity:0, scale:0.8, filter: "blur(20px)"}} animate={{opacity:1, scale:1, filter: "blur(0px)"}} transition={{type: "spring", bounce: 0.4}} className="max-w-3xl mx-auto space-y-8 py-10">
                 
                 <div className="text-center mb-10 space-y-4">
                    <motion.div initial={{scale:0}} animate={{scale:1}} transition={{delay:0.3, type:"spring"}} className="inline-flex items-center justify-center w-24 h-24 bg-success/20 rounded-full border-4 border-success mb-2 glow-primary">
                       <CheckCircle2 className="w-12 h-12 text-success" />
                    </motion.div>
                    <h2 className="text-5xl font-display font-bold text-foreground">Diagnostic Complete</h2>
                    
                    <motion.div initial={{y:20, opacity:0}} animate={{y:0, opacity:1}} transition={{delay:0.6}} className="flex justify-center items-center gap-4 text-3xl font-display font-bold pt-4">
                       <span className="text-primary drop-shadow-[0_0_15px_rgba(0,255,255,0.5)]">+{result.pointsEarned} PTS</span>
                       {result.bonusPoints > 0 && <span className="text-accent px-4 py-1 rounded-full bg-accent/20 text-xl border border-accent/50">+{result.bonusPoints} Bonus!</span>}
                    </motion.div>
                 </div>

                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                    <motion.div initial={{x:-50, opacity:0}} animate={{x:0, opacity:1}} transition={{delay:0.8}} className="glass-card p-10 rounded-3xl text-center relative overflow-hidden flex flex-col justify-center">
                       <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4">Addiction Level</p>
                       <h3 className={cn("text-5xl font-display font-black uppercase drop-shadow-lg", formatRiskScore(result.riskScore).color)}>{result.addictionLevel}</h3>
                       <div className={cn("absolute bottom-0 left-0 h-2 w-full", formatRiskScore(result.riskScore).bg)} />
                    </motion.div>
                    
                    <motion.div initial={{x:50, opacity:0}} animate={{x:0, opacity:1}} transition={{delay:0.8}} className="glass-card p-10 rounded-3xl text-center flex flex-col justify-center items-center relative overflow-hidden">
                       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary/10 to-transparent"></div>
                       <p className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-4 relative z-10">Risk Score</p>
                       <div className="text-7xl font-display font-black text-foreground drop-shadow-xl relative z-10">{result.riskScore.toFixed(0)}<span className="text-3xl text-muted-foreground">/100</span></div>
                    </motion.div>
                 </div>

                 <motion.div initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{delay:1.0}} className="glass-card p-8 rounded-3xl bg-gradient-to-r from-card to-card border-l-4 border-l-primary">
                    <p className="text-xl text-center font-medium leading-relaxed">{result.message}</p>
                 </motion.div>

                 {result.recommendations?.length > 0 && (
                   <motion.div initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{delay:1.2}} className="glass-card p-8 rounded-3xl">
                      <h4 className="font-bold font-display text-lg mb-6 uppercase tracking-widest text-primary flex items-center gap-3">
                         <Zap className="w-5 h-5" /> Recommended Protocol
                      </h4>
                      <ul className="space-y-4">
                        {result.recommendations.map((r, i) => (
                          <li key={i} className="flex items-start gap-4 text-base text-foreground/90 bg-background/60 p-4 rounded-xl border border-border/50 hover:border-primary/30 transition-colors">
                            <div className="mt-1 w-2 h-2 rounded-full bg-primary shadow-[0_0_8px_rgba(0,255,255,0.8)] shrink-0" />
                            <span className="font-medium">{r}</span>
                          </li>
                        ))}
                      </ul>
                   </motion.div>
                 )}

                 <motion.div initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{delay:1.5}} className="flex justify-center pt-8 pb-12">
                    <Link href="/dashboard" className="px-10 py-5 bg-card hover:bg-secondary text-foreground border-2 border-border hover:border-primary rounded-2xl font-black tracking-widest uppercase transition-all duration-300 flex items-center gap-3 hover:scale-105">
                       Access Dashboard <ArrowRight className="w-6 h-6" />
                    </Link>
                 </motion.div>
                 
               </motion.div>
             )}
           </AnimatePresence>
        </div>
      </Layout>
    </ProtectedRoute>
  );
}
