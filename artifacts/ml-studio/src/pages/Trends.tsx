import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  BarChart3, Activity, TrendingUp, TrendingDown, Minus, Calendar, Database 
} from "lucide-react";
import { 
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
  LineChart, Line, ComposedChart
} from "recharts";
import { useAnalyzeTrends, useGetSampleData } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export default function Trends() {
  const { toast } = useToast();
  const { refetch: fetchSampleData, isFetching: isFetchingSample } = useGetSampleData({
    query: { enabled: false }
  });
  
  const analyzeMutation = useAnalyzeTrends();
  
  const [weeklyData, setWeeklyData] = useState<any[]>([]);

  const loadSample = async () => {
    const { data } = await fetchSampleData();
    if (data?.weeklyData) {
      setWeeklyData(data.weeklyData);
      toast({ title: "Historical Data Loaded", description: "14 days of telemetry imported." });
    }
  };

  const handleAnalyze = () => {
    if (weeklyData.length < 7) {
      toast({ title: "Insufficient Data", description: "Need at least 7 days of data.", variant: "destructive" });
      return;
    }
    analyzeMutation.mutate({ data: { weeklyData } }, {
      onError: (err) => {
        toast({ title: "Analysis Failed", description: err.message, variant: "destructive" });
      }
    });
  };

  const result = analyzeMutation.data;
  const isPending = analyzeMutation.isPending;

  return (
    <Layout>
      {/* Background Image Map */}
      <div className="absolute inset-0 z-[-1] opacity-20 pointer-events-none">
        <img 
          src={`${import.meta.env.BASE_URL}images/dashboard-abstract.png`} 
          alt="Abstract dashboard texture" 
          className="w-full h-full object-cover mix-blend-screen"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full flex-1 flex flex-col">
        
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold flex items-center gap-3">
              <BarChart3 className="text-accent w-8 h-8" />
              Longitudinal Analysis
            </h1>
            <p className="text-muted-foreground mt-2">Analyze behavioral trends over time and forecast future risk.</p>
          </div>
          
          <div className="flex gap-3">
            <button 
              onClick={loadSample}
              disabled={isFetchingSample}
              className="px-4 py-2 rounded-lg bg-secondary text-secondary-foreground font-medium hover:bg-secondary/80 transition-colors flex items-center gap-2 text-sm"
            >
              <Database className="w-4 h-4" /> Load Sample Telemetry
            </button>
            <button 
              onClick={handleAnalyze}
              disabled={isPending || weeklyData.length === 0}
              className="px-6 py-2 rounded-lg bg-accent text-accent-foreground font-bold hover:bg-accent/90 transition-all glow-accent disabled:opacity-50 flex items-center gap-2"
            >
              <Activity className="w-4 h-4" /> Run Analysis
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          
          {/* LEFT: Data Input Table View */}
          <div className="lg:col-span-1 glass-card rounded-2xl flex flex-col h-[400px]">
            <div className="p-4 border-b border-border flex justify-between items-center bg-background/50 rounded-t-2xl">
              <h3 className="font-semibold text-sm uppercase tracking-wider flex items-center gap-2">
                <Calendar className="w-4 h-4" /> Time Series Data
              </h3>
              <span className="text-xs bg-muted px-2 py-1 rounded text-muted-foreground">
                n = {weeklyData.length}
              </span>
            </div>
            <div className="flex-1 overflow-auto p-2">
              {weeklyData.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-50">
                  <Database className="w-8 h-8 mb-2" />
                  <p className="text-sm">No data loaded.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {weeklyData.map((d, i) => (
                    <div key={i} className="flex justify-between items-center p-3 rounded-lg bg-secondary/20 border border-border text-sm hover:bg-secondary/40 transition-colors">
                      <span className="font-mono text-muted-foreground">{d.date.substring(5)}</span>
                      <div className="flex gap-4 text-xs font-mono">
                        <span className="text-primary" title="Screen Time">{d.screenTimeHours}h</span>
                        <span className="text-accent" title="Social Media">{d.socialMediaHours}h</span>
                        <span className={cn(
                          d.riskScore > 60 ? "text-destructive" : d.riskScore > 40 ? "text-warning" : "text-success"
                        )} title="Computed Risk">R:{Math.round(d.riskScore)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Historical Chart */}
          <div className="lg:col-span-2 glass-card rounded-2xl p-6 h-[400px] flex flex-col">
             <h3 className="font-semibold text-sm uppercase tracking-wider mb-4">Historical Usage vs Risk</h3>
             <div className="flex-1">
               {weeklyData.length > 0 ? (
                 <ResponsiveContainer width="100%" height="100%">
                   <ComposedChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                     <XAxis dataKey="date" tick={{fontSize: 10, fill: '#888'}} axisLine={false} tickLine={false} tickFormatter={(v) => v.substring(5)} />
                     <YAxis yAxisId="left" tick={{fontSize: 10, fill: '#888'}} axisLine={false} tickLine={false} />
                     <YAxis yAxisId="right" orientation="right" domain={[0, 100]} hide />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                        labelStyle={{ color: '#888', marginBottom: '4px' }}
                     />
                     <Area yAxisId="left" type="monotone" dataKey="screenTimeHours" name="Screen Time (h)" fill="url(#colorScreen)" stroke="hsl(var(--primary))" fillOpacity={0.2} />
                     <Line yAxisId="right" type="monotone" dataKey="riskScore" name="Risk Score" stroke="hsl(var(--destructive))" strokeWidth={2} dot={{ r: 3, fill: 'hsl(var(--destructive))' }} />
                     <defs>
                        <linearGradient id="colorScreen" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.8}/>
                          <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                   </ComposedChart>
                 </ResponsiveContainer>
               ) : (
                 <div className="h-full flex items-center justify-center text-muted-foreground opacity-50 border border-dashed border-border rounded-xl">
                   <p className="font-mono text-sm">AWAITING DATA FOR VISUALIZATION</p>
                 </div>
               )}
             </div>
          </div>
        </div>

        {/* ANALYSIS RESULTS SECTION */}
        <AnimatePresence>
          {result && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-8"
            >
              {/* Trend Stats */}
              <div className="space-y-6">
                <div className="glass-card p-6 rounded-2xl relative overflow-hidden">
                  <p className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-2">Overall Trajectory</p>
                  <div className="flex items-center gap-4">
                    <div className={cn(
                      "p-4 rounded-xl",
                      result.trend === 'worsening' ? 'bg-destructive/20 text-destructive' :
                      result.trend === 'improving' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'
                    )}>
                      {result.trend === 'worsening' ? <TrendingUp className="w-8 h-8" /> :
                       result.trend === 'improving' ? <TrendingDown className="w-8 h-8" /> : 
                       <Minus className="w-8 h-8" />}
                    </div>
                    <h3 className="text-3xl font-display font-bold capitalize">{result.trend}</h3>
                  </div>
                </div>

                <div className="glass-card p-6 rounded-2xl">
                  <p className="text-sm font-mono text-muted-foreground uppercase tracking-wider mb-4 border-b border-border pb-2">Weekly Averages</p>
                  <div className="space-y-4">
                    <StatRow label="Risk Score" value={result.weeklyAverage.riskScore.toFixed(1)} color="text-destructive" />
                    <StatRow label="Screen Time" value={`${result.weeklyAverage.screenTimeHours.toFixed(1)} hrs`} color="text-primary" />
                    <StatRow label="Social Media" value={`${result.weeklyAverage.socialMediaHours.toFixed(1)} hrs`} color="text-accent" />
                    <StatRow label="Sleep Duration" value={`${result.weeklyAverage.sleepHours.toFixed(1)} hrs`} color="text-muted-foreground" />
                  </div>
                </div>
              </div>

              {/* Forecast Chart */}
              <div className="lg:col-span-2 glass-card p-6 rounded-2xl flex flex-col min-h-[400px]">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="font-semibold text-sm uppercase tracking-wider">7-Day Risk Forecast</h3>
                  <span className="text-xs text-muted-foreground bg-secondary/50 px-2 py-1 rounded">Confidence Interval (±1.5σ)</span>
                </div>
                <div className="flex-1">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={result.forecastedRisk} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#333" vertical={false} />
                      <XAxis dataKey="date" tick={{fontSize: 10, fill: '#888'}} axisLine={false} tickLine={false} tickFormatter={(v) => v.substring(5)} />
                      <YAxis domain={[0, 100]} tick={{fontSize: 10, fill: '#888'}} axisLine={false} tickLine={false} />
                      <Tooltip 
                         contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '8px' }}
                         labelStyle={{ color: '#888', marginBottom: '4px' }}
                         formatter={(value: number, name: string) => [value.toFixed(1), name === 'range' ? 'Confidence Bounds' : 'Predicted Risk']}
                      />
                      {/* Area for confidence interval */}
                      <Area 
                        type="monotone" 
                        dataKey={(data) => [data.lower, data.upper]} 
                        name="range" 
                        stroke="none" 
                        fill="hsl(var(--accent))" 
                        fillOpacity={0.15} 
                      />
                      {/* Line for prediction */}
                      <Line 
                        type="monotone" 
                        dataKey="predictedRiskScore" 
                        name="Forecast" 
                        stroke="hsl(var(--accent))" 
                        strokeWidth={3} 
                        dot={{ r: 4, fill: 'hsl(var(--background))', strokeWidth: 2 }} 
                        strokeDasharray="5 5"
                      />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-6 pt-4 border-t border-border">
                  <h4 className="text-sm font-semibold mb-3 text-muted-foreground">Automated Insights</h4>
                  <ul className="space-y-2">
                    {result.insights.map((insight, idx) => (
                      <li key={idx} className="text-sm flex gap-2 items-start">
                        <div className="mt-1 w-1.5 h-1.5 rounded-full bg-accent shrink-0" />
                        <span className="text-foreground/90">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </Layout>
  );
}

function StatRow({ label, value, color }: { label: string, value: string | number, color: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className={cn("font-mono font-bold text-lg", color)}>{value}</span>
    </div>
  )
}
