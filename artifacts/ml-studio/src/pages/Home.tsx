import { useAuth } from "@workspace/replit-auth-web";
import { useLocation } from "wouter";
import { useEffect } from "react";
import { BrainCircuit, Activity, ShieldCheck, Zap, TrendingUp } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const { isAuthenticated, isLoading, login } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      setLocation("/dashboard");
    }
  }, [isLoading, isAuthenticated, setLocation]);

  if (isLoading) return null;

  return (
    <div className="min-h-screen relative flex items-center justify-center overflow-hidden bg-background">
      <div className="absolute inset-0 z-0">
         {/* using generated image */}
         <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            className="w-full h-full object-cover opacity-20 mix-blend-screen" 
            alt="Gamified Data Grid Background" 
         />
         <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/80 to-background" />
      </div>
      
      <div className="relative z-10 max-w-5xl mx-auto px-4 text-center">
         <motion.div initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{duration:0.6}} className="mb-8 flex justify-center">
            <div className="w-24 h-24 bg-card/80 backdrop-blur-xl rounded-3xl flex items-center justify-center border border-primary/30 glow-primary shadow-2xl">
               <BrainCircuit className="w-12 h-12 text-primary" />
            </div>
         </motion.div>
         
         <motion.h1 initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{duration:0.6, delay:0.1}} className="text-6xl md:text-8xl font-display font-bold text-foreground mb-6 tracking-tight drop-shadow-lg">
           Predict & Prevent <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-cyan-400 to-accent">Digital Burnout</span>
         </motion.h1>
         
         <motion.p initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{duration:0.6, delay:0.2}} className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto font-medium">
           An AI-powered diagnostic engine that gamifies your mental health. Track daily habits, build streaks, and stay mindful of your digital wellbeing.
         </motion.p>
         
         <motion.div initial={{y:30, opacity:0}} animate={{y:0, opacity:1}} transition={{duration:0.6, delay:0.3}} className="flex flex-col sm:flex-row justify-center gap-4 mb-20">
           <button 
             onClick={login} 
             className="px-10 py-5 rounded-2xl font-bold text-lg bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-[0_0_30px_rgba(0,255,255,0.3)] hover:shadow-[0_0_50px_rgba(0,255,255,0.5)] hover:-translate-y-1 hover:scale-105 transition-all duration-300 flex items-center justify-center gap-3"
           >
             <Zap className="w-6 h-6" /> Authenticate to Begin
           </button>
         </motion.div>

         <motion.div initial={{y:40, opacity:0}} animate={{y:0, opacity:1}} transition={{duration:0.8, delay:0.5}} className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="bg-card/50 backdrop-blur-md p-6 rounded-2xl border border-border">
               <Activity className="w-8 h-8 text-primary mb-4" />
               <h3 className="font-bold text-lg mb-2 font-display">AI Pattern Analysis</h3>
               <p className="text-sm text-muted-foreground">Advanced Gradient Boosting model detects subtle behavioral anomalies before addiction forms.</p>
            </div>
            <div className="bg-card/50 backdrop-blur-md p-6 rounded-2xl border border-border">
               <ShieldCheck className="w-8 h-8 text-success mb-4" />
               <h3 className="font-bold text-lg mb-2 font-display">Streak Gamification</h3>
               <p className="text-sm text-muted-foreground">Build healthy habits by checking in daily. Earn points, level up, and unlock achievements.</p>
            </div>
            <div className="bg-card/50 backdrop-blur-md p-6 rounded-2xl border border-border">
               <TrendingUp className="w-8 h-8 text-accent mb-4" />
               <h3 className="font-bold text-lg mb-2 font-display">Predictive Analytics</h3>
               <p className="text-sm text-muted-foreground">Visualize your 14-day history and see AI forecasts of your future risk trajectory.</p>
            </div>
         </motion.div>
      </div>
    </div>
  );
}
