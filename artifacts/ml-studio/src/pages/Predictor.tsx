import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Activity, AlertTriangle, Cpu, CheckCircle2, ChevronRight, 
  Smartphone, Gamepad2, Moon, Bell, Loader2
} from "lucide-react";
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell 
} from "recharts";
import { usePredictAddiction, useGetSampleData } from "@workspace/api-client-react";
import type { BehaviorInput } from "@workspace/api-client-react/src/generated/api.schemas";
import { Layout } from "@/components/Layout";
import { cn, formatRiskScore } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Predictor() {
  const { toast } = useToast();
  const { refetch: fetchSampleData, isFetching: isFetchingSample } = useGetSampleData({
    query: { enabled: false }
  });
  
  const predictMutation = usePredictAddiction();
  
  const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm<BehaviorInput>({
    defaultValues: {
      screenTimeHours: 4,
      socialMediaHours: 2,
      gamingHours: 1,
      sleepHours: 7.5,
      wakeUpCount: 1,
      appsCheckedPerHour: 5,
      lateNightUsage: false,
      age: 22,
      notificationsPerDay: 50,
      streamingHours: 1
    }
  });

  const onSubmit = (data: BehaviorInput) => {
    predictMutation.mutate({ data }, {
      onError: (err) => {
        toast({
          title: "Prediction Failed",
          description: err.message || "Could not process data.",
          variant: "destructive"
        });
      }
    });
  };

  const loadSample = async () => {
    const { data } = await fetchSampleData();
    if (data?.behaviorInput) {
      reset(data.behaviorInput);
      toast({ title: "Sample Data Loaded", description: "Form populated with high-risk profile." });
    }
  };

  const result = predictMutation.data;
  const isPending = predictMutation.isPending;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1">
        
        <div className="mb-8">
          <h1 className="text-3xl font-display font-bold flex items-center gap-3">
            <Cpu className="text-primary w-8 h-8" />
            Diagnostic Model
          </h1>
          <p className="text-muted-foreground mt-2">Input behavioral metrics to run the classification model.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT: Input Form */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold border-b border-border pb-2 w-full flex justify-between items-center">
                  <span>Input Parameters</span>
                  <button 
                    onClick={loadSample}
                    disabled={isFetchingSample}
                    className="text-xs font-mono bg-secondary hover:bg-secondary/80 px-3 py-1 rounded text-secondary-foreground transition-colors flex items-center gap-2"
                  >
                    {isFetchingSample ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                    LOAD_SAMPLE
                  </button>
                </h2>
              </div>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
                
                <div className="grid grid-cols-2 gap-4">
                  <FormInput 
                    label="Screen Time (hrs)" icon={Smartphone} type="number" step="0.1"
                    {...register("screenTimeHours", { valueAsNumber: true, min: 0, max: 24 })} 
                  />
                  <FormInput 
                    label="Social Media (hrs)" icon={Activity} type="number" step="0.1"
                    {...register("socialMediaHours", { valueAsNumber: true, min: 0, max: 24 })} 
                  />
                  <FormInput 
                    label="Gaming (hrs)" icon={Gamepad2} type="number" step="0.1"
                    {...register("gamingHours", { valueAsNumber: true, min: 0, max: 24 })} 
                  />
                  <FormInput 
                    label="Sleep (hrs)" icon={Moon} type="number" step="0.1"
                    {...register("sleepHours", { valueAsNumber: true, min: 0, max: 24 })} 
                  />
                  <FormInput 
                    label="Night Wakes" type="number"
                    {...register("wakeUpCount", { valueAsNumber: true, min: 0 })} 
                  />
                  <FormInput 
                    label="App Checks/Hr" type="number"
                    {...register("appsCheckedPerHour", { valueAsNumber: true, min: 0 })} 
                  />
                  <FormInput 
                    label="Notifications/Day" icon={Bell} type="number"
                    {...register("notificationsPerDay", { valueAsNumber: true, min: 0 })} 
                  />
                  <FormInput 
                    label="Age" type="number"
                    {...register("age", { valueAsNumber: true, min: 10, max: 100 })} 
                  />
                </div>

                <div className="flex items-center justify-between p-4 bg-background/50 rounded-xl border border-border">
                  <div>
                    <label className="font-semibold text-sm block">Late Night Usage</label>
                    <span className="text-xs text-muted-foreground">Consistent phone use after 11 PM</span>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" {...register("lateNightUsage")} />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary glow-primary"></div>
                  </label>
                </div>

                <button 
                  type="submit" 
                  disabled={isPending}
                  className="w-full py-4 mt-4 bg-primary text-primary-foreground rounded-xl font-bold tracking-wide hover:bg-primary/90 hover:glow-primary transition-all disabled:opacity-50 flex justify-center items-center gap-2"
                >
                  {isPending ? (
                    <><Loader2 className="animate-spin w-5 h-5" /> PROCESSING DATA...</>
                  ) : (
                    <><Cpu className="w-5 h-5" /> INITIALIZE PREDICTION</>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: Results Dashboard */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                  className="h-full min-h-[500px] glass-card rounded-2xl flex flex-col items-center justify-center text-muted-foreground border-dashed"
                >
                  <Activity className="w-16 h-16 mb-4 opacity-20" />
                  <p className="font-mono text-sm tracking-widest uppercase">AWAITING INPUT DATA</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  transition={{ duration: 0.5, staggerChildren: 0.1 }}
                  className="space-y-6"
                >
                  {/* Top KPIs */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="glass-card p-6 rounded-2xl relative overflow-hidden">
                      <p className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wider">Addiction Level</p>
                      <h3 className="text-4xl font-display font-bold capitalize text-foreground">
                        {result.addictionLevel}
                      </h3>
                      <div className="absolute bottom-0 left-0 h-1 w-full bg-border">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: "100%" }} 
                          className={cn("h-full", formatRiskScore(result.riskScore).color.replace('text-', 'bg-'))} 
                        />
                      </div>
                    </div>
                    
                    <div className="glass-card p-6 rounded-2xl flex items-center justify-between">
                      <div>
                        <p className="text-sm font-mono text-muted-foreground mb-1 uppercase tracking-wider">Risk Score</p>
                        <h3 className="text-4xl font-display font-bold">
                          {result.riskScore.toFixed(1)}<span className="text-xl text-muted-foreground">/100</span>
                        </h3>
                      </div>
                      <div className="w-16 h-16 rounded-full border-4 border-muted flex items-center justify-center relative">
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <circle 
                            cx="30" cy="30" r="28" fill="none" strokeWidth="4"
                            stroke={formatRiskScore(result.riskScore).hex}
                            strokeDasharray="175"
                            strokeDashoffset={175 - (175 * result.riskScore) / 100}
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <span className="text-sm font-bold">{Math.round(result.riskScore)}%</span>
                      </div>
                    </div>
                  </div>

                  {result.alert && (
                    <motion.div 
                      initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                      className="bg-destructive/10 border border-destructive/30 p-4 rounded-xl flex items-start gap-3 text-destructive"
                    >
                      <AlertTriangle className="w-6 h-6 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold">Automated Alert Triggered</h4>
                        <p className="text-sm opacity-90">{result.alert}</p>
                      </div>
                    </motion.div>
                  )}

                  {/* Charts & Details Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Feature Importances */}
                    <div className="glass-card p-6 rounded-2xl">
                      <h4 className="font-semibold border-b border-border pb-2 mb-4 text-sm uppercase tracking-wider">Driver Analysis</h4>
                      <div className="h-[200px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={result.featureImportances.slice(0, 5)} layout="vertical" margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                            <XAxis type="number" hide />
                            <YAxis dataKey="feature" type="category" axisLine={false} tickLine={false} tick={{ fill: '#888', fontSize: 10 }} width={100} />
                            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.05)' }} contentStyle={{ backgroundColor: '#111', border: '1px solid #333' }} />
                            <Bar dataKey="importance" radius={[0, 4, 4, 0]}>
                              {result.featureImportances.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={`hsl(190, 90%, ${50 - index*5}%)`} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Contributing Factors */}
                    <div className="glass-card p-6 rounded-2xl flex flex-col">
                      <h4 className="font-semibold border-b border-border pb-2 mb-4 text-sm uppercase tracking-wider">Key Factors</h4>
                      <div className="flex-1 overflow-y-auto pr-2 space-y-3">
                        {result.contributingFactors.map((factor, i) => (
                          <div key={i} className="flex items-center justify-between p-2 rounded bg-background/50 border border-border/50">
                            <span className="text-sm">{factor.name}</span>
                            <span className={cn(
                              "text-xs px-2 py-0.5 rounded uppercase font-bold",
                              factor.severity === 'high' ? 'bg-destructive/20 text-destructive' :
                              factor.severity === 'moderate' ? 'bg-warning/20 text-warning' :
                              'bg-success/20 text-success'
                            )}>
                              {factor.severity}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recommendations */}
                  <div className="glass-card p-6 rounded-2xl">
                    <h4 className="font-semibold border-b border-border pb-2 mb-4 text-sm uppercase tracking-wider">Intervention Protocol</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {result.recommendations.map((rec, i) => (
                        <li key={i} className="flex items-start gap-3 bg-secondary/30 p-3 rounded-lg border border-secondary">
                          <CheckCircle2 className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                          <span className="text-sm text-foreground/90 leading-snug">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </Layout>
  );
}

// Helper component for styled inputs
function FormInput({ label, icon: Icon, className, ...props }: any) {
  return (
    <div className={className}>
      <label className="text-xs font-semibold text-muted-foreground mb-1.5 flex items-center gap-1.5 uppercase tracking-wider">
        {Icon && <Icon className="w-3.5 h-3.5" />} {label}
      </label>
      <input 
        className="w-full bg-background/50 border border-border rounded-xl px-4 py-2.5 text-foreground focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all"
        {...props} 
      />
    </div>
  );
}
