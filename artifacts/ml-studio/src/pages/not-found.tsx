import { Link } from "wouter";
import { Layout } from "@/components/Layout";
import { AlertTriangle, ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <Layout>
      <div className="flex-1 flex flex-col items-center justify-center min-h-[80vh] text-center px-4">
        <div className="w-24 h-24 bg-destructive/10 rounded-full flex items-center justify-center mb-6 glow-primary">
           <AlertTriangle className="w-12 h-12 text-destructive" />
        </div>
        <h1 className="text-6xl font-display font-black mb-4">404</h1>
        <h2 className="text-2xl font-bold text-muted-foreground mb-8">Anomaly Detected. Sector Not Found.</h2>
        <Link href="/" className="px-8 py-4 bg-primary text-primary-foreground rounded-xl font-bold tracking-widest uppercase hover:bg-primary/90 transition-all flex items-center gap-3 hover:scale-105">
           Return to Base <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    </Layout>
  );
}
