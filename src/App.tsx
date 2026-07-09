import React, { useState, useEffect } from "react";
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle2, 
  ArrowRight, 
  ChevronRight, 
  FileText, 
  FileCheck, 
  Briefcase, 
  Scale, 
  Users, 
  Lock, 
  HelpCircle, 
  Search, 
  Copy, 
  Check, 
  Zap, 
  Layers, 
  BookOpen, 
  Plus, 
  Minus,
  Sparkles,
  RefreshCw,
  TrendingDown,
  Clock,
  HeartHandshake,
  DollarSign
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Link } from "react-router-dom";
import { 
  blueprintSections, 
  demoScenarios, 
  faqs, 
  testimonials, 
  features,
  DemoMemoScenario,
  DemoFinding
} from "./data";

export default function App() {
  const [activeTab, setActiveTab] = useState<"landing" | "blueprint">("landing");
  
  // Compliance simulator state
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>("termination");
  const [isScanning, setIsScanning] = useState(false);
  const [hasScanned, setHasScanned] = useState(true);
  const [currentText, setCurrentText] = useState("");
  const [activeScenario, setActiveScenario] = useState<DemoMemoScenario>(demoScenarios[0]);
  const [appliedCorrections, setAppliedCorrections] = useState<string[]>([]);
  const [focusedFindingId, setFocusedFindingId] = useState<string | null>(null);
  
  // ROI Calculator State
  const [memosPerMonth, setMemosPerMonth] = useState<number>(8);
  const [attorneyHourlyRate, setAttorneyHourlyRate] = useState<number>(350);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annually">("annually");

  // Lead Gen State
  const [emailInput, setEmailInput] = useState("");
  const [leadFormSubmitted, setLeadFormSubmitted] = useState(false);

  // FAQ accordion state
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(0);
  const [faqSearchQuery, setFaqSearchQuery] = useState("");

  // Blueprint copy-to-clipboard feedback
  const [copiedSectionId, setCopiedSectionId] = useState<string | null>(null);

  // Update simulator when selected scenario changes
  useEffect(() => {
    const scenario = demoScenarios.find(s => s.id === selectedScenarioId) || demoScenarios[0];
    setActiveScenario(scenario);
    setCurrentText(scenario.originalText);
    setAppliedCorrections([]);
    setFocusedFindingId(null);
    setHasScanned(true); // default to scanned state so it's instantly engaging
  }, [selectedScenarioId]);

  const handleScan = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setHasScanned(true);
    }, 1200);
  };

  const applyCorrection = (finding: DemoFinding) => {
    if (appliedCorrections.includes(finding.id)) return;
    
    setAppliedCorrections(prev => [...prev, finding.id]);
    
    // Replace the text
    if (finding.replacementPhrase) {
      setCurrentText(prev => prev.replace(finding.originalPhrase, finding.replacementPhrase));
    } else {
      // Just remove it (for retaliation mentions that shouldn't be replaced)
      setCurrentText(prev => prev.replace(finding.originalPhrase, "").replace(/\n\n\n/g, "\n\n"));
    }
    
    // Deselect
    if (focusedFindingId === finding.id) {
      setFocusedFindingId(null);
    }
  };

  const resetDemo = () => {
    setCurrentText(activeScenario.originalText);
    setAppliedCorrections([]);
    setFocusedFindingId(null);
  };

  const handleCopyToClipboard = (text: string, sectionId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSectionId(sectionId);
    setTimeout(() => setCopiedSectionId(null), 2000);
  };

  // Derived values for simulator
  const activeFindings = activeScenario.findings.filter(f => !appliedCorrections.includes(f.id));
  const remainingRiskScore = Math.max(
    0,
    activeFindings.reduce((score, f) => {
      return score - (f.severity === "critical" ? 25 : 12);
    }, 100)
  );
  
  const currentRiskScore = hasScanned 
    ? (appliedCorrections.length === activeScenario.findings.length ? 0 : activeScenario.riskScore - (appliedCorrections.length * 20))
    : 0;

  // ROI Calculations
  const averageChecksPerYear = memosPerMonth * 12;
  const attorneyHoursSavedPerYear = Math.round(averageChecksPerYear * 0.75); // Assume 45 mins saved per memo
  const totalAttorneySavings = attorneyHoursSavedPerYear * attorneyHourlyRate;
  const inhouseAnnualCost = billingPeriod === "annually" ? 149 * 12 : 189 * 12;
  const netSavings = totalAttorneySavings - inhouseAnnualCost;

  // Filter FAQs
  const filteredFaqs = faqs.filter(
    faq => 
      faq.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) || 
      faq.answer.toLowerCase().includes(faqSearchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#080808] text-[#E0E0E0] font-sans antialiased selection:bg-[#C5A880] selection:text-black">
      
      {/* GLOBAL BANNER */}
      <div className="bg-[#121212] text-stone-300 text-xs py-2 px-4 text-center font-mono tracking-wider flex items-center justify-center gap-2 border-b border-white/5">
        <Sparkles className="w-3 h-3 text-[#C5A880] animate-pulse" />
        <span>INTRODUCING THE REVIEW LAYER FOR HIGH-STAKES WORKPLACE DOCUMENTATION</span>
        <span className="hidden md:inline bg-[#C5A880] text-black text-[10px] font-bold px-1.5 py-0.5 rounded ml-2">HOT</span>
      </div>

      {/* HEADER & NAV MODE SWITCHER */}
      <header className="sticky top-0 z-50 bg-[#080808]/80 backdrop-blur-md border-b border-white/10 px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#8a6f4d] to-[#C5A880] flex items-center justify-center shadow-lg shadow-[#C5A880]/10">
              <Shield className="w-5 h-5 text-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-2xl tracking-tight text-white">inhouse</span>
                <span className="text-[10px] font-mono tracking-widest bg-white/5 text-[#C5A880] border border-white/10 font-medium px-2 py-0.5 rounded-full uppercase">Compliance AI</span>
              </div>
              <p className="text-xs text-stone-400 font-medium hidden sm:block">Legal landmine protection for HR</p>
            </div>
          </div>

          {/* Mode Switcher Buttons */}
          <div className="bg-[#121212] p-1 rounded-xl flex items-center border border-white/5 shadow-inner">
            <button
              onClick={() => setActiveTab("landing")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "landing"
                  ? "bg-[#1C1C1C] text-white border border-white/10 shadow-sm font-bold"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <Sparkles className="w-4 h-4 text-[#C5A880]" />
              <span>Interactive Landing Page</span>
            </button>
            <button
              onClick={() => setActiveTab("blueprint")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer ${
                activeTab === "blueprint"
                  ? "bg-[#1C1C1C] text-white border border-white/10 shadow-sm font-bold"
                  : "text-stone-400 hover:text-white"
              }`}
            >
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Developer Blueprint</span>
            </button>
          </div>

          {/* Action Button */}
          <div className="hidden lg:block">
            <a 
              href="#pricing" 
              onClick={() => {
                setActiveTab("landing");
                setTimeout(() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" }), 100);
              }}
              className="bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm hover:shadow flex items-center gap-2"
            >
              <span>Try Inhouse Free</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

        </div>
      </header>

      {/* CONTENT REGION */}
      <AnimatePresence mode="wait">
        
        {/* LANDING PAGE PREVIEW VIEW */}
        {activeTab === "landing" && (
          <motion.div
            key="landing-page"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
          >
            
            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-12 pb-24 md:py-24 px-4 md:px-8 bg-[#080808]">
              {/* Geometric Ambient Accents */}
              <div className="absolute top-1/4 right-0 w-96 h-96 bg-[#C5A880]/5 rounded-full blur-3xl -z-10" />
              <div className="absolute bottom-0 left-10 w-80 h-80 bg-[#C5A880]/3 rounded-full blur-3xl -z-10" />

              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                
                {/* Left Column - Hero Content */}
                <div className="lg:col-span-7 space-y-8">
                  
                  {/* Trust Badge */}
                  <div className="inline-flex items-center gap-2 bg-white/5 text-[#C5A880] font-semibold text-xs px-3 py-1.5 rounded-full border border-[#C5A880]/20">
                    <Shield className="w-3.5 h-3.5" />
                    <span>Zero Wrongful Dismissal Claims Filed Post-Scan</span>
                  </div>

                  <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight text-white leading-[1.1]">
                    Spell check for <br />
                    <span className="bg-gradient-to-r from-[#D4AF37] via-[#C5A880] to-[#E5C158] bg-clip-text text-transparent">
                      legal landmines
                    </span>{" "}
                    in your HR memos.
                  </h1>

                  <p className="text-stone-400 text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl">
                    Before you sign off on high-stakes terminations, PIPs, or investigation reports, Inhouse instantly reviews your text for bias, timeline risk, and local wage compliance gaps.
                  </p>

                  {/* CTAs */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                    <Link
                      to="/auth?mode=signup"
                      className="bg-[#C5A880] hover:bg-[#b4966e] text-black text-center font-bold px-8 py-4 rounded-xl transition-all shadow-lg shadow-[#C5A880]/10 flex items-center justify-center gap-2"
                    >
                      <span>Scan Your First Draft Free</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                    <a
                      href="#demo"
                      className="bg-white/5 hover:bg-white/10 text-white text-center font-bold px-8 py-4 rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Sparkles className="w-5 h-5 text-[#C5A880]" />
                      <span>Test Scenario Simulator</span>
                    </a>
                  </div>

                  {/* Mini Trust Badges */}
                  <div className="pt-6 border-t border-white/5 space-y-3">
                    <p className="text-xs font-mono uppercase tracking-wider text-stone-500 font-semibold">
                      ENGINEERED FOR SECURE ENTERPRISE QUALITY
                    </p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-stone-400 font-semibold text-xs sm:text-sm">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-emerald-400" />
                        <span>PII Auto-Redacted</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>SOC2 Type II Vetted</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Scale className="w-4 h-4 text-emerald-400" />
                        <span>50-State Employment Rules</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right Column - COMPLIANCE SIMULATOR HERO COMPONENT */}
                <div id="demo" className="lg:col-span-5">
                  <div className="bg-[#121212] rounded-2xl border border-white/5 shadow-2xl shadow-black overflow-hidden">
                    
                    {/* Simulator Header */}
                    <div className="bg-[#181818] text-white p-4 flex items-center justify-between border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#C5A880] animate-pulse" />
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-stone-300">
                          Inhouse Compliance Scanner
                        </span>
                      </div>
                      <div className="bg-white/5 text-stone-300 text-[10px] font-mono px-2 py-0.5 rounded-md border border-white/10">
                        V3.4 Live Engine
                      </div>
                    </div>

                    {/* Scenario Tabs */}
                    <div className="bg-[#141414] border-b border-white/5 p-2.5 flex items-center gap-1 overflow-x-auto">
                      {demoScenarios.map((scen) => (
                        <button
                          key={scen.id}
                          onClick={() => setSelectedScenarioId(scen.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                            selectedScenarioId === scen.id
                              ? "bg-[#1C1C1C] text-white border border-white/10 shadow-sm"
                              : "text-stone-400 hover:text-white"
                          }`}
                        >
                          {scen.name}
                        </button>
                      ))}
                    </div>

                    {/* Live Screen Area */}
                    <div className="p-4 space-y-4">
                      
                      {/* Interactive Workspace Area */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-[11px] font-mono uppercase tracking-wider text-stone-500 font-bold">
                            HR DRAFT (EDITABLE)
                          </label>
                          <button 
                            onClick={resetDemo}
                            className="text-stone-500 hover:text-[#C5A880] text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Reset Draft</span>
                          </button>
                        </div>

                        {/* Editable Content Frame */}
                        <div className="relative min-h-[180px] bg-[#161616] rounded-xl p-3 border border-white/5 text-xs text-stone-300 font-sans leading-relaxed overflow-y-auto">
                          
                          {/* Rich Interactive Text display when scanned */}
                          {hasScanned && !isScanning ? (
                            <div className="whitespace-pre-wrap">
                              {/* Inject highlighted interactive blocks */}
                              {currentText.split("\n").map((line, lineIdx) => {
                                let lineContent: React.ReactNode = line;
                                
                                // Search for active findings on this line and wrap them
                                activeFindings.forEach((finding) => {
                                  const index = line.indexOf(finding.originalPhrase);
                                  if (index !== -1 && finding.originalPhrase.length > 0) {
                                    const before = line.substring(0, index);
                                    const phrase = line.substring(index, index + finding.originalPhrase.length);
                                    const after = line.substring(index + finding.originalPhrase.length);
                                    
                                    lineContent = (
                                      <span>
                                        {before}
                                        <span 
                                          onClick={() => setFocusedFindingId(finding.id)}
                                          className={`cursor-pointer font-semibold rounded px-1 transition-all animate-pulse ${
                                            finding.severity === "critical"
                                              ? "bg-red-950/40 text-red-300 hover:bg-red-950/60 border border-red-500/30 border-b-2 border-b-red-500"
                                              : "bg-[#C5A880]/10 text-[#C5A880] hover:bg-[#C5A880]/25 border border-[#C5A880]/30 border-b-2 border-b-[#C5A880]"
                                          }`}
                                          title="Click to view compliance alert"
                                        >
                                          {phrase}
                                        </span>
                                        {after}
                                      </span>
                                    );
                                  }
                                });

                                return <p key={lineIdx} className="mb-2">{lineContent}</p>;
                              })}
                            </div>
                          ) : (
                            <textarea
                              value={currentText}
                              onChange={(e) => setCurrentText(e.target.value)}
                              className="w-full h-full min-h-[160px] bg-transparent outline-none resize-none"
                              placeholder="Paste your draft memo here..."
                            />
                          )}

                          {isScanning && (
                            <div className="absolute inset-0 bg-[#121212]/90 flex flex-col items-center justify-center space-y-3">
                              <RefreshCw className="w-6 h-6 text-[#C5A880] animate-spin" />
                              <span className="font-mono text-xs font-bold text-stone-400 tracking-wider">
                                ANALYZING AGAINST REGULATORY DATABASES...
                              </span>
                            </div>
                          )}

                        </div>
                      </div>

                      {/* Status & Action Bar */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#161616] p-3 rounded-xl border border-white/5">
                        
                        {/* Score Indicator */}
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-full flex flex-col items-center justify-center font-mono font-bold border-2 transition-all duration-300 ${
                            currentRiskScore > 70 
                              ? "border-red-500/50 bg-red-950/30 text-red-400" 
                              : currentRiskScore > 30 
                              ? "border-[#C5A880]/50 bg-[#C5A880]/5 text-[#C5A880]"
                              : "border-emerald-500/50 bg-emerald-950/30 text-emerald-400"
                          }`}>
                            <span className="text-base leading-none">{currentRiskScore}</span>
                            <span className="text-[7px] leading-none text-stone-500">RISK</span>
                          </div>
                          
                          <div>
                            <div className="text-xs font-bold text-stone-200">
                              {currentRiskScore === 0 ? "Safe for Signoff!" : "Action Required"}
                            </div>
                            <p className="text-[10px] text-stone-400">
                              {activeFindings.length} liability flags currently active
                            </p>
                          </div>
                        </div>

                        {/* Primary Button */}
                        {!hasScanned ? (
                          <button
                            onClick={handleScan}
                            className="bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-xs py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5 text-black fill-black" />
                            <span>Scan Draft</span>
                          </button>
                        ) : (
                          <div className="text-xs text-stone-400 font-medium">
                            {appliedCorrections.length > 0 && (
                              <span className="text-emerald-400 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Applied {appliedCorrections.length} correction(s)</span>
                              </span>
                            )}
                          </div>
                        )}

                      </div>

                      {/* Active Compliance Alert details Card */}
                      <AnimatePresence mode="wait">
                        {focusedFindingId ? (
                          (() => {
                            const finding = activeScenario.findings.find(f => f.id === focusedFindingId);
                            if (!finding) return null;
                            return (
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className={`p-4 rounded-xl border border-white/5 space-y-3 shadow-2xl shadow-black ${
                                  finding.severity === "critical"
                                    ? "bg-[#181212] border-red-900/30"
                                    : "bg-[#181612] border-[#C5A880]/15"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-2">
                                    <AlertTriangle className={`w-4 h-4 ${
                                      finding.severity === "critical" ? "text-red-400" : "text-[#C5A880]"
                                    }`} />
                                    <span className="text-xs font-bold uppercase tracking-wider text-stone-200 font-mono">
                                      {finding.title}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                    finding.severity === "critical"
                                      ? "bg-red-950 text-red-400 border border-red-900/40"
                                      : "bg-[#C5A880]/10 text-[#C5A880] border border-[#C5A880]/20"
                                  }`}>
                                    {finding.severity} RISK
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="text-[11px] font-semibold text-stone-500">LEGAL CITATION / VULNERABILITY</div>
                                  <p className="text-xs text-stone-300 leading-relaxed">
                                    {finding.legalContext}
                                  </p>
                                </div>

                                {/* Instant Action */}
                                <button
                                  onClick={() => applyCorrection(finding)}
                                  className="w-full bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-black" />
                                  <span>{finding.actionText}</span>
                                </button>
                              </motion.div>
                            );
                          })()
                        ) : activeFindings.length > 0 ? (
                          <div className="p-3 bg-[#161616] rounded-xl border border-white/5 text-center">
                            <p className="text-xs text-stone-400 font-medium">
                              💡 Click on any <span className="font-bold underline text-[#C5A880] cursor-pointer">colored highlighted phrase</span> in the draft above to inspect vulnerabilities and apply attorney-vetted rewrites!
                            </p>
                          </div>
                        ) : (
                          <div className="p-4 bg-[#101B12] rounded-xl border border-emerald-950 text-center space-y-2">
                            <CheckCircle2 className="w-6 h-6 text-emerald-400 mx-auto" />
                            <h4 className="text-xs font-bold text-emerald-300">Draft Completed with Zero Risk Findings!</h4>
                            <p className="text-[11px] text-emerald-400 max-w-sm mx-auto">
                              Every compliance risk flagged in this memo has been fixed. The document is now safe for corporate distribution and legal defense.
                            </p>
                          </div>
                        )}
                      </AnimatePresence>

                    </div>

                  </div>
                </div>

              </div>
            </section>

            {/* TRUST INDICATORS STRIP */}
            <section className="bg-[#0c0c0c] text-white py-12 px-4 md:px-8 border-y border-white/5">
              <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-8">
                
                {/* Stats */}
                <div className="flex flex-col sm:flex-row items-center gap-8 sm:gap-16 w-full lg:w-auto">
                  <div className="text-center sm:text-left">
                    <div className="font-display font-bold text-4xl sm:text-5xl text-[#C5A880]">0</div>
                    <div className="text-xs uppercase tracking-wider text-stone-500 font-mono mt-1">
                      WRONGFUL TERMINATION CLAIMS FILED
                    </div>
                  </div>
                  <div className="text-center sm:text-left border-t sm:border-t-0 sm:border-l border-white/5 pt-4 sm:pt-0 sm:pl-8">
                    <div className="font-display font-bold text-4xl sm:text-5xl text-[#C5A880]">45+</div>
                    <div className="text-xs uppercase tracking-wider text-stone-500 font-mono mt-1">
                      U.S. JURISDICTIONS COMPLIANT
                    </div>
                  </div>
                  <div className="text-center sm:text-left border-t sm:border-t-0 sm:border-l border-white/5 pt-4 sm:pt-0 sm:pl-8">
                    <div className="font-display font-bold text-4xl sm:text-5xl text-[#C5A880]">10x</div>
                    <div className="text-xs uppercase tracking-wider text-stone-500 font-mono mt-1">
                      ATTORNEY COST REDUCTION
                    </div>
                  </div>
                </div>

                {/* Quote */}
                <div className="lg:max-w-md border-t lg:border-t-0 lg:border-l border-white/5 pt-6 lg:pt-0 lg:pl-8">
                  <p className="italic text-stone-400 text-sm leading-relaxed">
                    "We saved over $12,000 in employment attorney review fees in our first quarter alone while speeding up separation workflows by 95%."
                  </p>
                  <div className="text-[11px] font-bold text-[#C5A880] font-mono uppercase tracking-wider mt-2">
                    — HR Director, Midwest Logistics Group
                  </div>
                </div>

              </div>
            </section>

            {/* PROBLEM/PAIN SECTION */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#080808] border-b border-white/5">
              <div className="max-w-5xl mx-auto space-y-16">
                
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <div className="inline-flex items-center gap-1.5 bg-red-950/40 text-red-400 border border-red-900/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>The Workplace Risk Landscape</span>
                  </div>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight text-white">
                    One unvetted word. <br className="hidden sm:inline" />
                    <span className="text-[#C5A880]">$50,000 in litigation.</span>
                  </h2>
                  <p className="text-stone-400 text-lg leading-relaxed">
                    Grammarly flags typos. Word flags style. None of them flag California Labor Code violations or FMLA retaliatory timelines.
                  </p>
                </div>

                {/* Comparison Card Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Left Column: Traditional Path (Dangerous) */}
                  <div className="bg-[#121212] rounded-2xl border border-red-900/10 p-6 sm:p-8 space-y-6 shadow-xl shadow-black">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-red-950/30 flex items-center justify-center">
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                        </div>
                        <span className="font-bold text-sm text-stone-100">The Traditional Process</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-red-950 text-red-400 border border-red-900/30 px-2 py-0.5 rounded-full">
                        HIGH LIABILITY
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Timeline flow */}
                      <div className="relative pl-6 border-l-2 border-red-900/20 space-y-4">
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#121212]" />
                          <div className="font-semibold text-xs text-stone-200">STEP 1: Draft written with AI assistance</div>
                          <p className="text-[11px] text-stone-400 mt-0.5">Manager writes separation memo using generic tools, introducing subjective terms.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#121212]" />
                          <div className="font-semibold text-xs text-stone-200">STEP 2: Spellcheck passes</div>
                          <p className="text-[11px] text-stone-400 mt-0.5">Word confirms spelling is correct. Tone sounds confident but carries structural retaliation risk.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#121212]" />
                          <div className="font-semibold text-xs text-stone-200">STEP 3: Post-termination demand letter received</div>
                          <p className="text-[11px] text-stone-400 mt-0.5">Complainant's attorney points to vague metrics and recent FMLA leaves to allege wrongful discharge.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#1a1212] p-4 rounded-xl border border-red-950">
                      <div className="font-bold text-xs text-red-400">Average Cost of Wrongful Discharge Defense:</div>
                      <div className="font-display font-bold text-2xl text-red-400 mt-1">$45,000 – $150,000+</div>
                    </div>
                  </div>

                  {/* Right Column: Inhouse Path (Compliant) */}
                  <div className="bg-[#121212] rounded-2xl border border-[#C5A880]/10 p-6 sm:p-8 space-y-6 shadow-xl shadow-black">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#C5A880]/10 flex items-center justify-center">
                          <Shield className="w-4 h-4 text-[#C5A880]" />
                        </div>
                        <span className="font-bold text-sm text-stone-100">The Inhouse Process</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-[#C5A880]/10 text-[#C5A880] border border-[#C5A880]/20 px-2 py-0.5 rounded-full">
                        SECURE SHIELD
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Timeline flow */}
                      <div className="relative pl-6 border-l-2 border-[#C5A880]/10 space-y-4">
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-[#C5A880] border-2 border-[#121212]" />
                          <div className="font-semibold text-xs text-stone-200">STEP 1: Upload or write memo</div>
                          <p className="text-[11px] text-stone-400 mt-0.5">Document is checked in real-time. Personally Identifiable Information (PII) is scrubbed instantly.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-[#C5A880] border-2 border-[#121212]" />
                          <div className="font-semibold text-xs text-stone-200">STEP 2: Inhouse scans & rewrites</div>
                          <p className="text-[11px] text-stone-400 mt-0.5">Biased descriptions and state wage compliance issues are auto-flagged and corrected instantly.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-[#C5A880] border-2 border-[#121212]" />
                          <div className="font-semibold text-xs text-stone-200">STEP 3: Certified safe audit trail</div>
                          <p className="text-[11px] text-stone-400 mt-0.5">The memo is saved with clear objective standards. Inhouse produces a tamper-proof audit trail of changes.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#161512] p-4 rounded-xl border border-[#C5A880]/15">
                      <div className="font-bold text-xs text-[#C5A880]">Cost of Inhouse License:</div>
                      <div className="font-display font-bold text-2xl text-[#C5A880] mt-1">$49 – $149 / month</div>
                    </div>
                  </div>

                </div>

              </div>
            </section>

            {/* SOLUTION OVERVIEW SECTION */}
            <section className="py-20 md:py-24 px-4 md:px-8 bg-[#0b0b0b] border-t border-white/5">
              <div className="max-w-6xl mx-auto space-y-12">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="text-xs uppercase tracking-widest font-mono text-[#C5A880] font-bold block">
                    Product Integration Layer
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
                    The review layer between AI draft and final signoff.
                  </h2>
                  <p className="text-stone-400 text-sm sm:text-base leading-relaxed">
                    Inhouse bridges the gap between fast drafting and strict legal protection, ensuring employee relations records remain defensible in any labor arbitration or wrongful dismissal lawsuit.
                  </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  
                  {/* Card 1 */}
                  <div className="bg-[#121212] p-6 rounded-2xl border border-white/5 shadow-xl hover:border-[#C5A880]/20 hover:shadow-2xl transition-all space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#C5A880]/10 flex items-center justify-center text-[#C5A880]">
                      <Scale className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-stone-100">Defensive Objective Language</h3>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      Converts vague or passive-aggressive supervisor comments into objective, measurable documentation standards that any corporate lawyer or regulatory auditor can stand by.
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-[#121212] p-6 rounded-2xl border border-white/5 shadow-xl hover:border-[#C5A880]/20 hover:shadow-2xl transition-all space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#C5A880]/10 flex items-center justify-center text-[#C5A880]">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-stone-100">Retaliation Timeline Flags</h3>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      Automatically maps timelines against company leaves, HR complaints, and workers' compensation timelines to alert teams of critical timeline retaliation risk before issuing warnings.
                    </p>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-[#121212] p-6 rounded-2xl border border-white/5 shadow-xl hover:border-[#C5A880]/20 hover:shadow-2xl transition-all space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#C5A880]/10 flex items-center justify-center text-[#C5A880]">
                      <Lock className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-stone-100">Zero-Trust Data Protection</h3>
                    <p className="text-xs text-stone-400 leading-relaxed">
                      Scans documents inside an isolated memory container, instantly sanitizes sensitive personal data (PII), and ensures company HR files never flow into general internet training data.
                    </p>
                  </div>

                </div>

              </div>
            </section>

            {/* PROCESS SECTION: HOW IT WORKS */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#080808] border-b border-white/5">
              <div className="max-w-5xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="bg-white/5 text-[#C5A880] border border-white/10 text-[10px] font-mono tracking-widest px-3 py-1 rounded-full uppercase font-bold">
                    Three-Step Workflow
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
                    From raw draft to certified safe in under five minutes
                  </h2>
                  <p className="text-stone-400 text-sm sm:text-base">
                    No complex setups. Inhouse seamlessly embeds itself within your HR document creation chain.
                  </p>
                </div>

                {/* Step List */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                  
                  {/* Decorative timeline connecting line for desktops */}
                  <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-white/5 -translate-y-8 -z-10" />

                  {/* Step 1 */}
                  <div className="bg-[#121212] p-6 rounded-2xl border border-white/5 relative space-y-4 group hover:bg-[#161616] hover:shadow-2xl hover:border-[#C5A880]/20 transition-all duration-300">
                    <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#C5A880] flex items-center justify-center font-mono font-bold text-black text-sm shadow shadow-[#C5A880]/30">
                      01
                    </div>
                    <div className="pt-2">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileText className="w-5 h-5 text-[#C5A880]" />
                      </div>
                      <h3 className="font-semibold text-lg text-stone-100">Upload or Write</h3>
                      <p className="text-xs text-stone-400 leading-relaxed mt-2">
                        Upload raw Word/PDF templates or paste text directly. Supported categories include termination letters, warning notes, and detailed investigation files.
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="bg-[#121212] p-6 rounded-2xl border border-white/5 relative space-y-4 group hover:bg-[#161616] hover:shadow-2xl hover:border-[#C5A880]/20 transition-all duration-300">
                    <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#C5A880] flex items-center justify-center font-mono font-bold text-black text-sm shadow shadow-[#C5A880]/30">
                      02
                    </div>
                    <div className="pt-2">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Zap className="w-5 h-5 text-[#C5A880]" />
                      </div>
                      <h3 className="font-semibold text-lg text-stone-100">Review Live Flags</h3>
                      <p className="text-xs text-stone-400 leading-relaxed mt-2">
                        Get color-coded compliance markers mapping federal and local guidelines. Highlights are supported by specific citations to relevant employment rules and state wage laws.
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="bg-[#121212] p-6 rounded-2xl border border-white/5 relative space-y-4 group hover:bg-[#161616] hover:shadow-2xl hover:border-[#C5A880]/20 transition-all duration-300">
                    <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#C5A880] flex items-center justify-center font-mono font-bold text-black text-sm shadow shadow-[#C5A880]/30">
                      03
                    </div>
                    <div className="pt-2">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileCheck className="w-5 h-5 text-[#C5A880]" />
                      </div>
                      <h3 className="font-semibold text-lg text-stone-100">Apply Vetted Rewrites</h3>
                      <p className="text-xs text-stone-400 leading-relaxed mt-2">
                        Choose attorney-formulated alternatives with a single click. Save compliance audit reports to document proper corrective workflows for eventual court safety.
                      </p>
                    </div>
                  </div>

                </div>

              </div>
            </section>

            {/* FEATURES GRID SECTION */}
            <section className="py-20 md:py-24 px-4 md:px-8 bg-[#0c0c0c] border-y border-white/5">
              <div className="max-w-6xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="text-xs uppercase tracking-widest font-mono text-[#C5A880] font-bold block">
                    Product Capabilities
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
                    Compliance features built for the courtroom
                  </h2>
                  <p className="text-stone-400 text-sm sm:text-base">
                    Every element of Inhouse is configured with one objective: absolute visual defensibility under pressure.
                  </p>
                </div>

                {/* Features bento-style list */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {features.map((feat, index) => (
                    <div 
                      key={index} 
                      className="bg-[#121212] p-6 rounded-2xl border border-white/5 shadow-xl hover:shadow-2xl hover:border-[#C5A880]/20 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono bg-[#C5A880]/10 text-[#C5A880] border border-[#C5A880]/20 px-2 py-0.5 rounded-full font-bold">
                            {feat.badge}
                          </span>
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880]" />
                        </div>
                        <h3 className="font-bold text-lg text-stone-100">{feat.title}</h3>
                        <p className="text-xs text-stone-400 leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </section>

            {/* SOCIAL PROOF / TESTIMONIALS */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#080808] border-b border-white/5">
              <div className="max-w-6xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="bg-[#C5A880]/10 text-[#C5A880] border border-[#C5A880]/20 text-[10px] font-mono tracking-widest px-3 py-1 rounded-full uppercase font-bold">
                    TESTIMONIALS
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
                    Trusted by HR Teams & General Counsel alike
                  </h2>
                  <p className="text-stone-400 text-sm sm:text-base">
                    See how managers and legal experts rely on Inhouse to streamline operations and decrease labor dispute liability.
                  </p>
                </div>

                {/* Testimonial Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {testimonials.map((test, index) => (
                    <div 
                      key={index} 
                      className="bg-[#121212] p-6 sm:p-8 rounded-2xl border border-white/5 shadow-xl flex flex-col justify-between space-y-6"
                    >
                      <p className="italic text-stone-300 text-xs sm:text-sm leading-relaxed">
                        "{test.quote}"
                      </p>
                      
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm ${test.avatarColor}`}>
                          {test.author[0]}
                        </div>
                        <div>
                          <div className="font-bold text-xs text-stone-100">{test.author}</div>
                          <div className="text-[10px] text-stone-400 font-medium">
                            {test.role}, <span className="font-semibold text-stone-300">{test.company}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Case Study Callout Box */}
                <div className="bg-[#121212] text-white p-8 rounded-3xl relative overflow-hidden border border-[#C5A880]/20 shadow-2xl shadow-black">
                  <div className="absolute right-0 bottom-0 top-0 w-1/3 bg-white/5 -skew-x-12 translate-x-12 pointer-events-none" />
                  <div className="relative z-10 max-w-3xl space-y-4">
                    <div className="inline-flex items-center gap-1.5 bg-[#C5A880]/10 border border-[#C5A880]/20 text-[#C5A880] text-[10px] font-mono uppercase tracking-wider px-2.5 py-1 rounded-full">
                      <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
                      <span>CASE STUDY RECORD</span>
                    </div>
                    <h3 className="font-display font-bold text-xl sm:text-2xl leading-snug text-stone-100">
                      Midwest Logistics group reduced average separation turnaround from 5 days to 10 minutes while eliminating employee complaints and documentation disputes by 100%.
                    </h3>
                    <p className="text-xs text-stone-400 max-w-xl">
                      By deploying Inhouse as a mandatory sign-off layer for all warehouse supervisor PIP drafts, human resources eliminated manual external legal audits for standard compliance.
                    </p>
                  </div>
                </div>

              </div>
            </section>

            {/* PRICING SECTION & ROI CALCULATOR */}
            <section id="pricing" className="py-20 md:py-28 px-4 md:px-8 bg-[#0c0c0c] border-t border-white/5">
              <div className="max-w-6xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <span className="text-xs uppercase tracking-widest font-mono text-[#C5A880] font-bold block">
                    Transparent SaaS Plans
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight text-white">
                    A fraction of the cost of one billable legal hour.
                  </h2>
                  <p className="text-stone-400 text-sm sm:text-base">
                    Choose the compliance layer that matches your workforce scale. Get started checking high-stakes drafts in minutes.
                  </p>

                  {/* Toggle Period */}
                  <div className="pt-4 flex items-center justify-center gap-3">
                    <span className={`text-xs font-semibold ${billingPeriod === "monthly" ? "text-white" : "text-stone-500"}`}>
                      Monthly Billing
                    </span>
                    <button 
                      onClick={() => setBillingPeriod(prev => prev === "monthly" ? "annually" : "monthly")}
                      className="w-11 h-6 rounded-full bg-[#C5A880] p-0.5 transition-all flex items-center shadow-inner cursor-pointer"
                    >
                      <div className={`w-5 h-5 rounded-full bg-black shadow-sm transition-all transform ${
                        billingPeriod === "annually" ? "translate-x-5" : "translate-x-0"
                      }`} />
                    </button>
                    <span className={`text-xs font-semibold ${billingPeriod === "annually" ? "text-white" : "text-stone-500"} flex items-center gap-1.5`}>
                      <span>Annually (Save 20%)</span>
                      <span className="bg-[#C5A880]/15 text-[#C5A880] border border-[#C5A880]/30 text-[9px] font-bold px-1.5 py-0.5 rounded-md">
                        Best Value
                      </span>
                    </span>
                  </div>
                </div>

                {/* Pricing Tiers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
                  
                  {/* Starter Tier */}
                  <div className="bg-[#121212] p-6 sm:p-8 rounded-2xl border border-white/5 shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-bold text-lg text-stone-100">Starter Plan</h3>
                        <p className="text-[11px] text-stone-400 font-medium">Best for HR teams of one & startups</p>
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-display font-bold text-white">
                          ${billingPeriod === "annually" ? "49" : "59"}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">/ user / month</span>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-white/5 text-xs text-stone-300">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>5 compliance scans per month</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>Standard compliance checks</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>Jurisdiction mapping (2 states)</span>
                        </div>
                        <div className="flex items-center gap-2 text-stone-500">
                          <Minus className="w-4 h-4 shrink-0" />
                          <span>No custom compliance templates</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/auth?mode=signup&plan=starter&period=${billingPeriod}`}
                      className="w-full bg-white/5 hover:bg-white/10 text-stone-100 text-center font-bold text-xs py-3 rounded-xl transition-all"
                    >
                      Start Free Trial
                    </Link>
                  </div>

                  {/* Pro Tier (Featured) */}
                  <div className="bg-[#121212] p-6 sm:p-8 rounded-2xl border border-[#C5A880] shadow-2xl relative shadow-black flex flex-col justify-between space-y-6">
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#C5A880] text-black text-[9px] font-mono tracking-widest font-bold uppercase px-3 py-1 rounded-full">
                      Most Popular
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-stone-100">Professional</h3>
                          <p className="text-[11px] text-[#C5A880] font-bold">Best for mid-market HR teams</p>
                        </div>
                        <span className="bg-[#C5A880]/15 text-[#C5A880] text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-[#C5A880]/30">
                          HOT
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-display font-bold text-white">
                          ${billingPeriod === "annually" ? "149" : "189"}
                        </span>
                        <span className="text-xs text-stone-500 font-medium">/ user / month</span>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-white/5 text-xs text-stone-300">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span className="font-semibold text-stone-100">Unlimited compliance scans</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>All 50 states supported</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>Retaliation risk timeline scanner</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>BambooHR & Workday integration</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>Instant PII Sanitizer tool</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/auth?mode=signup&plan=professional&period=${billingPeriod}`}
                      className="w-full bg-[#C5A880] hover:bg-[#b4966e] text-black text-center font-bold text-xs py-3 rounded-xl transition-all shadow-lg shadow-[#C5A880]/20"
                    >
                      Get Started Now
                    </Link>
                  </div>

                  {/* Enterprise Tier */}
                  <div className="bg-[#121212] text-stone-100 p-6 sm:p-8 rounded-2xl border border-white/5 shadow-2xl shadow-black flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-bold text-lg text-stone-100">Enterprise</h3>
                        <p className="text-[11px] text-stone-400 font-medium font-mono">Custom compliance needs</p>
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-display font-bold text-white">Custom</span>
                        <span className="text-xs text-stone-500 font-medium">/ annual agreement</span>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-white/5 text-xs text-stone-300">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>SSO & custom user permissioning</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>Dedicated legal partner support</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>Custom regulatory detection rules</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#C5A880] shrink-0" />
                          <span>On-prem / custom cloud integrations</span>
                        </div>
                      </div>
                    </div>

                    <a 
                      href="#final-cta"
                      className="w-full bg-white/5 hover:bg-white/10 text-stone-100 text-center font-bold text-xs py-3 rounded-xl transition-all"
                    >
                      Contact Sales
                    </a>
                  </div>

                </div>

                {/* INTERACTIVE ROI CALCULATOR COMPONENT */}
                <div className="bg-[#121212] rounded-3xl border border-white/5 p-6 sm:p-10 shadow-2xl shadow-black space-y-8">
                  
                  {/* Header */}
                  <div className="border-b border-white/5 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-2xl text-stone-100 flex items-center gap-2">
                        <Scale className="w-5 h-5 text-[#C5A880]" />
                        <span>Interactive ROI Calculator</span>
                      </h3>
                      <p className="text-xs text-stone-400">
                        Calculate exact cost savings bypassing manual attorney checks with Inhouse.
                      </p>
                    </div>
                    <div className="bg-white/5 text-[10px] font-mono tracking-widest font-semibold px-2.5 py-1 rounded-md border border-white/10 text-[#C5A880] uppercase">
                      Based on standard market rates
                    </div>
                  </div>

                  {/* Calculator Body Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                    
                    {/* Controls Column */}
                    <div className="lg:col-span-7 space-y-6">
                      
                      {/* Control 1: Memos checked */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-stone-300">
                            High-Stakes Memos Checked Per Month:
                          </label>
                          <span className="font-mono text-sm font-bold bg-white/5 text-[#C5A880] px-2 py-0.5 rounded border border-white/10">
                            {memosPerMonth} Memos
                          </span>
                        </div>
                        <input 
                          type="range"
                          min="1"
                          max="40"
                          value={memosPerMonth}
                          onChange={(e) => setMemosPerMonth(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C5A880]"
                        />
                        <div className="flex justify-between text-[10px] text-stone-500 font-medium">
                          <span>1 memo</span>
                          <span>20 memos</span>
                          <span>40 memos</span>
                        </div>
                      </div>

                      {/* Control 2: Hourly Rate */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-stone-300">
                            Your Employment Attorney's Hourly Rate:
                          </label>
                          <span className="font-mono text-sm font-bold bg-white/5 text-[#C5A880] px-2 py-0.5 rounded border border-white/10 flex items-center">
                            <DollarSign className="w-3.5 h-3.5 text-[#C5A880]" />
                            <span>{attorneyHourlyRate}/hr</span>
                          </span>
                        </div>
                        <input 
                          type="range"
                          min="200"
                          max="600"
                          step="25"
                          value={attorneyHourlyRate}
                          onChange={(e) => setAttorneyHourlyRate(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-white/10 rounded-lg appearance-none cursor-pointer accent-[#C5A880]"
                        />
                        <div className="flex justify-between text-[10px] text-stone-500 font-medium">
                          <span>$200/hr</span>
                          <span>$400/hr</span>
                          <span>$600/hr</span>
                        </div>
                      </div>

                      {/* Info Disclosure */}
                      <div className="bg-white/5 p-4 rounded-xl border border-white/5 text-[11px] text-stone-400 leading-relaxed">
                        💡 **Note on variables**: Employment lawyers spend an average of 45 minutes to review and align a standard HR termination memo or a complex investigation outline for proper judicial compliance.
                      </div>

                    </div>

                    {/* Results Display Column */}
                    <div className="lg:col-span-5 bg-[#161616] rounded-2xl border border-white/5 p-6 flex flex-col justify-between space-y-6">
                      
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold uppercase font-mono tracking-wider text-[#C5A880]">
                          Estimated Annual Value
                        </h4>

                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold text-stone-400">Legal Billable Hours Bypassed:</div>
                          <div className="font-display font-bold text-2xl text-stone-100">
                            {attorneyHoursSavedPerYear} Hours / year
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold text-stone-400">Equivalent Attorney Fees:</div>
                          <div className="font-display font-bold text-2xl text-stone-100">
                            ${totalAttorneySavings.toLocaleString()} / year
                          </div>
                        </div>

                        <div className="pt-4 border-t border-white/5 space-y-1">
                          <div className="text-[11px] font-bold text-[#C5A880] flex items-center gap-1">
                            <TrendingDown className="w-4 h-4" />
                            <span>Net Annual Savings with Inhouse:</span>
                          </div>
                          <div className="font-display font-bold text-4xl text-[#C5A880]">
                            ${Math.max(0, netSavings).toLocaleString()}
                          </div>
                          <p className="text-[10px] text-stone-500">
                            Equivalent to {Math.max(0, Math.round(netSavings / 149))} months of fully paid Professional licenses.
                          </p>
                        </div>
                      </div>

                      <a 
                        href="#final-cta"
                        className="bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-xs py-3 px-4 rounded-xl text-center transition-all block shadow-lg shadow-[#C5A880]/20"
                      >
                        Claim My Savings Trial
                      </a>

                    </div>

                  </div>

                </div>

              </div>
            </section>

            {/* FAQ SECTION */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#080808] border-b border-white/5">
              <div className="max-w-4xl mx-auto space-y-12">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="inline-flex items-center gap-1.5 bg-[#C5A880]/10 text-[#C5A880] border border-[#C5A880]/20 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>HAVE QUESTIONS?</span>
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">
                    Addressing common compliance concerns
                  </h2>
                  <p className="text-stone-400 text-sm sm:text-base">
                    Find immediate answers regarding data protection, legal compliance rules, and customizations.
                  </p>
                </div>

                {/* FAQ Search Control */}
                <div className="relative max-w-md mx-auto">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-[#C5A880]" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search compliance concerns..."
                    value={faqSearchQuery}
                    onChange={(e) => setFaqSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-white/5 rounded-xl bg-[#121212] placeholder-stone-500 text-stone-200 text-sm focus:outline-none focus:ring-1 focus:ring-[#C5A880] focus:border-[#C5A880] transition-all"
                  />
                </div>

                {/* FAQ List */}
                <div className="space-y-4">
                  {filteredFaqs.length > 0 ? (
                    filteredFaqs.map((faq, idx) => (
                      <div 
                        key={idx}
                        className="bg-[#121212] rounded-2xl border border-white/5 overflow-hidden transition-all"
                      >
                        <button
                          onClick={() => setExpandedFaqIndex(expandedFaqIndex === idx ? null : idx)}
                          className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 font-semibold text-stone-100 text-sm sm:text-base hover:bg-white/5"
                        >
                          <span>{faq.question}</span>
                          <div className="text-stone-500 shrink-0">
                            {expandedFaqIndex === idx ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                          </div>
                        </button>
                        
                        <AnimatePresence initial={false}>
                          {expandedFaqIndex === idx && (
                            <motion.div
                              initial={{ height: 0 }}
                              animate={{ height: "auto" }}
                              exit={{ height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden bg-[#161616] border-t border-white/5"
                            >
                              <p className="p-5 sm:p-6 text-xs sm:text-sm text-stone-300 leading-relaxed">
                                {faq.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 bg-[#121212] rounded-2xl border border-white/5 text-stone-400 text-xs font-medium">
                      No questions found matching your query. Please contact support.
                    </div>
                  )}
                </div>

              </div>
            </section>

                        {/* FINAL CTA SECTION */}
            <section id="final-cta" className="py-20 md:py-32 px-4 md:px-8 bg-gradient-to-b from-[#080808] to-[#0c0c0c] border-b border-white/5">
              <div className="max-w-4xl mx-auto">
                <div className="bg-[#121212] text-white rounded-3xl border border-[#C5A880]/20 p-8 sm:p-16 text-center space-y-8 relative overflow-hidden shadow-2xl shadow-black">
                  
                  {/* Subtle Glowing Decorative Gradients */}
                  <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#C5A880]/15 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#C5A880]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                    
                    <div className="inline-flex items-center gap-1.5 bg-[#C5A880]/10 text-[#C5A880] text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full border border-[#C5A880]/20 font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-[#C5A880]" />
                      <span>RISK-FREE COMPLIANCE CHECK</span>
                    </div>

                    <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight text-white leading-[1.15]">
                      Protect your company before the memo leaves the room.
                    </h2>

                    <p className="text-stone-300 text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
                      Get started today with a fully-featured, 14-day compliance trial. No credit card required. Cancel anytime with a single click.
                    </p>

                    {/* Simple Capture Form */}
                    {!leadFormSubmitted ? (
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (emailInput.trim()) setLeadFormSubmitted(true);
                        }}
                        className="flex flex-col sm:flex-row items-stretch sm:items-center max-w-md mx-auto gap-2.5 pt-4"
                      >
                        <input 
                          type="email"
                          required
                          placeholder="Enter your professional email"
                          value={emailInput}
                          onChange={(e) => setEmailInput(e.target.value)}
                          className="bg-black/45 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-stone-500 focus:outline-none focus:ring-1 focus:ring-[#C5A880] flex-grow"
                        />
                        <button
                          type="submit"
                          className="bg-[#C5A880] hover:bg-[#b4966e] text-black font-bold text-sm px-6 py-3 rounded-xl transition-all shadow-md shadow-black/25 whitespace-nowrap cursor-pointer"
                        >
                          Start Free Trial
                        </button>
                      </form>
                    ) : (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 bg-[#C5A880]/10 border border-[#C5A880]/30 rounded-2xl max-w-md mx-auto text-center"
                      >
                        <CheckCircle2 className="w-6 h-6 text-[#C5A880] mx-auto mb-2" />
                        <span className="text-sm font-bold block text-white">Trial Provisioned!</span>
                        <span className="text-xs text-stone-300 mt-1 block">
                          Check <strong>{emailInput}</strong> to finalize your security login and unlock unlimited document scans.
                        </span>
                      </motion.div>
                    )}

                    {/* Trust list */}
                    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-6 text-xs text-stone-400 font-semibold font-mono uppercase tracking-wider">
                      <div className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-[#C5A880]" />
                        <span>No credit card required</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-[#C5A880]" />
                        <span>Instant workspace set-up</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Check className="w-3.5 h-3.5 text-[#C5A880]" />
                        <span>Cancel anytime</span>
                      </div>
                    </div>

                  </div>

                </div>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="bg-[#060606] text-stone-400 text-xs py-12 px-4 md:px-8 border-t border-white/5">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                
                {/* Brand info */}
                <div className="space-y-3 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2 text-white">
                    <Shield className="w-4 h-4 text-[#C5A880]" />
                    <span className="font-display font-bold text-lg">inhouse</span>
                  </div>
                  <p className="text-[11px] max-w-sm">
                    Inhouse provides automated quality assurance audits for high-stakes employee documentation. We are not a law firm and our platform scans do not constitute formal legal advice.
                  </p>
                  <div className="text-[10px] text-stone-500 font-mono">
                    Inhouse Technologies, Inc. © 2026. All rights reserved.
                  </div>
                </div>

                {/* Badges / Standards */}
                <div className="flex flex-wrap justify-center gap-4 items-center">
                  <div className="bg-white/5 text-[#C5A880] px-3 py-1.5 rounded border border-[#C5A880]/20 font-mono text-[10px]">
                    SOC2 TYPE II CERTIFIED
                  </div>
                  <div className="bg-white/5 text-[#C5A880] px-3 py-1.5 rounded border border-[#C5A880]/20 font-mono text-[10px]">
                    GDPR COMPLIANT
                  </div>
                  <div className="bg-white/5 text-[#C5A880] px-3 py-1.5 rounded border border-[#C5A880]/20 font-mono text-[10px]">
                    HIPAA READY
                  </div>
                </div>

              </div>
            </footer>

          </motion.div>
        )}

        {/* DEVELOPER HANDOFF BLUEPRINT VIEW */}
        {activeTab === "blueprint" && (
          <motion.div
            key="blueprint-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.3 }}
            className="max-w-6xl mx-auto py-12 px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            
            {/* Sidebar Navigation */}
            <div className="lg:col-span-3 lg:sticky lg:top-28 space-y-4">
              <div className="bg-[#121212] rounded-2xl border border-white/5 p-4 shadow-xl space-y-3">
                <div className="font-mono text-[10px] uppercase font-bold tracking-wider text-[#C5A880]">
                  Blueprint Sections
                </div>
                <div className="space-y-1">
                  {blueprintSections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="block px-3 py-2 text-xs font-semibold rounded-lg text-stone-400 hover:text-white hover:bg-white/5 transition-all border-l-2 border-transparent hover:border-[#C5A880]"
                    >
                      {sec.title}
                    </a>
                  ))}
                  <a
                    key="copy-guidelines-link"
                    href="#copy-guidelines"
                    className="block px-3 py-2 text-xs font-bold rounded-lg text-stone-400 hover:text-[#C5A880] hover:bg-white/5 transition-all"
                  >
                    📝 Copywriting Guidelines
                  </a>
                  <a
                    key="technical-notes-link"
                    href="#technical-notes"
                    className="block px-3 py-2 text-xs font-bold rounded-lg text-stone-400 hover:text-[#C5A880] hover:bg-white/5 transition-all"
                  >
                    🛠️ Technical Handout Notes
                  </a>
                </div>
              </div>

              {/* Quick Action Block */}
              <div className="bg-[#121212] text-white p-5 rounded-2xl space-y-3 shadow-xl border border-white/5">
                <h4 className="font-bold text-xs flex items-center gap-1.5">
                  <FileCheck className="w-4 h-4 text-[#C5A880]" />
                  <span>Ready to build?</span>
                </h4>
                <p className="text-[11px] text-stone-400 leading-relaxed">
                  This blueprint contains raw text resources, layout copy, and scenario triggers needed by an AI builder or frontend developer.
                </p>
                <button
                  onClick={() => handleCopyToClipboard(
                    blueprintSections.map(s => `## ${s.title}\n\n${s.content}`).join("\n\n"),
                    "full"
                  )}
                  className="w-full bg-[#C5A880] hover:bg-[#b4966e] text-black text-xs font-bold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 transition-all shadow shadow-black/45 cursor-pointer"
                >
                  {copiedSectionId === "full" ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedSectionId === "full" ? "Copied All!" : "Copy Full Blueprint"}</span>
                </button>
              </div>
            </div>

            {/* Documentation Core Area */}
            <div className="lg:col-span-9 space-y-12">
              
              {/* Introduction Card */}
              <div className="bg-[#121212] rounded-2xl border border-white/5 p-6 sm:p-8 space-y-4 shadow-xl">
                <h2 className="font-display font-bold text-2xl text-white">
                  Inhouse HR Compliance Page Blueprint
                </h2>
                <p className="text-stone-300 text-xs sm:text-sm leading-relaxed">
                  This detailed developer handoff guide outlines the complete landing page structure, copywriting elements, validation formulas, and mock database states. Copy individual markdown chunks directly to seed your code.
                </p>
              </div>

              {/* Sections list rendering */}
              <div className="space-y-8">
                {blueprintSections.map((sec) => (
                  <div 
                    key={sec.id} 
                    id={sec.id}
                    className="bg-[#121212] rounded-2xl border border-white/5 shadow-xl overflow-hidden scroll-mt-28"
                  >
                    {/* Block Title Header */}
                    <div className="bg-[#161616] border-b border-white/5 p-4 sm:px-6 flex items-center justify-between gap-4">
                      <h3 className="font-semibold text-white text-sm sm:text-base">
                        {sec.title}
                      </h3>
                      <button
                        onClick={() => handleCopyToClipboard(sec.content, sec.id)}
                        className="bg-white/5 hover:bg-white/10 border border-white/10 text-stone-200 font-bold text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
                      >
                        {copiedSectionId === sec.id ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-[#C5A880]" />
                            <span className="text-[#C5A880]">Copied!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3.5 h-3.5" />
                            <span>Copy Section</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Block Content Render */}
                    <div className="p-6 sm:p-8">
                      <pre className="text-xs text-stone-300 font-mono bg-[#0c0c0c] p-4 rounded-xl border border-white/5 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                        {sec.content}
                      </pre>
                    </div>

                  </div>
                ))}
              </div>

              {/* Extra guidelines blocks */}
              <div id="copy-guidelines" className="bg-[#121212] rounded-2xl border border-white/5 shadow-xl overflow-hidden scroll-mt-28">
                <div className="bg-[#161616] border-b border-white/5 p-4 sm:px-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-[#C5A880]" />
                    <span className="font-semibold text-white text-sm sm:text-base">📝 Copywriting & Voice Guidelines</span>
                  </div>
                </div>
                <div className="p-6 sm:p-8 text-xs sm:text-sm text-stone-300 space-y-4 leading-relaxed">
                  <p>
                    Maintain a voice that balances **empathy for the high pressure HR professionals face** with **authoritative compliance reassurance**. Do not sound overly dramatic or sensational, but clearly articulate the financial stakes of errors.
                  </p>
                  <ul className="list-disc pl-5 space-y-2 text-xs">
                    <li><strong>Target Reading Level:</strong> 8th to 10th grade. Keep sentence structures clean and bypass unnecessarily dense legalese unless detailing legal citations.</li>
                    <li><strong>Tone words:</strong> Professional, Vigilant, Objective, Safeguarded, Direct.</li>
                    <li><strong>Keywords to prioritize (SEO):</strong> Wrongful discharge protection, HR compliance memo reviews, employee separation templates, retaliation risk timeline analysis, legal spell check tool.</li>
                    <li><strong>Scannability rules:</strong> Break text structures up with bullet markers every 3 sentences. Bold key metrics such as <strong className="text-[#C5A880]">0 Wrongful Dismissal claims</strong> or <strong className="text-[#C5A880]">$50,000 litigation avoidance</strong> to draw the eye.</li>
                  </ul>
                </div>
              </div>

              {/* Technical handout notes */}
              <div id="technical-notes" className="bg-[#121212] rounded-2xl border border-white/5 shadow-xl overflow-hidden scroll-mt-28">
                <div className="bg-[#161616] border-b border-white/5 p-4 sm:px-6 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#C5A880]" />
                    <span className="font-semibold text-white text-sm sm:text-base">🛠️ Technical Handout Notes</span>
                  </div>
                </div>
                <div className="p-6 sm:p-8 text-xs sm:text-sm text-stone-300 space-y-4 leading-relaxed">
                  <p>
                    When handing this file structure to an AI platform or developer, advise them of the following architectural rules:
                  </p>
                  <div className="space-y-3 text-xs bg-[#0c0c0c] p-4 rounded-xl border border-white/5 font-mono leading-relaxed text-stone-300">
                    <div>1. **State Persistence Strategy**: Use React useState with standard local persistence or standard state selectors to manage active drafts without database overhead for simple landing demos.</div>
                    <div>2. **Data Sanitization**: Prioritize regex matching or pre-defined patterns to perform client-side redacting of PII names (John, Robert, etc.) to showcase user privacy in action.</div>
                    <div>3. **Responsiveness Constraints**: The interactive memo editor uses full responsive grids (`grid-cols-1 lg:grid-cols-12`) ensuring perfect touch safety on tablets and smartphones.</div>
                    <div>4. **Animation Triggers**: All modal alerts use Framer Motion layout boundaries (`AnimatePresence`) for seamless alert slides.</div>
                  </div>
                </div>
              </div>

            </div>

          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
