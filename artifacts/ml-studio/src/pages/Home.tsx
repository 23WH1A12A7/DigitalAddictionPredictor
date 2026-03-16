import { motion } from "framer-motion";
import { Link } from "wouter";
import { Brain, LineChart, ActivitySquare, ShieldAlert } from "lucide-react";
import { Layout } from "@/components/Layout";

export default function Home() {
  return (
    <Layout>
      <div className="relative flex-1 flex flex-col">
        {/* Background Image */}
        <div className="absolute inset-0 z-[-1]">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Abstract neural network" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex-1 flex flex-col justify-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-semibold mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              v1.0.0 Prediction Engine Active
            </div>
            
            <h1 className="text-5xl md:text-7xl font-bold font-display leading-tight mb-6">
              Predict & Prevent <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
                Digital Burnout.
              </span>
            </h1>
            
            <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-2xl">
              An AI-powered diagnostic engine that analyzes behavioral multimodal data 
              to detect early signs of digital addiction, irregular sleep patterns, 
              and screen-time anomalies.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link 
                href="/predictor"
                className="px-8 py-4 rounded-xl font-bold bg-primary text-primary-foreground hover:bg-primary/90 glow-primary transition-all flex items-center gap-2"
              >
                <ActivitySquare className="w-5 h-5" />
                Run Diagnostics
              </Link>
              <Link 
                href="/trends"
                className="px-8 py-4 rounded-xl font-bold bg-card border border-border hover:bg-muted transition-all flex items-center gap-2"
              >
                <LineChart className="w-5 h-5" />
                Analyze Trends
              </Link>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32">
            {[
              {
                icon: Brain,
                title: "Behavioral ML Models",
                desc: "Utilizing Random Forest ensembles to categorize addiction severity with high confidence.",
                color: "text-primary",
                bg: "bg-primary/10"
              },
              {
                icon: LineChart,
                title: "Time-Series Forecasting",
                desc: "Predict future risk vectors based on historical usage patterns and habit loops.",
                color: "text-accent",
                bg: "bg-accent/10"
              },
              {
                icon: ShieldAlert,
                title: "Proactive Intervention",
                desc: "Receive actionable insights and personalized recommendations before burnout occurs.",
                color: "text-warning",
                bg: "bg-warning/10"
              }
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 + (idx * 0.1) }}
                className="glass-card p-8 rounded-2xl relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
              >
                <div className={`absolute top-0 right-0 w-32 h-32 ${feature.bg} rounded-full blur-3xl -mr-16 -mt-16 transition-opacity group-hover:opacity-100 opacity-50`} />
                <div className={`p-3 rounded-xl ${feature.bg} w-fit mb-6 border border-white/5`}>
                  <feature.icon className={`w-6 h-6 ${feature.color}`} />
                </div>
                <h3 className="text-xl font-bold mb-3">{feature.title}</h3>
                <p className="text-muted-foreground leading-relaxed">
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
