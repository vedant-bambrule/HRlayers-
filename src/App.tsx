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
  Zap, 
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
  demoScenarios, 
  faqs, 
  features,
  DemoMemoScenario,
  DemoFinding
} from "./data";

export default function App() {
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

  // FAQ accordion state
  const [expandedFaqIndex, setExpandedFaqIndex] = useState<number | null>(0);
  const [faqSearchQuery, setFaqSearchQuery] = useState("");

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
  const HRlayersAnnualCost = billingPeriod === "annually" ? 57.5 * 12 : 69 * 12;
  const netSavings = totalAttorneySavings - HRlayersAnnualCost;

  // Filter FAQs
  const filteredFaqs = faqs.filter(
    faq => 
      faq.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) || 
      faq.answer.toLowerCase().includes(faqSearchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#F7F8F5] text-[#183225] font-sans antialiased selection:bg-[#367653] selection:text-white">
      
      {/* GLOBAL BANNER */}
      <div className="bg-[#FFFFFF] text-[#455A4B] text-xs py-2 px-4 text-center font-mono tracking-wider flex items-center justify-center gap-2 border-b border-[#DFE6DD]">
        <Sparkles className="w-3 h-3 text-[#367653] animate-pulse" />
        <span>A CLEARER FIRST REVIEW FOR SENSITIVE HR DOCUMENTS</span>
        <span className="hidden md:inline bg-[#367653] text-white text-[10px] font-bold px-1.5 py-0.5 rounded ml-2">SAMPLE</span>
      </div>

      {/* HEADER */}
      <header className="sticky top-0 z-50 bg-[#F7F8F5]/80 backdrop-blur-md border-b border-[#D5E0D4] px-4 md:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#204C36] to-[#367653] flex items-center justify-center shadow-lg shadow-[#367653]/10">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display font-bold text-2xl tracking-tight text-[#183225]">HRlayers</span>
                <span className="text-[10px] font-mono tracking-widest bg-[#EDF3EC] text-[#367653] border border-[#D5E0D4] font-medium px-2 py-0.5 rounded-full uppercase">AI draft review</span>
              </div>
              <p className="text-xs text-[#617468] font-medium hidden sm:block">AI-assisted document review for HR teams</p>
            </div>
          </div>

          {/* Action Button */}
          <div className="hidden lg:block">
            <a 
              href="/scan" 
              className="bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-sm px-5 py-2.5 rounded-xl transition-all shadow-sm hover:shadow flex items-center gap-2"
            >
              <span>Try HRlayers free</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

        </div>
      </header>

      {/* CONTENT REGION */}
      <AnimatePresence mode="wait">
        
        {/* LANDING PAGE PREVIEW VIEW */}
        <motion.div>
            
            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-12 pb-24 md:py-24 px-4 md:px-8 bg-[#F7F8F5]">
              {/* Geometric Ambient Accents */}
              <div className="absolute top-1/4 right-0 w-96 h-96 bg-[#367653]/5 rounded-full blur-3xl -z-10" />
              <div className="absolute bottom-0 left-10 w-80 h-80 bg-[#367653]/3 rounded-full blur-3xl -z-10" />

              <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
                
                {/* Left Column - Hero Content */}
                <div className="lg:col-span-7 space-y-8">
                  
                  {/* Trust Badge */}
                  <div className="inline-flex items-center gap-2 bg-[#EDF3EC] text-[#367653] font-semibold text-xs px-3 py-1.5 rounded-full border border-[#367653]/20">
                    <Shield className="w-3.5 h-3.5" />
                    <span>AI-assisted first review for HR drafts</span>
                  </div>

                  <h1 className="font-display font-bold text-4xl sm:text-5xl md:text-6xl tracking-tight text-[#183225] leading-[1.1]">
                    A clearer first review for <br />
                    <span className="bg-gradient-to-r from-[#24583C] via-[#367653] to-[#9EC4A4] bg-clip-text text-transparent">
                      sensitive HR language
                    </span>
                  </h1>

                  <p className="text-[#617468] text-base sm:text-lg md:text-xl leading-relaxed max-w-2xl">
                    Paste a termination, performance, or investigation draft to surface language that may deserve a closer human review.
                  </p>

                  {/* CTAs */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
                    <Link
                      to="/scan"
                      className="bg-[#367653] hover:bg-[#2B6244] text-white text-center font-bold px-8 py-4 rounded-xl transition-all shadow-lg shadow-[#367653]/10 flex items-center justify-center gap-2"
                    >
                      <span>Try 3 scans free</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                    <a
                      href="#demo"
                      className="bg-[#EDF3EC] hover:bg-[#E7EFE6] text-[#183225] text-center font-bold px-8 py-4 rounded-xl border border-[#D5E0D4] transition-all flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Sparkles className="w-5 h-5 text-[#367653]" />
                      <span>Test Scenario Simulator</span>
                    </a>
                  </div>

                  {/* Mini Trust Badges */}
                  <div className="pt-6 border-t border-[#DFE6DD] space-y-3">
                    <p className="text-xs font-mono uppercase tracking-wider text-[#738178] font-semibold">
                      A PRACTICAL FIRST-PASS WORKFLOW
                    </p>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-[#617468] font-semibold text-xs sm:text-sm">
                      <div className="flex items-center gap-1.5">
                        <Lock className="w-4 h-4 text-emerald-700" />
                        <span>Remove personal details before scanning</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        <span>AI suggestions need human review</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Scale className="w-4 h-4 text-emerald-700" />
                        <span>No legal advice or compliance guarantee</span>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right Column - COMPLIANCE SIMULATOR HERO COMPONENT */}
                <div id="demo" className="lg:col-span-5">
                  <div className="bg-[#FFFFFF] rounded-2xl border border-[#DFE6DD] shadow-2xl shadow-black overflow-hidden">
                    
                    {/* Simulator Header */}
                    <div className="bg-[#EAF0E9] text-[#183225] p-4 flex items-center justify-between border-b border-[#DFE6DD]">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-[#367653] animate-pulse" />
                        <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#455A4B]">
                          HRlayers sample review
                        </span>
                      </div>
                      <div className="bg-[#EDF3EC] text-[#455A4B] text-[10px] font-mono px-2 py-0.5 rounded-md border border-[#D5E0D4]">
                        Illustrative demo
                      </div>
                    </div>

                    {/* Scenario Tabs */}
                    <div className="bg-[#EAF0E9] border-b border-[#DFE6DD] p-2.5 flex items-center gap-1 overflow-x-auto">
                      {demoScenarios.map((scen) => (
                        <button
                          key={scen.id}
                          onClick={() => setSelectedScenarioId(scen.id)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                            selectedScenarioId === scen.id
                              ? "bg-[#E5EEE5] text-[#183225] border border-[#D5E0D4] shadow-sm"
                              : "text-[#617468] hover:text-[#183225]"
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
                          <label className="text-[11px] font-mono uppercase tracking-wider text-[#738178] font-bold">
                            HR DRAFT (EDITABLE)
                          </label>
                          <button 
                            onClick={resetDemo}
                            className="text-[#738178] hover:text-[#367653] text-[11px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Reset Draft</span>
                          </button>
                        </div>

                        {/* Editable Content Frame */}
                        <div className="relative min-h-[180px] bg-[#F0F3EF] rounded-xl p-3 border border-[#DFE6DD] text-xs text-[#455A4B] font-sans leading-relaxed overflow-y-auto">
                          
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
                                              ? "bg-red-50 text-red-300 hover:bg-red-950/60 border border-red-200 border-b-2 border-b-red-500"
                                              : "bg-[#367653]/10 text-[#367653] hover:bg-[#367653]/25 border border-[#367653]/30 border-b-2 border-b-[#367653]"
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
                            <div className="absolute inset-0 bg-[#FFFFFF]/90 flex flex-col items-center justify-center space-y-3">
                              <RefreshCw className="w-6 h-6 text-[#367653] animate-spin" />
                              <span className="font-mono text-xs font-bold text-[#617468] tracking-wider">
                                ANALYZING AGAINST REGULATORY DATABASES...
                              </span>
                            </div>
                          )}

                        </div>
                      </div>

                      {/* Status & Action Bar */}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#F0F3EF] p-3 rounded-xl border border-[#DFE6DD]">
                        
                        {/* Score Indicator */}
                        <div className="flex items-center gap-3">
                          <div className={`w-12 h-12 rounded-full flex flex-col items-center justify-center font-mono font-bold border-2 transition-all duration-300 ${
                            currentRiskScore > 70 
                              ? "border-red-500/50 bg-red-950/30 text-red-700" 
                              : currentRiskScore > 30 
                              ? "border-[#367653]/50 bg-[#367653]/5 text-[#367653]"
                              : "border-emerald-500/50 bg-emerald-950/30 text-emerald-700"
                          }`}>
                            <span className="text-base leading-none">{currentRiskScore}</span>
                            <span className="text-[7px] leading-none text-[#738178]">RISK</span>
                          </div>
                          
                          <div>
                            <div className="text-xs font-bold text-[#344B3D]">
                              {currentRiskScore === 0 ? "Safe for Signoff!" : "Action Required"}
                            </div>
                            <p className="text-[10px] text-[#617468]">
                              {activeFindings.length} liability flags currently active
                            </p>
                          </div>
                        </div>

                        {/* Primary Button */}
                        {!hasScanned ? (
                          <button
                            onClick={handleScan}
                            className="bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-xs py-2.5 px-4 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                          >
                            <Zap className="w-3.5 h-3.5 text-white fill-black" />
                            <span>Scan Draft</span>
                          </button>
                        ) : (
                          <div className="text-xs text-[#617468] font-medium">
                            {appliedCorrections.length > 0 && (
                              <span className="text-emerald-700 font-bold flex items-center gap-1">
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
                                className={`p-4 rounded-xl border border-[#DFE6DD] space-y-3 shadow-2xl shadow-black ${
                                  finding.severity === "critical"
                                    ? "bg-[#181212] border-red-900/30"
                                    : "bg-[#181612] border-[#367653]/15"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <div className="flex items-center gap-2">
                                    <AlertTriangle className={`w-4 h-4 ${
                                      finding.severity === "critical" ? "text-red-700" : "text-[#367653]"
                                    }`} />
                                    <span className="text-xs font-bold uppercase tracking-wider text-[#344B3D] font-mono">
                                      {finding.title}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                    finding.severity === "critical"
                                      ? "bg-red-950 text-red-700 border border-red-900/40"
                                      : "bg-[#367653]/10 text-[#367653] border border-[#367653]/20"
                                  }`}>
                                    {finding.severity} RISK
                                  </span>
                                </div>

                                <div className="space-y-1">
                                  <div className="text-[11px] font-semibold text-[#738178]">LEGAL CITATION / VULNERABILITY</div>
                                  <p className="text-xs text-[#455A4B] leading-relaxed">
                                    {finding.legalContext}
                                  </p>
                                </div>

                                {/* Instant Action */}
                                <button
                                  onClick={() => applyCorrection(finding)}
                                  className="w-full bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-xs py-2 px-3 rounded-lg transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                                >
                                  <Sparkles className="w-3.5 h-3.5 text-white" />
                                  <span>{finding.actionText}</span>
                                </button>
                              </motion.div>
                            );
                          })()
                        ) : activeFindings.length > 0 ? (
                          <div className="p-3 bg-[#F0F3EF] rounded-xl border border-[#DFE6DD] text-center">
                            <p className="text-xs text-[#617468] font-medium">Sample scenario only. The flags and risk score are illustrative, can be wrong, and are not legal advice.</p>
                          </div>
                        ) : (
                          <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 text-center space-y-2">
                            <CheckCircle2 className="w-6 h-6 text-emerald-700 mx-auto" />
                            <h4 className="text-xs font-bold text-emerald-900">Sample corrections applied</h4>
                            <p className="text-[11px] text-emerald-700 max-w-sm mx-auto">
                              This example does not determine whether a real document is accurate, fair, or legally sufficient. Have a qualified person review it.
                            </p>
                          </div>
                        )}
                      </AnimatePresence>

                    </div>

                  </div>
                </div>

              </div>
            </section>

            {/* PROBLEM/PAIN SECTION */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#F7F8F5] border-b border-[#DFE6DD]">
              <div className="max-w-5xl mx-auto space-y-16">
                
                {/* Section Header */}
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <div className="inline-flex items-center gap-1.5 bg-red-50 text-red-700 border border-red-900/30 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>The Workplace Risk Landscape</span>
                  </div>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight text-[#183225]">
                    A clearer review before <br className="hidden sm:inline" />
                    <span className="text-[#367653]">a sensitive HR draft is shared.</span>
                  </h2>
                  <p className="text-[#617468] text-lg leading-relaxed">
                    A writing assistant can polish a sentence. HRlayers helps teams spot language worth reviewing before a draft moves forward.
                  </p>
                </div>

                {/* Comparison Card Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Left Column: Traditional Path (Dangerous) */}
                  <div className="bg-[#FFFFFF] rounded-2xl border border-red-900/10 p-6 sm:p-8 space-y-6 shadow-xl shadow-black">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-red-950/30 flex items-center justify-center">
                          <AlertTriangle className="w-4 h-4 text-red-700" />
                        </div>
                        <span className="font-bold text-sm text-[#183225]">The Traditional Process</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-red-950 text-red-700 border border-red-900/30 px-2 py-0.5 rounded-full">
                        HIGH LIABILITY
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Timeline flow */}
                      <div className="relative pl-6 border-l-2 border-red-900/20 space-y-4">
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#FFFFFF]" />
                          <div className="font-semibold text-xs text-[#344B3D]">STEP 1: Draft written with AI assistance</div>
                          <p className="text-[11px] text-[#617468] mt-0.5">Manager writes separation memo using generic tools, introducing subjective terms.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#FFFFFF]" />
                          <div className="font-semibold text-xs text-[#344B3D]">STEP 2: Spellcheck passes</div>
                          <p className="text-[11px] text-[#617468] mt-0.5">Word confirms spelling is correct. Tone sounds confident but carries structural retaliation risk.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-red-500 border-2 border-[#FFFFFF]" />
                          <div className="font-semibold text-xs text-[#344B3D]">STEP 3: Post-termination demand letter received</div>
                          <p className="text-[11px] text-[#617468] mt-0.5">Complainant's attorney points to vague metrics and recent FMLA leaves to allege wrongful discharge.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#1a1212] p-4 rounded-xl border border-red-950">
                      <div className="font-bold text-xs text-red-700">Potential cost of a dispute varies by case:</div>
                      <div className="font-display font-bold text-2xl text-red-700 mt-1">$45,000 – $150,000+</div>
                    </div>
                  </div>

                  {/* Right Column: HRlayers Path (Compliant) */}
                  <div className="bg-[#FFFFFF] rounded-2xl border border-[#367653]/10 p-6 sm:p-8 space-y-6 shadow-xl shadow-black">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-[#367653]/10 flex items-center justify-center">
                          <Shield className="w-4 h-4 text-[#367653]" />
                        </div>
                        <span className="font-bold text-sm text-[#183225]">The HRlayers Process</span>
                      </div>
                      <span className="text-[10px] font-mono font-bold bg-[#367653]/10 text-[#367653] border border-[#367653]/20 px-2 py-0.5 rounded-full">
                        REVIEW STEP
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Timeline flow */}
                      <div className="relative pl-6 border-l-2 border-[#367653]/10 space-y-4">
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-[#367653] border-2 border-[#FFFFFF]" />
                          <div className="font-semibold text-xs text-[#344B3D]">STEP 1: Upload or write memo</div>
                          <p className="text-[11px] text-[#617468] mt-0.5">Paste text into the scanner and review the AI-generated flags.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-[#367653] border-2 border-[#FFFFFF]" />
                          <div className="font-semibold text-xs text-[#344B3D]">STEP 2: HRlayers scans & rewrites</div>
                          <p className="text-[11px] text-[#617468] mt-0.5">Biased descriptions and state wage compliance issues are auto-flagged and corrected instantly.</p>
                        </div>
                        <div className="relative">
                          <div className="absolute -left-[29px] top-0.5 w-3 h-3 rounded-full bg-[#367653] border-2 border-[#FFFFFF]" />
                          <div className="font-semibold text-xs text-[#344B3D]">STEP 3: A clearer review step</div>
                          <p className="text-[11px] text-[#617468] mt-0.5">The memo is saved with clear objective standards. Use your judgement to decide whether a suggested rewrite fits the facts.</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-[#161512] p-4 rounded-xl border border-[#367653]/15">
                      <div className="font-bold text-xs text-[#367653]">Cost of HRlayers License:</div>
                      <div className="font-display font-bold text-2xl text-[#367653] mt-1">$49 – $149 / month</div>
                    </div>
                  </div>

                </div>

              </div>
            </section>

            {/* SOLUTION OVERVIEW SECTION */}
            <section className="py-20 md:py-24 px-4 md:px-8 bg-[#0b0b0b] border-t border-[#DFE6DD]">
              <div className="max-w-6xl mx-auto space-y-12">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="text-xs uppercase tracking-widest font-mono text-[#367653] font-bold block">
                    Product Integration Layer
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#183225]">
                    The review layer between AI draft and final signoff.
                  </h2>
                  <p className="text-[#617468] text-sm sm:text-base leading-relaxed">
                    HRlayers is an AI-assisted first review for HR teams. It can help surface language to examine; it does not determine legal compliance or replace qualified counsel.
                  </p>
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  
                  {/* Card 1 */}
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] shadow-xl hover:border-[#367653]/20 hover:shadow-2xl transition-all space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#367653]/10 flex items-center justify-center text-[#367653]">
                      <Scale className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-[#183225]">Language worth a second look</h3>
                    <p className="text-xs text-[#617468] leading-relaxed">
                      Flags subjective phrases and offers a possible rewrite for a person to review.
                    </p>
                  </div>

                  {/* Card 2 */}
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] shadow-xl hover:border-[#367653]/20 hover:shadow-2xl transition-all space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#367653]/10 flex items-center justify-center text-[#367653]">
                      <Clock className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-[#183225]">Risk language prompts</h3>
                    <p className="text-xs text-[#617468] leading-relaxed">
                      Highlights text that may warrant context checks, including references to complaints or protected activity.
                    </p>
                  </div>

                  {/* Card 3 */}
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] shadow-xl hover:border-[#367653]/20 hover:shadow-2xl transition-all space-y-4">
                    <div className="w-10 h-10 rounded-xl bg-[#367653]/10 flex items-center justify-center text-[#367653]">
                      <Lock className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-lg text-[#183225]">Use carefully with sensitive data</h3>
                    <p className="text-xs text-[#617468] leading-relaxed">
                      The scanner sends submitted text to configured AI providers. Remove names and other sensitive details before using it.
                    </p>
                  </div>

                </div>

              </div>
            </section>

            {/* PROCESS SECTION: HOW IT WORKS */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#F7F8F5] border-b border-[#DFE6DD]">
              <div className="max-w-5xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="bg-[#EDF3EC] text-[#367653] border border-[#D5E0D4] text-[10px] font-mono tracking-widest px-3 py-1 rounded-full uppercase font-bold">
                    Three-Step Workflow
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#183225]">
                    From draft to a more informed review
                  </h2>
                  <p className="text-[#617468] text-sm sm:text-base">
                    No complex setups. HRlayers seamlessly embeds itself within your HR document creation chain.
                  </p>
                </div>

                {/* Step List */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
                  
                  {/* Decorative timeline connecting line for desktops */}
                  <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-[#EDF3EC] -translate-y-8 -z-10" />

                  {/* Step 1 */}
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] relative space-y-4 group hover:bg-[#F0F3EF] hover:shadow-2xl hover:border-[#367653]/20 transition-all duration-300">
                    <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#367653] flex items-center justify-center font-mono font-bold text-white text-sm shadow shadow-[#367653]/30">
                      01
                    </div>
                    <div className="pt-2">
                      <div className="w-10 h-10 rounded-xl bg-[#EDF3EC] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileText className="w-5 h-5 text-[#367653]" />
                      </div>
                      <h3 className="font-semibold text-lg text-[#183225]">Paste a draft</h3>
                      <p className="text-xs text-[#617468] leading-relaxed mt-2">
                        The current scanner accepts pasted text. Remove names and sensitive personal details before submitting.
                      </p>
                    </div>
                  </div>

                  {/* Step 2 */}
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] relative space-y-4 group hover:bg-[#F0F3EF] hover:shadow-2xl hover:border-[#367653]/20 transition-all duration-300">
                    <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#367653] flex items-center justify-center font-mono font-bold text-white text-sm shadow shadow-[#367653]/30">
                      02
                    </div>
                    <div className="pt-2">
                      <div className="w-10 h-10 rounded-xl bg-[#EDF3EC] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Zap className="w-5 h-5 text-[#367653]" />
                      </div>
                      <h3 className="font-semibold text-lg text-[#183225]">Review AI flags</h3>
                      <p className="text-xs text-[#617468] leading-relaxed mt-2">
                        Review the phrases the model highlights and consider the context behind each suggestion.
                      </p>
                    </div>
                  </div>

                  {/* Step 3 */}
                  <div className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] relative space-y-4 group hover:bg-[#F0F3EF] hover:shadow-2xl hover:border-[#367653]/20 transition-all duration-300">
                    <div className="absolute -top-4 -left-4 w-10 h-10 rounded-full bg-[#367653] flex items-center justify-center font-mono font-bold text-white text-sm shadow shadow-[#367653]/30">
                      03
                    </div>
                    <div className="pt-2">
                      <div className="w-10 h-10 rounded-xl bg-[#EDF3EC] flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <FileCheck className="w-5 h-5 text-[#367653]" />
                      </div>
                      <h3 className="font-semibold text-lg text-[#183225]">Consider rewrite suggestions</h3>
                      <p className="text-xs text-[#617468] leading-relaxed mt-2">
                        Compare a suggested rewrite with the original facts, then decide what to use.
                      </p>
                    </div>
                  </div>

                </div>

              </div>
            </section>

            {/* FEATURES GRID SECTION */}
            <section className="py-20 md:py-24 px-4 md:px-8 bg-[#F0F3EE] border-y border-[#DFE6DD]">
              <div className="max-w-6xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="text-xs uppercase tracking-widest font-mono text-[#367653] font-bold block">
                    Product Capabilities
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#183225]">
                    A practical first review for HR drafts
                  </h2>
                  <p className="text-[#617468] text-sm sm:text-base">
                    The scanner helps teams review common HR document language before sharing a draft.
                  </p>
                </div>

                {/* Features bento-style list */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {features.map((feat, index) => (
                    <div 
                      key={index} 
                      className="bg-[#FFFFFF] p-6 rounded-2xl border border-[#DFE6DD] shadow-xl hover:shadow-2xl hover:border-[#367653]/20 transition-all duration-200 flex flex-col justify-between"
                    >
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] font-mono bg-[#367653]/10 text-[#367653] border border-[#367653]/20 px-2 py-0.5 rounded-full font-bold">
                            {feat.badge}
                          </span>
                          <CheckCircle2 className="w-4 h-4 text-[#367653]" />
                        </div>
                        <h3 className="font-bold text-lg text-[#183225]">{feat.title}</h3>
                        <p className="text-xs text-[#617468] leading-relaxed">
                          {feat.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

              </div>
            </section>

            {/* PRICING SECTION & ROI CALCULATOR */}
            <section id="pricing" className="py-20 md:py-28 px-4 md:px-8 bg-[#F0F3EE] border-t border-[#DFE6DD]">
              <div className="max-w-6xl mx-auto space-y-16">
                
                {/* Header */}
                <div className="text-center max-w-3xl mx-auto space-y-4">
                  <span className="text-xs uppercase tracking-widest font-mono text-[#367653] font-bold block">
                    Simple plans
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight text-[#183225]">
                    Plans for an AI-assisted first review.
                  </h2>
                  <p className="text-[#617468] text-sm sm:text-base">
                    Select a plan based on how many drafts you expect to review.
                  </p>

                  {/* Toggle Period */}
                  <div className="pt-4 flex items-center justify-center gap-3">
                    <span className={`text-xs font-semibold ${billingPeriod === "monthly" ? "text-[#183225]" : "text-[#738178]"}`}>
                      Monthly Billing
                    </span>
                    <button 
                      onClick={() => setBillingPeriod(prev => prev === "monthly" ? "annually" : "monthly")}
                      className="w-11 h-6 rounded-full bg-[#367653] p-0.5 transition-all flex items-center shadow-inner cursor-pointer"
                    >
                      <div className={`w-5 h-5 rounded-full bg-black shadow-sm transition-all transform ${
                        billingPeriod === "annually" ? "translate-x-5" : "translate-x-0"
                      }`} />
                    </button>
                    <span className={`text-xs font-semibold ${billingPeriod === "annually" ? "text-[#183225]" : "text-[#738178]"} flex items-center gap-1.5`}>
                      <span>Annual billing</span>
                    </span>
                  </div>
                </div>

                {/* Pricing Tiers Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
                  
                  {/* Starter Tier */}
                  <div className="bg-[#FFFFFF] p-6 sm:p-8 rounded-2xl border border-[#DFE6DD] shadow-xl hover:shadow-2xl transition-all flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <div>
                        <h3 className="font-bold text-lg text-[#183225]">Starter Plan</h3>
                        <p className="text-[11px] text-[#617468] font-medium">Best for HR teams of one & startups</p>
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-display font-bold text-[#183225]">
                          ${billingPeriod === "annually" ? "15.83" : "19"}
                        </span>
                        <span className="text-xs text-[#738178] font-medium">/ account / month</span>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-[#DFE6DD] text-xs text-[#455A4B]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span>5 AI-assisted scans per month</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span>AI-assisted language review</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span>Suggested rewrites for flagged phrases</span>
                        </div>
                        <div className="flex items-center gap-2 text-[#738178]">
                          <Minus className="w-4 h-4 shrink-0" />
                          <span>Pasted text only; no file uploads</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/auth?mode=signup&plan=starter&period=${billingPeriod}`}
                      className="w-full bg-[#EDF3EC] hover:bg-[#E7EFE6] text-[#183225] text-center font-bold text-xs py-3 rounded-xl transition-all"
                    >
                      Create account
                    </Link>
                  </div>

                  {/* Pro Tier (Featured) */}
                  <div className="bg-[#FFFFFF] p-6 sm:p-8 rounded-2xl border border-[#367653] shadow-2xl relative shadow-black flex flex-col justify-between space-y-6">
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#367653] text-white text-[9px] font-mono tracking-widest font-bold uppercase px-3 py-1 rounded-full">
                      PROFESSIONAL
                    </div>

                    <div className="space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="font-bold text-lg text-[#183225]">Professional</h3>
                          <p className="text-[11px] text-[#367653] font-bold">Best for mid-market HR teams</p>
                        </div>
                        <span className="bg-[#367653]/15 text-[#367653] text-[9px] font-mono font-bold px-2 py-0.5 rounded border border-[#367653]/30">
                      UNLIMITED SCANS
                        </span>
                      </div>

                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-display font-bold text-[#183225]">
                          ${billingPeriod === "annually" ? "57.50" : "69"}
                        </span>
                        <span className="text-xs text-[#738178] font-medium">/ account / month</span>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-[#DFE6DD] text-xs text-[#455A4B]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span className="font-semibold text-[#183225]">Unlimited AI-assisted scans</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span>AI-assisted language review</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span>Suggested rewrites for flagged phrases</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#367653] shrink-0" />
                          <span>Remove personal details before scanning</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/auth?mode=signup&plan=professional&period=${billingPeriod}`}
                      className="w-full bg-[#367653] hover:bg-[#2B6244] text-white text-center font-bold text-xs py-3 rounded-xl transition-all shadow-lg shadow-[#367653]/20"
                    >
                      Choose Professional
                    </Link>
                  </div>

                </div>

                {/* INTERACTIVE ROI CALCULATOR COMPONENT */}
                <div className="bg-[#FFFFFF] rounded-3xl border border-[#DFE6DD] p-6 sm:p-10 shadow-2xl shadow-black space-y-8">
                  
                  {/* Header */}
                  <div className="border-b border-[#DFE6DD] pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-display font-bold text-2xl text-[#183225] flex items-center gap-2">
                        <Scale className="w-5 h-5 text-[#367653]" />
                        <span>Interactive ROI Calculator</span>
                      </h3>
                      <p className="text-xs text-[#617468]">
                        Estimate a possible review-cost difference using your own assumptions. This is illustrative, not a promise of savings.
                      </p>
                    </div>
                    <div className="bg-[#EDF3EC] text-[10px] font-mono tracking-widest font-semibold px-2.5 py-1 rounded-md border border-[#D5E0D4] text-[#367653] uppercase">
                      Illustrative estimate
                    </div>
                  </div>

                  {/* Calculator Body Grid */}
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
                    
                    {/* Controls Column */}
                    <div className="lg:col-span-7 space-y-6">
                      
                      {/* Control 1: Memos checked */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-[#455A4B]">
                            High-Stakes Memos Checked Per Month:
                          </label>
                          <span className="font-mono text-sm font-bold bg-[#EDF3EC] text-[#367653] px-2 py-0.5 rounded border border-[#D5E0D4]">
                            {memosPerMonth} Memos
                          </span>
                        </div>
                        <input 
                          type="range"
                          min="1"
                          max="40"
                          value={memosPerMonth}
                          onChange={(e) => setMemosPerMonth(parseInt(e.target.value))}
                          className="w-full h-1.5 bg-[#E7EFE6] rounded-lg appearance-none cursor-pointer accent-[#367653]"
                        />
                        <div className="flex justify-between text-[10px] text-[#738178] font-medium">
                          <span>1 memo</span>
                          <span>20 memos</span>
                          <span>40 memos</span>
                        </div>
                      </div>

                      {/* Control 2: Hourly Rate */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-[#455A4B]">
                            Your Employment Attorney's Hourly Rate:
                          </label>
                          <span className="font-mono text-sm font-bold bg-[#EDF3EC] text-[#367653] px-2 py-0.5 rounded border border-[#D5E0D4] flex items-center">
                            <DollarSign className="w-3.5 h-3.5 text-[#367653]" />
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
                          className="w-full h-1.5 bg-[#E7EFE6] rounded-lg appearance-none cursor-pointer accent-[#367653]"
                        />
                        <div className="flex justify-between text-[10px] text-[#738178] font-medium">
                          <span>$200/hr</span>
                          <span>$400/hr</span>
                          <span>$600/hr</span>
                        </div>
                      </div>

                      {/* Info Disclosure */}
                      <div className="bg-[#EDF3EC] p-4 rounded-xl border border-[#DFE6DD] text-[11px] text-[#617468] leading-relaxed">
                        💡 **Note on variables**: Illustration only: the calculator assumes 45 minutes per document. Actual review time, fees, and outcomes vary. HRlayers is not legal advice.
                      </div>

                    </div>

                    {/* Results Display Column */}
                    <div className="lg:col-span-5 bg-[#F0F3EF] rounded-2xl border border-[#DFE6DD] p-6 flex flex-col justify-between space-y-6">
                      
                      <div className="space-y-4">
                        <h4 className="text-xs font-bold uppercase font-mono tracking-wider text-[#367653]">
                          Illustrative Annual Estimate
                        </h4>

                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold text-[#617468]">Review time assumption:</div>
                          <div className="font-display font-bold text-2xl text-[#183225]">
                            {attorneyHoursSavedPerYear} Hours / year
                          </div>
                        </div>

                        <div className="space-y-1">
                          <div className="text-[10px] font-semibold text-[#617468]">Illustrative review cost:</div>
                          <div className="font-display font-bold text-2xl text-[#183225]">
                            ${totalAttorneySavings.toLocaleString()} / year
                          </div>
                        </div>

                        <div className="pt-4 border-t border-[#DFE6DD] space-y-1">
                          <div className="text-[11px] font-bold text-[#367653] flex items-center gap-1">
                            <TrendingDown className="w-4 h-4" />
                            <span>Illustrative difference after plan cost:</span>
                          </div>
                          <div className="font-display font-bold text-4xl text-[#367653]">
                            ${Math.max(0, netSavings).toLocaleString()}
                          </div>
                          <p className="text-[10px] text-[#738178]">
                            Equivalent to {Math.max(0, Math.round(netSavings / 149))} months of fully paid Professional licenses.
                          </p>
                        </div>
                      </div>

                      <a 
                        href="#final-cta"
                        className="bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-xs py-3 px-4 rounded-xl text-center transition-all block shadow-lg shadow-[#367653]/20"
                      >
                        Try 3 scans free
                      </a>

                    </div>

                  </div>

                </div>

              </div>
            </section>

            {/* FAQ SECTION */}
            <section className="py-20 md:py-28 px-4 md:px-8 bg-[#F7F8F5] border-b border-[#DFE6DD]">
              <div className="max-w-4xl mx-auto space-y-12">
                
                {/* Header */}
                <div className="text-center max-w-2xl mx-auto space-y-4">
                  <span className="inline-flex items-center gap-1.5 bg-[#367653]/10 text-[#367653] border border-[#367653]/20 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>HAVE QUESTIONS?</span>
                  </span>
                  <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-[#183225]">
                    Questions about HR draft review
                  </h2>
                  <p className="text-[#617468] text-sm sm:text-base">
                    Learn how the scanner works, where its limits are, and how to handle submitted text.
                  </p>
                </div>

                {/* FAQ Search Control */}
                <div className="relative max-w-md mx-auto">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-[#367653]" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search compliance concerns..."
                    value={faqSearchQuery}
                    onChange={(e) => setFaqSearchQuery(e.target.value)}
                    className="block w-full pl-10 pr-3 py-2.5 border border-[#DFE6DD] rounded-xl bg-[#FFFFFF] placeholder-[#738178] text-[#344B3D] text-sm focus:outline-none focus:ring-1 focus:ring-[#367653] focus:border-[#367653] transition-all"
                  />
                </div>

                {/* FAQ List */}
                <div className="space-y-4">
                  {filteredFaqs.length > 0 ? (
                    filteredFaqs.map((faq, idx) => (
                      <div 
                        key={idx}
                        className="bg-[#FFFFFF] rounded-2xl border border-[#DFE6DD] overflow-hidden transition-all"
                      >
                        <button
                          onClick={() => setExpandedFaqIndex(expandedFaqIndex === idx ? null : idx)}
                          className="w-full text-left p-5 sm:p-6 flex items-center justify-between gap-4 font-semibold text-[#183225] text-sm sm:text-base hover:bg-[#EDF3EC]"
                        >
                          <span>{faq.question}</span>
                          <div className="text-[#738178] shrink-0">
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
                              className="overflow-hidden bg-[#F0F3EF] border-t border-[#DFE6DD]"
                            >
                              <p className="p-5 sm:p-6 text-xs sm:text-sm text-[#455A4B] leading-relaxed">
                                {faq.answer}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-12 bg-[#FFFFFF] rounded-2xl border border-[#DFE6DD] text-[#617468] text-xs font-medium">
                      No questions found matching your query. Please contact support.
                    </div>
                  )}
                </div>

              </div>
            </section>

                        {/* FINAL CTA SECTION */}
            <section id="final-cta" className="py-20 md:py-32 px-4 md:px-8 bg-gradient-to-b from-[#F7F8F5] to-[#F0F3EE] border-b border-[#DFE6DD]">
              <div className="max-w-4xl mx-auto">
                <div className="bg-[#FFFFFF] text-[#183225] rounded-3xl border border-[#367653]/20 p-8 sm:p-16 text-center space-y-8 relative overflow-hidden shadow-2xl shadow-black">
                  
                  {/* Subtle Glowing Decorative Gradients */}
                  <div className="absolute -top-24 -left-24 w-80 h-80 bg-[#367653]/15 rounded-full blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -right-24 w-80 h-80 bg-[#367653]/5 rounded-full blur-3xl pointer-events-none" />

                  <div className="relative z-10 max-w-2xl mx-auto space-y-6">
                    
                    <div className="inline-flex items-center gap-1.5 bg-[#367653]/10 text-[#367653] text-[10px] font-mono tracking-widest uppercase px-3 py-1 rounded-full border border-[#367653]/20 font-bold">
                      <Sparkles className="w-3.5 h-3.5 text-[#367653]" />
                      <span>AI-ASSISTED FIRST REVIEW</span>
                    </div>

                    <h2 className="font-display font-bold text-3xl sm:text-4xl md:text-5xl tracking-tight text-[#183225] leading-[1.15]">
                      Give sensitive HR drafts a more consistent first review.
                    </h2>

                    <p className="text-[#455A4B] text-sm sm:text-base leading-relaxed max-w-lg mx-auto">
                      Try up to three scans without an account. Create an account to use the product or choose a paid plan.
                    </p>

                    <Link
                      to="/auth?mode=signup"
                      className="inline-flex items-center justify-center gap-2 bg-[#367653] hover:bg-[#2B6244] text-white font-bold text-sm px-7 py-3.5 rounded-xl transition-all shadow-md"
                    >
                      Create a free account
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <p className="text-xs text-[#617468]">Three scans are available before signup. No payment is required to try the scanner.</p>
                  </div>

                </div>
              </div>
            </section>

            {/* FOOTER */}
            <footer className="bg-[#EDF2EC] text-[#617468] text-xs py-12 px-4 md:px-8 border-t border-[#DFE6DD]">
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-8">
                
                {/* Brand info */}
                <div className="space-y-3 text-center md:text-left">
                  <div className="flex items-center justify-center md:justify-start gap-2 text-[#183225]">
                    <Shield className="w-4 h-4 text-[#367653]" />
                    <span className="font-display font-bold text-lg">HRlayers</span>
                  </div>
                  <p className="text-[11px] max-w-sm">
                    HRlayers offers an AI-assisted first review for pasted HR document drafts. We are not a law firm and our platform scans do not constitute formal legal advice.
                  </p>
                  <div className="text-[10px] text-[#738178] font-mono">
                    © 2026 HRlayers. All rights reserved.
                  </div>
                </div>

                {/* Badges / Standards */}
                <div className="flex flex-wrap justify-center gap-4 items-center">
                  <div className="bg-[#EDF3EC] text-[#367653] px-3 py-1.5 rounded border border-[#367653]/20 font-mono text-[10px]">
                    AI-assisted draft review
                  </div>
                  <div className="bg-[#EDF3EC] text-[#367653] px-3 py-1.5 rounded border border-[#367653]/20 font-mono text-[10px]">
                    Remove personal details first
                  </div>
                  <div className="bg-[#EDF3EC] text-[#367653] px-3 py-1.5 rounded border border-[#367653]/20 font-mono text-[10px]">
                    Not legal advice
                  </div>
                </div>

              </div>
            </footer>

        </motion.div>
      </AnimatePresence>

    </div>
  );
}
