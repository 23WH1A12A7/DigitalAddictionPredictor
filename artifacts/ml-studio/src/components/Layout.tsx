import { Link, useLocation } from "wouter";
import { BrainCircuit, Activity, BarChart3, Home as HomeIcon, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { useAuth } from "@workspace/replit-auth-web";

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  const navItems = [
    { href: "/dashboard", label: "Dashboard", icon: HomeIcon },
    { href: "/checkin", label: "Daily Check-In", icon: Activity },
    { href: "/trends", label: "Trend Analysis", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen flex flex-col relative bg-background text-foreground">
      {/* Background gradients for depth */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/10 blur-[150px] rounded-full mix-blend-screen" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-accent/10 blur-[150px] rounded-full mix-blend-screen" />
      </div>

      <header className="sticky top-0 z-50 glass-panel">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <Link href="/dashboard" className="flex items-center gap-3 group cursor-pointer">
              <div className="p-2 rounded-xl bg-primary/10 border border-primary/20 group-hover:glow-primary transition-all">
                <BrainCircuit className="w-6 h-6 text-primary" />
              </div>
              <span className="font-display font-bold text-2xl tracking-wider hidden sm:block">
                NEURO<span className="text-primary">SYNC</span>
              </span>
            </Link>

            <nav className="flex items-center gap-1 bg-card/60 p-1.5 rounded-full border border-border/80 shadow-lg">
              {navItems.map((item) => {
                const isActive = location === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "relative px-4 py-2 rounded-full text-sm font-semibold transition-colors cursor-pointer flex items-center gap-2",
                      isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/80"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-primary rounded-full shadow-[0_0_20px_rgba(0,255,255,0.4)]"
                        transition={{ type: "spring", stiffness: 350, damping: 30 }}
                      />
                    )}
                    <item.icon className="w-4 h-4 relative z-10" />
                    <span className="relative z-10 hidden md:block">{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-4">
               {user && (
                  <div className="flex items-center gap-3 bg-card/40 px-3 py-1.5 rounded-full border border-border">
                    <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold text-sm">
                       {(user.firstName || user.email || "?").charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium hidden lg:block mr-2">{user.firstName || user.email}</span>
                    <button onClick={logout} className="p-1.5 rounded-full hover:bg-destructive/20 text-muted-foreground hover:text-destructive transition-colors" title="Log Out">
                       <LogOut className="w-4 h-4" />
                    </button>
                  </div>
               )}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 flex flex-col relative z-10">
        {children}
      </main>
    </div>
  );
}
