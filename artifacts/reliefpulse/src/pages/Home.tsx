import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ShieldAlert, Activity, Globe, Zap, Users, ArrowRight } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col text-foreground font-sans">
      <header className="px-6 h-16 flex items-center border-b border-border/40 backdrop-blur-sm fixed top-0 w-full z-50">
        <div className="flex items-center gap-2 font-bold text-xl text-primary">
          <ShieldAlert className="w-6 h-6" />
          <span>ReliefPulse</span>
        </div>
        <div className="ml-auto flex items-center gap-4">
          <Link href="/login">
            <Button variant="ghost">Sign In</Button>
          </Link>
          <Link href="/register">
            <Button>Register</Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative px-6 py-24 md:py-32 flex flex-col items-center text-center overflow-hidden">
          <div className="absolute inset-0 bg-primary/5 [mask-image:radial-gradient(ellipse_at_center,transparent_20%,black)] pointer-events-none" />
          <div className="max-w-4xl z-10 space-y-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-destructive/10 text-destructive text-sm font-medium border border-destructive/20 mb-4">
              <Activity className="w-4 h-4" />
              Live Emergency Command System
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-foreground">
              Coordinate response. <br />
              <span className="text-primary">Save lives.</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              The AI-powered command center for governments, NGOs, and relief workers. Complete visibility and resource management when every second counts.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
              <Link href="/register">
                <Button size="lg" className="h-12 px-8 text-base">
                  Deploy ReliefPulse <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg" className="h-12 px-8 text-base">
                  Access Command Center
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* Features Grid */}
        <section className="py-24 bg-muted/30 border-y border-border">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
                <Globe className="w-10 h-10 text-primary mb-4" />
                <h3 className="text-xl font-bold mb-2">Global Visibility</h3>
                <p className="text-muted-foreground">Monitor disaster zones, track active relief centers, and map affected regions with real-time accuracy.</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
                <Zap className="w-10 h-10 text-warning mb-4" />
                <h3 className="text-xl font-bold mb-2">AI Predictions</h3>
                <p className="text-muted-foreground">Predict resource shortages before they happen. AI algorithms score and prioritize emergency requests.</p>
              </div>
              <div className="p-6 bg-card rounded-xl border border-border shadow-sm">
                <Users className="w-10 h-10 text-success mb-4" />
                <h3 className="text-xl font-bold mb-2">Unified Coordination</h3>
                <p className="text-muted-foreground">Connect victims, volunteers, NGOs, and government authorities in one centralized platform.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="py-8 text-center text-sm text-muted-foreground border-t border-border">
        <p>© {new Date().getFullYear()} ReliefPulse Operations Command. Secure Government System.</p>
      </footer>
    </div>
  );
}
