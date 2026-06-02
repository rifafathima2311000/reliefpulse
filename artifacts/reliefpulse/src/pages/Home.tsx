import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetDashboardStats } from "@workspace/api-client-react";
import {
  ShieldAlert, Activity, Globe, Zap, Users, ArrowRight, Phone,
  MapPin, Mail, Facebook, Twitter, Linkedin, Youtube,
  BrainCircuit, Package, HeartHandshake, BarChart3,
  Radio, AlertTriangle, ChevronRight, Heart, UserPlus,
  Building2, CheckCircle2, Star, Shield
} from "lucide-react";

function formatStatNumber(n?: number) {
  if (!n) return "0";
  if (n >= 100000) return `${(n / 100000).toFixed(1)}L+`;
  if (n >= 1000) return `${(n / 1000).toFixed(0)}K+`;
  return `${n}+`;
}

export default function Home() {
  const { data: stats } = useGetDashboardStats();

  return (
    <div className="min-h-screen bg-[#060d1f] text-white font-sans overflow-x-hidden">
      {/* Sticky Navbar */}
      <header className="fixed top-0 w-full z-50 border-b border-white/10 backdrop-blur-md bg-[#060d1f]/80">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-8">
          <div className="flex items-center gap-2 font-bold text-xl text-white">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <ShieldAlert className="w-5 h-5 text-white" />
            </div>
            <span>Relief<span className="text-blue-400">Pulse</span></span>
          </div>
          <nav className="hidden md:flex items-center gap-6 ml-4 text-sm text-white/60">
            <a href="#features" className="hover:text-white transition-colors">Features</a>
            <a href="#stats" className="hover:text-white transition-colors">Impact</a>
            <a href="#roles" className="hover:text-white transition-colors">Who It's For</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </nav>
          <div className="ml-auto flex items-center gap-3">
            <Link href="/login">
              <Button variant="ghost" className="text-white/80 hover:text-white hover:bg-white/10 border border-white/20">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#060d1f] via-[#0a1628] to-[#0d1f3c]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_30%_50%,rgba(37,99,235,0.15)_0%,transparent_60%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_30%,rgba(220,38,38,0.1)_0%,transparent_50%)]" />

        {/* Animated grid pattern */}
        <div className="absolute inset-0 opacity-10"
          style={{
            backgroundImage: `linear-gradient(rgba(37,99,235,0.5) 1px, transparent 1px),
              linear-gradient(90deg, rgba(37,99,235,0.5) 1px, transparent 1px)`,
            backgroundSize: "60px 60px"
          }}
        />

        {/* Floating alert dots */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 rounded-full bg-red-500 animate-ping opacity-70" />
        <div className="absolute top-1/3 right-1/3 w-2 h-2 rounded-full bg-blue-400 animate-ping opacity-50" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-1/3 left-1/3 w-2 h-2 rounded-full bg-amber-400 animate-ping opacity-60" style={{ animationDelay: "2s" }} />
        <div className="absolute top-2/3 right-1/4 w-2 h-2 rounded-full bg-green-400 animate-ping opacity-50" style={{ animationDelay: "0.5s" }} />

        {/* Decorative circles */}
        <div className="absolute top-20 right-20 w-64 h-64 rounded-full border border-blue-500/10 animate-pulse" />
        <div className="absolute top-20 right-20 w-48 h-48 rounded-full border border-blue-500/10 animate-pulse" style={{ animationDelay: "1s" }} />
        <div className="absolute bottom-20 left-10 w-48 h-48 rounded-full border border-red-500/10 animate-pulse" style={{ animationDelay: "2s" }} />

        <div className="relative z-10 max-w-3xl mx-auto px-6 py-20 text-center">
          {/* Live indicator */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/25 text-red-400 text-xs font-medium mb-7 backdrop-blur-sm tracking-wide">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-red-500"></span>
            </span>
            Live Emergency Command System — India
          </div>

          <h1 className="text-[2rem] sm:text-[2.6rem] md:text-[3.25rem] font-bold tracking-tight leading-[1.18] mb-5">
            <span className="text-white">ReliefPulse</span>
            <span className="text-white/25 mx-2.5">—</span>
            <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-cyan-400 bg-clip-text text-transparent">
              Empowering Disaster Response
            </span>
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-300 to-blue-400 bg-clip-text text-transparent">
              Through Technology
            </span>
          </h1>

          <p className="text-[0.95rem] md:text-base text-white/55 max-w-xl mx-auto mb-9 leading-[1.75] tracking-[0.01em]">
            India's AI-powered command platform for governments, NGOs, relief workers, and
            volunteers — delivering complete resource visibility when every second counts.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-10">
            <Link href="/register?role=victim">
              <Button size="default" className="h-10 px-5 text-sm bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-900/30 gap-1.5 w-full sm:w-auto font-medium">
                <Heart className="w-4 h-4" />
                Request Help
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Link href="/register?role=volunteer">
              <Button size="default" className="h-10 px-5 text-sm bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-900/30 gap-1.5 w-full sm:w-auto font-medium">
                <UserPlus className="w-4 h-4" />
                Become a Volunteer
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
            <Link href="/register?role=ngo">
              <Button size="default" variant="outline" className="h-10 px-5 text-sm border-green-500/40 text-green-400 hover:bg-green-500/10 gap-1.5 w-full sm:w-auto font-medium">
                <Package className="w-4 h-4" />
                Donate Resources
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>

          {/* Trust indicators */}
          <div className="flex flex-wrap items-center justify-center gap-5 text-xs text-white/35 tracking-wide">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-400" />
              <span>Government Verified</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 text-blue-400" />
              <span>Secure & Encrypted</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Star className="w-3.5 h-3.5 text-amber-400" />
              <span>AI-Powered Intelligence</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-red-400" />
              <span>24/7 Real-Time Monitoring</span>
            </div>
          </div>
        </div>

        {/* Bottom gradient */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#060d1f] to-transparent" />
      </section>

      {/* Live Statistics Section */}
      <section id="stats" className="py-20 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#060d1f] via-[#0a1628]/50 to-[#060d1f]" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-14">
            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">Live Impact Data</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">Relief Operations at Scale</h2>
            <p className="text-white/50 mt-3 max-w-xl mx-auto">Real-time statistics from ongoing disaster response operations across India</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {[
              { label: "Active Disasters", value: stats?.activeDisasters, suffix: "", icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20" },
              { label: "Victims Assisted", value: stats?.totalBeneficiaries, suffix: "", icon: HeartHandshake, color: "text-pink-400", bg: "bg-pink-500/10", border: "border-pink-500/20" },
              { label: "Volunteers", value: stats?.totalVolunteers, suffix: "", icon: Users, color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20" },
              { label: "Relief Centers", value: stats?.totalReliefCenters, suffix: "", icon: Building2, color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20" },
              { label: "Resources Deployed", value: stats?.resourcesDeployed, suffix: "", icon: Package, color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20" },
            ].map((stat) => (
              <div key={stat.label} className={`rounded-2xl border ${stat.border} ${stat.bg} p-6 text-center backdrop-blur-sm hover:scale-105 transition-transform duration-300`}>
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl ${stat.bg} mb-4`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className={`text-3xl font-black mb-1 ${stat.color}`}>
                  {formatStatNumber(stat.value)}
                </div>
                <div className="text-white/60 text-sm font-medium">{stat.label}</div>
                <div className="flex items-center justify-center gap-1 mt-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
                  <span className="text-green-400 text-xs">Live</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 relative">
        <div className="absolute inset-0 bg-[#080f20]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.05)_0%,transparent_70%)]" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">Platform Capabilities</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">Built for Every Crisis Scenario</h2>
            <p className="text-white/50 mt-3 max-w-2xl mx-auto">Six core capabilities that make ReliefPulse the most comprehensive disaster management platform in India</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: BrainCircuit,
                title: "AI Resource Allocation",
                desc: "Machine learning models predict shortages before they occur and automatically prioritize resource distribution based on severity scores.",
                color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20",
                tag: "AI-Powered"
              },
              {
                icon: HeartHandshake,
                title: "Emergency Assistance",
                desc: "Victims can submit real-time help requests with location data. Each request receives an AI priority score for faster response.",
                color: "text-red-400", bg: "bg-red-500/10", border: "border-red-500/20",
                tag: "Critical"
              },
              {
                icon: Package,
                title: "Resource Management",
                desc: "Complete inventory tracking across all relief centers — food kits, water, medicines, blankets, and shelter kits with low-stock alerts.",
                color: "text-green-400", bg: "bg-green-500/10", border: "border-green-500/20",
                tag: "Logistics"
              },
              {
                icon: Users,
                title: "Volunteer Coordination",
                desc: "Recruit, onboard, and deploy volunteers with skill-based matching. Track assignments, missions completed, and performance ratings.",
                color: "text-blue-400", bg: "bg-blue-500/10", border: "border-blue-500/20",
                tag: "Operations"
              },
              {
                icon: BarChart3,
                title: "Disaster Analytics",
                desc: "Recharts-powered dashboards giving authorities complete visibility into disaster impact, donation flows, and response effectiveness.",
                color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20",
                tag: "Intelligence"
              },
              {
                icon: Radio,
                title: "Real-Time Monitoring",
                desc: "Live tracking of all 20 disaster zones across India with severity ratings, affected populations, and resource deployment status.",
                color: "text-cyan-400", bg: "bg-cyan-500/10", border: "border-cyan-500/20",
                tag: "Live"
              },
            ].map((f) => (
              <div key={f.title} className={`group relative p-6 rounded-2xl border ${f.border} bg-[#0a1628] hover:bg-[#0d1f3c] transition-all duration-300 hover:shadow-lg hover:shadow-blue-900/20 hover:-translate-y-1`}>
                <div className={`inline-flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded-full ${f.bg} ${f.color} mb-4`}>
                  {f.tag}
                </div>
                <div className={`w-12 h-12 rounded-xl ${f.bg} flex items-center justify-center mb-4`}>
                  <f.icon className={`w-6 h-6 ${f.color}`} />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{f.title}</h3>
                <p className="text-white/50 text-sm leading-relaxed">{f.desc}</p>
                <div className={`mt-4 flex items-center gap-1 ${f.color} text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity`}>
                  <span>Learn more</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Roles Section */}
      <section id="roles" className="py-24 relative">
        <div className="absolute inset-0 bg-gradient-to-b from-[#060d1f] to-[#080f20]" />
        <div className="relative max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <span className="text-blue-400 text-sm font-semibold uppercase tracking-widest">Platform Roles</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mt-2">One Platform, Six Roles</h2>
            <p className="text-white/50 mt-3 max-w-2xl mx-auto">Tailored dashboards and tools for every stakeholder in the disaster response ecosystem</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { role: "Admin", desc: "System oversight & user management", icon: Shield, color: "text-red-400", bg: "bg-red-500/10" },
              { role: "Authority", desc: "Disaster declaration & resource allocation", icon: Building2, color: "text-orange-400", bg: "bg-orange-500/10" },
              { role: "NGO", desc: "Manage operations & volunteers", icon: Globe, color: "text-blue-400", bg: "bg-blue-500/10" },
              { role: "Relief Center", desc: "Inventory & occupancy management", icon: Package, color: "text-green-400", bg: "bg-green-500/10" },
              { role: "Volunteer", desc: "View assignments & update status", icon: UserPlus, color: "text-purple-400", bg: "bg-purple-500/10" },
              { role: "Victim", desc: "Request help & track assistance", icon: Heart, color: "text-pink-400", bg: "bg-pink-500/10" },
            ].map((r) => (
              <Link href="/register" key={r.role}>
                <div className={`group p-4 rounded-xl border border-white/10 bg-[#0a1628] hover:border-white/20 hover:bg-[#0d1f3c] transition-all duration-300 text-center cursor-pointer hover:-translate-y-1`}>
                  <div className={`w-10 h-10 rounded-lg ${r.bg} flex items-center justify-center mx-auto mb-3`}>
                    <r.icon className={`w-5 h-5 ${r.color}`} />
                  </div>
                  <p className={`font-bold text-sm ${r.color}`}>{r.role}</p>
                  <p className="text-white/40 text-xs mt-1 leading-tight">{r.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-900/40 via-blue-800/30 to-blue-900/40" />
        <div className="absolute inset-0 border-y border-blue-500/20" />
        <div className="absolute -left-24 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="absolute -right-24 top-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-600/10 blur-3xl" />
        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-3xl md:text-5xl font-black text-white mb-4">
            Ready to Make a Difference?
          </h2>
          <p className="text-white/60 text-lg mb-10 max-w-2xl mx-auto">
            Join thousands of responders already using ReliefPulse to coordinate India's most critical disaster relief operations.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/register">
              <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white h-13 px-10 text-base gap-2">
                Create Your Account
                <ArrowRight className="w-5 h-5" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="border-white/20 text-white hover:bg-white/5 h-13 px-10 text-base">
                Access Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-[#040a17] border-t border-white/10 pt-16 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
            {/* Brand */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 font-bold text-xl text-white">
                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
                  <ShieldAlert className="w-5 h-5 text-white" />
                </div>
                <span>Relief<span className="text-blue-400">Pulse</span></span>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                India's premier AI-powered disaster relief resource management system. Empowering responders with technology.
              </p>
              <div className="flex items-center gap-3">
                {[Facebook, Twitter, Linkedin, Youtube].map((Icon, i) => (
                  <a key={i} href="#" className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-center transition-colors">
                    <Icon className="w-4 h-4 text-white/50 hover:text-white" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-widest">Quick Links</h4>
              <ul className="space-y-2.5">
                {[
                  { label: "Command Dashboard", href: "/login" },
                  { label: "Submit Help Request", href: "/register" },
                  { label: "Volunteer Registration", href: "/register" },
                  { label: "NGO Portal", href: "/register" },
                  { label: "Resource Directory", href: "/login" },
                  { label: "Missing Persons", href: "/login" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link href={l.href}>
                      <span className="text-white/50 hover:text-white text-sm transition-colors flex items-center gap-1 cursor-pointer">
                        <ChevronRight className="w-3 h-3" />
                        {l.label}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-widest">Contact Us</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-blue-400 mt-0.5 shrink-0" />
                  <span className="text-white/50 text-sm">National Disaster Management Authority, New Delhi — 110029</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-white/50 text-sm">ops@reliefpulse.gov.in</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-blue-400 shrink-0" />
                  <span className="text-white/50 text-sm">+91-11-2670-9801</span>
                </li>
              </ul>
            </div>

            {/* Emergency Helplines */}
            <div>
              <h4 className="text-white font-semibold mb-4 text-sm uppercase tracking-widest">Emergency Helplines</h4>
              <ul className="space-y-3">
                {[
                  { name: "National Disaster Helpline", number: "1078", color: "text-red-400" },
                  { name: "NDRF Control Room", number: "011-24363260", color: "text-orange-400" },
                  { name: "Fire & Emergency", number: "101", color: "text-amber-400" },
                  { name: "Police Emergency", number: "100", color: "text-blue-400" },
                  { name: "Ambulance Services", number: "108", color: "text-green-400" },
                  { name: "Women Helpline", number: "1091", color: "text-purple-400" },
                ].map((h) => (
                  <li key={h.name} className="flex items-center justify-between">
                    <span className="text-white/50 text-xs">{h.name}</span>
                    <a href={`tel:${h.number}`} className={`text-sm font-bold ${h.color} hover:opacity-80 transition-opacity`}>
                      {h.number}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Bottom bar */}
          <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-white/30">
            <p>© {new Date().getFullYear()} ReliefPulse Operations Command. Government of India. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <a href="#" className="hover:text-white/60 transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white/60 transition-colors">Terms of Use</a>
              <a href="#" className="hover:text-white/60 transition-colors">RTI</a>
              <a href="#" className="hover:text-white/60 transition-colors">Sitemap</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
