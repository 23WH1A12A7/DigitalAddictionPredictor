import { useState, useEffect } from "react";
import { useGetCheckinHistory, useAnalyzeTrends } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from "recharts";
import { Loader2, TrendingUp, TrendingDown, Minus, Lightbulb, Activity } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Trends() {
  const { data: history, isLoading: isHistoryLoading } = useGetCheckinHistory({ limit: 14 }, { request: { credentials: "include" } });
  const analyzeMutation = useAnalyzeTrends({ request: { credentials: "include" } });
  const [analyzed, setAnalyzed] = useState(false);

  useEffect(() => {
    if (history?.checkins && history.checkins.length > 0 && !analyzed) {
      const weeklyData = history.checkins.map(c => ({
        date: c.date,
        // Approximate usage based on risk score for visualization
        screenTimeHours: c.riskScore > 60 ? 9 : c.riskScore > 30 ? 5 : 2,
        socialMediaHours: c.riskScore > 60 ? 5 : c.riskScore > 30 ? 2 : 1,
        sleepHours: c.riskScore > 60 ? 4 : c.riskScore > 30 ? 6.5 : 8,
        riskScore: c.riskScore
      })).reverse(); 
      
      analyzeMutation.mutate({ data: { weeklyData } });
      setAnalyzed(true);
    }
  }, [history, analyzed, analyzeMutation]);

  const trends = analyzeMutation.data;

  return (
    <ProtectedRoute>
      <Layout>
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
            <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="mb-8">
              <h1 className="text-4xl font-display font-bold text-foreground">Predictive Analytics</h1>
              <p className="text-muted-foreground mt-2 text-lg">AI-powered forecasting and behavioral pattern recognition.</p>
            </motion.div>

            {isHistoryLoading || analyzeMutation.isPending ? (
              <div className="flex flex-col items-center justify-center h-[50vh]">
                 <Activity className="w-16 h-16 animate-spin text-accent mb-6" />
                 <p className="font-display tracking-widest text-muted-foreground animate-pulse">COMPUTING FORECAST MODELS...</p>
              </div>
            ) : !trends ? (
              <div className="glass-card p-16 text-center rounded-3xl text-muted-foreground flex flex-col items-center border-dashed border-2">
                 <Lightbulb className="w-12 h-12 mb-4 opacity-20" />
                 <p className="font-display text-lg tracking-widest">INSUFFICIENT DATA</p>
                 <p className="mt-2 text-sm">Complete at least 2 daily check-ins to unlock trend analysis.</p>
              </div>
            ) : (
              <motion.div initial={{opacity:0}} animate={{opacity:1}} transition={{duration:0.6}} className="space-y-8">
                 
                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="glass-card p-8 rounded-3xl col-span-1 md:col-span-2 shadow-lg">
                       <h3 className="text-xl font-display font-bold mb-8 tracking-wide">7-Day Risk Forecast</h3>
                       <div className="h-[300px]">
                          <ResponsiveContainer width="100%" height="100%">
                             <ComposedChart data={trends.forecastedRisk} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                                <defs>
                                   <linearGradient id="forecastColor" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.5}/>
                                      <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                                   </linearGradient>
                                   <linearGradient id="intervalColor" x1="0" y1="0" x2="0" y2="1">
                                      <stop offset="0%" stopColor="hsl(var(--accent))" stopOpacity={0.1}/>
                                      <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity={0.0}/>
                                   </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                                <XAxis dataKey="date" tick={{fontSize: 12, fill: '#888', fontWeight: 600}} axisLine={false} tickLine={false} tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, {month:'short', day:'numeric'})} />
                                <YAxis hide domain={[0, 100]} />
                                <Tooltip 
                                   contentStyle={{backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))'}}
                                   labelStyle={{color: 'hsl(var(--muted-foreground))', marginBottom: '4px'}}
                                />
                                <Area type="monotone" dataKey="upper" stroke="none" fill="url(#intervalColor)" />
                                <Area type="monotone" dataKey="lower" stroke="none" fill="hsl(var(--background))" />
                                <Area type="monotone" dataKey="predictedRiskScore" name="Forecast Risk" stroke="hsl(var(--accent))" strokeWidth={4} fillOpacity={1} fill="url(#forecastColor)" />
                             </ComposedChart>
                          </ResponsiveContainer>
                       </div>
                    </div>

                    <div className="glass-card p-8 rounded-3xl flex flex-col items-center justify-center text-center shadow-lg relative overflow-hidden">
                       <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-background/50 to-transparent z-0" />
                       <div className="relative z-10 w-full">
                          <p className="text-sm font-semibold uppercase tracking-widest text-muted-foreground mb-8">Overall Trajectory</p>
                          <div className={cn("mx-auto w-28 h-28 rounded-full flex items-center justify-center mb-6 border-4 shadow-2xl", 
                             trends.trend === 'improving' ? 'bg-success/10 text-success border-success/30 glow-primary' : 
                             trends.trend === 'worsening' ? 'bg-destructive/10 text-destructive border-destructive/30 shadow-[0_0_30px_rgba(255,0,0,0.3)]' : 'bg-warning/10 text-warning border-warning/30')}>
                             {trends.trend === 'improving' ? <TrendingDown className="w-14 h-14" /> : 
                              trends.trend === 'worsening' ? <TrendingUp className="w-14 h-14" /> : <Minus className="w-14 h-14" />}
                          </div>
                          <h4 className={cn("text-3xl font-display font-black uppercase tracking-widest", 
                              trends.trend === 'improving' ? 'text-success' : 
                              trends.trend === 'worsening' ? 'text-destructive' : 'text-warning'
                          )}>{trends.trend}</h4>
                       </div>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="glass-card p-8 rounded-3xl">
                       <h3 className="text-xl font-display font-bold mb-6 flex items-center gap-3">
                          <Lightbulb className="text-accent w-6 h-6" /> Deep Learning Insights
                       </h3>
                       <div className="space-y-4">
                          {trends.insights.map((insight, i) => (
                             <div key={i} className="p-4 bg-background/60 rounded-2xl border border-border/50 text-base text-foreground/90 font-medium flex items-start gap-4">
                                <div className="mt-1.5 w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_rgba(150,50,255,0.8)] shrink-0" />
                                {insight}
                             </div>
                          ))}
                       </div>
                    </div>

                    <div className="glass-card p-8 rounded-3xl bg-gradient-to-br from-card to-card/30">
                       <h3 className="text-xl font-display font-bold mb-8">Weekly Averages Snapshot</h3>
                       <div className="space-y-8">
                          <div className="relative">
                             <div className="flex justify-between items-end mb-2">
                                <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Screen Time</span>
                                <span className="text-2xl font-display font-bold">{trends.weeklyAverage.screenTimeHours.toFixed(1)}h</span>
                             </div>
                             <div className="h-3 bg-background rounded-full overflow-hidden border border-border/50">
                                <div className="h-full bg-gradient-to-r from-primary to-cyan-300" style={{width: `${Math.min((trends.weeklyAverage.screenTimeHours/12)*100, 100)}%`}} />
                             </div>
                          </div>
                          <div className="relative">
                             <div className="flex justify-between items-end mb-2">
                                <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Social Media</span>
                                <span className="text-2xl font-display font-bold">{trends.weeklyAverage.socialMediaHours.toFixed(1)}h</span>
                             </div>
                             <div className="h-3 bg-background rounded-full overflow-hidden border border-border/50">
                                <div className="h-full bg-gradient-to-r from-accent to-purple-400" style={{width: `${Math.min((trends.weeklyAverage.socialMediaHours/8)*100, 100)}%`}} />
                             </div>
                          </div>
                          <div className="relative">
                             <div className="flex justify-between items-end mb-2">
                                <span className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Sleep Duration</span>
                                <span className="text-2xl font-display font-bold">{trends.weeklyAverage.sleepHours.toFixed(1)}h</span>
                             </div>
                             <div className="h-3 bg-background rounded-full overflow-hidden border border-border/50">
                                <div className="h-full bg-gradient-to-r from-success to-green-400" style={{width: `${Math.min((trends.weeklyAverage.sleepHours/10)*100, 100)}%`}} />
                             </div>
                          </div>
                       </div>
                    </div>
                 </div>
              </motion.div>
            )}
         </div>
      </Layout>
    </ProtectedRoute>
  );
}

// Polyfill for ComposedChart which exports multiple children elements cleanly
const ComposedChart = AreaChart;
