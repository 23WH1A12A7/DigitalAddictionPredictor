import { useGetDashboard } from "@workspace/api-client-react";
import { Layout } from "@/components/Layout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { motion } from "framer-motion";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { formatRiskScore, cn } from "@/lib/utils";
import { Flame, Activity, ArrowRight, Award } from "lucide-react";
import { Link } from "wouter";

export default function Dashboard() {
  const { data: dashboard, isLoading, isError } = useGetDashboard({ request: { credentials: "include" } });

  if (isLoading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="flex-1 flex flex-col items-center justify-center">
            <Activity className="w-12 h-12 animate-spin text-primary mb-4" />
            <p className="font-display tracking-widest text-muted-foreground">SYNCING DATA...</p>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (isError || !dashboard) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-destructive font-bold text-xl">Failed to load telemetry data. Please refresh.</div>
        </Layout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full space-y-8">
          
          <motion.div initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} className="flex justify-between items-end">
             <div>
               <h1 className="text-4xl font-display font-bold text-foreground">Welcome back, {dashboard.user.firstName || 'Initiate'}!</h1>
               <p className="text-muted-foreground mt-2 text-lg">Here is your digital wellbeing telemetry.</p>
             </div>
          </motion.div>

          {!dashboard.todayCheckinDone && (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              transition={{ delay: 0.1, type: "spring" }}
              className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500/20 to-red-500/20 border border-orange-500/40 p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between shadow-[0_0_40px_rgba(249,115,22,0.15)]"
            >
               <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/20 rounded-full blur-3xl pointer-events-none" />
               <div className="flex items-center gap-6 mb-6 sm:mb-0 relative z-10">
                  <div className="w-16 h-16 bg-orange-500/20 rounded-full flex items-center justify-center border border-orange-500/50 animate-pulse">
                     <Flame className="w-8 h-8 text-orange-500" />
                  </div>
                  <div>
                     <h3 className="text-2xl font-bold text-orange-500 font-display">Action Required: Daily Check-in</h3>
                     <p className="text-foreground/80 mt-1">Don't break your streak! Calibrate your parameters to earn points.</p>
                  </div>
               </div>
               <Link href="/checkin" className="relative z-10 px-8 py-4 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-bold transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(249,115,22,0.5)] flex items-center gap-2 whitespace-nowrap">
                  Initialize Scan <ArrowRight className="w-5 h-5" />
               </Link>
            </motion.div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Streak Card */}
            <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.2}} className="glass-card p-8 rounded-3xl flex items-center justify-between bg-gradient-to-br from-card to-card/50 relative overflow-hidden group">
               <div className="absolute -right-8 -top-8 text-[12rem] opacity-5 grayscale group-hover:grayscale-0 group-hover:opacity-10 transition-all duration-700">🔥</div>
               <div className="relative z-10">
                  <p className="text-muted-foreground font-semibold uppercase tracking-widest text-sm mb-2">Current Streak</p>
                  <div className="text-6xl font-display font-bold text-foreground flex items-baseline gap-3">
                     {dashboard.streak.currentStreak} <span className="text-2xl text-orange-500 mb-2">days</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3 font-medium">Longest: {dashboard.streak.longestStreak} days • {dashboard.streak.totalCheckins} check-ins</p>
               </div>
               <div className="text-7xl drop-shadow-[0_0_25px_rgba(249,115,22,0.5)] relative z-10 animate-pulse">🔥</div>
            </motion.div>

            {/* Level Card */}
            <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.3}} className="glass-card p-8 rounded-3xl bg-gradient-to-br from-primary/10 to-transparent flex flex-col justify-between">
               <div className="flex justify-between items-start mb-6">
                  <div>
                     <p className="text-muted-foreground font-semibold uppercase tracking-widest text-sm mb-2">Total Points</p>
                     <div className="text-5xl font-display font-bold text-primary drop-shadow-[0_0_15px_rgba(0,255,255,0.3)]">{dashboard.streak.totalPoints}</div>
                  </div>
                  <div className="text-right">
                     <p className="text-muted-foreground font-semibold uppercase tracking-widest text-sm mb-2">Rank</p>
                     <div className="text-2xl font-bold text-accent">{dashboard.streak.level}</div>
                  </div>
               </div>
               <div>
                 <div className="flex justify-between text-xs font-bold text-muted-foreground mb-2">
                    <span>PROGRESS</span>
                    <span>{dashboard.streak.nextLevelPoints} PTS NEXT RANK</span>
                 </div>
                 <div className="h-4 bg-background rounded-full overflow-hidden w-full border border-border/50">
                    <div className="h-full bg-gradient-to-r from-primary via-cyan-400 to-accent transition-all duration-1000 ease-out" style={{ width: `${dashboard.streak.levelProgress * 100}%` }} />
                 </div>
               </div>
            </motion.div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
             {/* Trend Chart */}
             <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.4}} className="lg:col-span-2 glass-card p-6 sm:p-8 rounded-3xl">
                <div className="flex justify-between items-center mb-8">
                   <h3 className="text-xl font-bold font-display tracking-wide">Risk Trajectory (14 Days)</h3>
                   <Link href="/trends" className="text-sm font-bold text-primary hover:text-primary-foreground hover:bg-primary px-4 py-2 rounded-lg transition-colors border border-primary/30">
                     Full Analytics
                   </Link>
                </div>
                <div className="h-[280px] w-full">
                   {dashboard.riskTrend.length > 0 ? (
                     <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={dashboard.riskTrend} margin={{ top: 10, right: 0, left: -25, bottom: 0 }}>
                           <defs>
                              <linearGradient id="riskColorDash" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4}/>
                                 <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                              </linearGradient>
                           </defs>
                           <XAxis dataKey="date" tick={{fontSize: 12, fill: '#666', fontWeight: 600}} axisLine={false} tickLine={false} tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, {month:'short', day:'numeric'})} />
                           <YAxis hide domain={[0, 100]} />
                           <Tooltip 
                             contentStyle={{backgroundColor: 'hsl(var(--card))', borderRadius: '12px', border: '1px solid hsl(var(--border))', fontWeight: 'bold'}}
                             labelStyle={{color: 'hsl(var(--muted-foreground))', marginBottom: '4px'}}
                           />
                           <Area type="monotone" dataKey="riskScore" name="Risk %" stroke="hsl(var(--primary))" strokeWidth={4} fillOpacity={1} fill="url(#riskColorDash)" />
                        </AreaChart>
                     </ResponsiveContainer>
                   ) : (
                     <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground border-2 border-dashed border-border/50 rounded-2xl">
                        <Activity className="w-12 h-12 mb-3 opacity-20" />
                        <span className="font-display tracking-widest uppercase text-sm">Insufficient Data</span>
                     </div>
                   )}
                </div>
             </motion.div>

             {/* Recent Check-ins */}
             <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.5}} className="glass-card p-6 sm:p-8 rounded-3xl flex flex-col">
                <h3 className="text-xl font-bold font-display tracking-wide mb-6">Recent Logs</h3>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                   {dashboard.recentCheckins.length > 0 ? dashboard.recentCheckins.slice(0, 5).map(c => (
                      <div key={c.id} className="flex items-center justify-between p-4 rounded-2xl bg-background/60 border border-border hover:border-primary/30 transition-colors">
                         <div>
                            <p className="text-sm font-bold text-foreground">{new Date(c.date).toLocaleDateString(undefined, {weekday:'short', month:'short', day:'numeric'})}</p>
                            <p className="text-xs font-semibold text-primary mt-1">+{c.pointsEarned} PTS</p>
                         </div>
                         <div className={cn("px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider", formatRiskScore(c.riskScore).bg, "bg-opacity-20", formatRiskScore(c.riskScore).color, "border border-current")}>
                            {c.addictionLevel}
                         </div>
                      </div>
                   )) : (
                      <div className="text-center text-muted-foreground text-sm mt-10">No recent logs found.</div>
                   )}
                </div>
             </motion.div>
          </div>

          {/* Achievements */}
          <motion.div initial={{opacity:0, y:20}} animate={{opacity:1, y:0}} transition={{delay:0.6}} className="glass-card p-6 sm:p-8 rounded-3xl">
             <h3 className="text-xl font-bold mb-6 font-display tracking-wide flex items-center gap-3">
                <Award className="text-accent w-6 h-6" /> Achievement Badges
             </h3>
             <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                {dashboard.achievements.map(a => (
                   <div key={a.id} className={cn(
                      "p-6 rounded-2xl flex flex-col items-center text-center transition-all duration-500", 
                      a.earned ? "bg-card border border-accent/40 shadow-[0_0_25px_rgba(150,50,255,0.15)] hover:scale-105" : "bg-background/40 border border-border/50 opacity-40 grayscale"
                   )}>
                      <div className="text-5xl mb-4 drop-shadow-lg">{a.icon}</div>
                      <div className="font-bold text-base mb-2 text-foreground">{a.title}</div>
                      <div className="text-xs text-muted-foreground leading-relaxed">{a.description}</div>
                   </div>
                ))}
             </div>
          </motion.div>

        </div>
      </Layout>
    </ProtectedRoute>
  );
}
