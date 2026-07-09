export interface BlueprintSection {
  id: string;
  title: string;
  subtitle?: string;
  content: string;
}

export const blueprintSections: BlueprintSection[] = [
  {
    id: "overview",
    title: "Project Overview & Positioning",
    content: `### Business Context
**Product/Service**: Inhouse — The AI Review Layer for High-Stakes HR Documentation
**Value Proposition**: Protect mid-market HR teams from multi-million dollar litigation by acting as a specialized "spell check" for legal landmines in HR memos, termination letters, and investigation reports before final signoff.

### Core Problem & Catalyst
Mid-market HR teams produce dozens of high-stakes documents per quarter without legal review. Employment attorneys charge $300 to $500 per hour for checks. Memos ship with a manager's best judgment and a standard grammar scan. Missing a policy reference, using language that implies bias, or skipping a required disclosure turns a routine termination into a wrongful dismissal claim months later.

### Target Audience & Persona
1. **HR Generalists & Managers** in mid-market organizations (50–500 employees).
2. **HR Teams of One** in fast-growing startups/SMBs.
3. **Compliance-focused HR Consultants** managing multiple client portfolios.

### Key Performance Indicators (KPIs) to Test
- Click-through rate (CTR) on primary CTA "Scan Your First Draft Free"
- Conversion rate of draft upload to registration
- Interaction rate with the live Compliance Scan Simulator`
  },
  {
    id: "section-1",
    title: "1. Above the Fold (Hero Section)",
    content: `### Wireframe Layout
- **Structure**: Modern split-pane layout (60/40) on desktop, single column on mobile.
- **Left Column**: High-impact brand header, primary headline, subheadline, social proof trust badge, and primary action buttons.
- **Right Column**: Interactive "Compliance Scan Simulator" showing an editable HR memo with real-time risk scores and rewrite suggestions.

### Copy Assets
- **Primary Headline**: "Spell check for legal landmines in your HR memos."
- **Subheadline**: "Before you sign off on terminations, PIPs, or workplace investigations, Inhouse instantly scans your drafts for language bias, compliance gaps, and retaliatory risk."
- **Primary CTA Button**: "Scan Your First Draft Free"
- **Secondary CTA Button**: "Watch Live Demo"
- **Social Proof Badge**: "Trusted by 1,200+ HR Specialists & Compliance Officers"
- **Trust Icon**: Shield icon with "Zero Wrongful Termination Claims Filed after Inhouse Review"`
  },
  {
    id: "section-2",
    title: "2. Trust Indicators Strip",
    content: `### Wireframe Layout
- **Structure**: A sleek, full-width high-contrast strip below the fold.
- **Content**: Horizontal rolling logos of mid-market industry types paired with powerful stat callouts.

### Copy Assets
- **Logo Types to Feature**: Healthcare & Lifesciences, Logistics & Supply Chain, Tech & FinTech, Retail Group, Legal Services Partners.
- **Featured Stat 1**: "0" — Wrongful termination claims filed on Inhouse-vetted memos.
- **Featured Stat 2**: "45+" — Jurisdictions supported with federal & state employment law standards.
- **Featured Stat 3**: "85%" — Reduction in draft review time compared to manual attorney checks.
- **Testimonial Snippet**: *"We saved over $12,000 in employment attorney review fees in our first quarter alone."* — HR Director, Logistics Group.`
  },
  {
    id: "section-3",
    title: "3. Problem/Pain Section",
    content: `### Wireframe Layout
- **Structure**: Split layout. Left shows a visual timeline comparing a simple HR error to an expensive legal case. Right shows an interactive accordion of the 3 major pain points.

### Copy Assets
- **Section Headline**: "One unvetted word. $50,000 in litigation."
- **Supporting Paragraph**: "Grammarly flags typos. Word flags style. None of them flag California Labor Code violations. Here is what's slipping through your current workflow:"
- **Pain Point 1**: **Lack of investigation-specific QA tools**
  - *Description*: HR teams rely on generic text editors that don't know the difference between neutral investigation notes and biased language that suggests pre-determination.
- **Pain Point 2**: **High-stakes documents written in haste**
  - *Description*: In fast-moving organizations, managers draft termination letters or PIPs with their 'best judgment,' leaving behind phrases carrying retaliatory intent.
- **Pain Point 3**: **The $400/hr attorney bottleneck**
  - *Description*: Waiting days for an employment lawyer to review a routine memo stalls operations, while skipping the review invites wrongful dismissal claims.`
  },
  {
    id: "section-4",
    title: "4. Solution Overview",
    content: `### Wireframe Layout
- **Structure**: A premium "Bento Box" visual grid showing the core product layer, paired with clean technical graphics and a high-fidelity dashboard preview.

### Copy Assets
- **Section Headline**: "The review layer between draft and final signoff."
- **Value Proposition**: "Inhouse sits perfectly in your workflow. It acts as an automated compliance specialist that reviews employee relations documents against dynamic, jurisdiction-specific employment standards."
- **Key Benefits**:
  - **Audit-Ready Neutrality**: Converts emotional and subjective manager notes into legally defensible objective observations.
  - **Dynamic Compliance Checks**: Automatically adapts validation standards based on local rules (e.g., California's strict final pay rules or New York's disclosure forms).
  - **Retaliation & Bias Shields**: Scans historical timelines (like a recent leave request) and flags performance write-ups that might look like retaliation.`
  },
  {
    id: "section-5",
    title: "5. How It Works (Process Section)",
    content: `### Wireframe Layout
- **Structure**: Horizontal sequence of 3 connecting visual cards with clear numbered badges (01, 02, 03) and custom hover animation loops.

### Copy Assets
- **Section Headline**: "From draft to defensible in three steps"
- **Step 1**: **Paste or Upload your Draft**
  - *Description*: Drop in a termination letter, investigation notes, or a performance improvement plan (PIP) via text or document upload.
- **Step 2**: **Analyze Compliance Flags**
  - *Description*: Inhouse runs your text through our updated compliance library, highlighting risk areas in red (Critical) and yellow (Advisory) in under 5 seconds.
- **Step 3**: **Apply Guided Rewrites**
  - *Description*: Click on any compliance flag to review the legal citation and instantly swap risky text for bulletproof, attorney-formulated alternatives.`
  },
  {
    id: "section-6",
    title: "6. Features & Benefits Section",
    content: `### Wireframe Layout
- **Structure**: A beautiful 3x2 grid of modern feature cards with minimal icons, micro-interactions, and focused benefit copy.

### Copy Assets
- **Feature 1**: **Jurisdiction-Specific Analysis**
  - *Benefit*: Never miss a state-specific disclosure. Auto-detects local requirements for final paychecks, COBRA notifications, and severance release rules.
- **Feature 2**: **Retaliation Risk Detection**
  - *Benefit*: Protect your timeline. Flags when write-ups or actions occur close to protected activities (e.g., returning from FMLA or lodging a harassment complaint).
- **Feature 3**: **Objective Metric Scrubber**
  - *Benefit*: Erase subjective bias. Converts vague feedback like *"has an attitude problem"* into specific, documentable, and legally defensible metrics.
- **Feature 4**: **Curated Compliance Library**
  - *Benefit*: Professional templates at your fingertips. Access dozens of legally vetted structures for PIPs, investigation summaries, and separation agreements.
- **Feature 5**: **Seamless HRIS Integrations**
  - *Benefit*: Plugs into your existing suite. Pull timelines and employee profiles automatically from BambooHR, Workday, and ADP to map timelines.
- **Feature 6**: **Tamper-Proof Audit Trails**
  - *Benefit*: Proof of compliance. Generates an encrypted compliance report detailing the corrections made, proving your team took every safety precaution.`
  },
  {
    id: "section-7",
    title: "7. Social Proof Section",
    content: `### Wireframe Layout
- **Structure**: Modern masonry grid of high-profile, verifiable HR testimonials paired with credibility metrics.

### Copy Assets
- **Section Headline**: "Defensible documentation starts here."
- **Testimonial 1**:
  - *Quote*: "Before Inhouse, we were constantly holding our breath whenever we issued a termination. Now, our managers clear every letter through the system first. It caught three catastrophic California final pay issues in our first month."
  - *Author*: **Sarah Jenkins**, VP of Human Resources
  - *Company*: Apex Healthcare Group (350 employees)
- **Testimonial 2**:
  - *Quote*: "As an HR team of one, I don't have the luxury of calling our external counsel for every PIP. Inhouse gives me instant, attorney-grade peace of mind. It's like having an employment lawyer sitting next to me."
  - *Author*: **Michael Sterling**, Head of People
  - *Company*: Cloudscale Systems (85 employees)
- **Case Study Highlight**: *"Reduced average separation turnaround from 5 days to 10 minutes while eliminating draft feedback disputes by 100%."*`
  },
  {
    id: "section-8",
    title: "8. Pricing Section",
    content: `### Wireframe Layout
- **Structure**: A multi-column pricing card structure featuring Monthly/Annual toggles, clear feature lists, and an interactive "ROI Calculator" to demonstrate immediate savings.

### Copy Assets
- **Section Headline**: "Fraction of the cost of one legal hour."
- **Pricing Tiers**:
  - **Starter**: $49/mo (Billed annually)
    - *Best for*: HR Teams of One & Startups (up to 3 users)
    - *Includes*: Standard compliance checks, 5 scans/month, jurisdiction mapping for 2 states.
  - **Professional (Most Popular)**: $149/mo (Billed annually)
    - *Best for*: Mid-market HR teams (up to 10 users)
    - *Includes*: Unlimited compliance scans, all 50 states, Retaliation Risk Timeline, HRIS integration.
  - **Enterprise**: Custom Pricing (Billed annually)
    - *Best for*: Large teams with strict audit needs
    - *Includes*: Custom detection rules, single sign-on (SSO), dedicated account lawyer, unlimited users.
- **ROI Calculator Logic**:
  - *Input*: "Number of memos checked per quarter" & "Hourly Attorney Fee"
  - *Output*: Total dollars saved, Hours of attorney bottlenecks bypassed.`
  },
  {
    id: "section-9",
    title: "9. FAQ Section",
    content: `### Wireframe Layout
- **Structure**: Expandable multi-column accordion. Focused on security, legality, and accuracy objections.

### Copy Assets
- **FAQ 1**: **Is my sensitive employee data safe with Inhouse?**
  - *Answer*: Yes, absolutely. Inhouse is SOC2 Type II certified. We auto-redact personally identifiable information (PII) before scanning, and your data is never used to train public language models.
- **FAQ 2**: **Does Inhouse replace our employment attorneys?**
  - *Answer*: No. Inhouse is the quality assurance layer that catches common, expensive administrative mistakes *before* you need external counsel, keeping legal bills focused on actual strategic litigation.
- **FAQ 3**: **How often are state and federal laws updated in the system?**
  - *Answer*: Our database is monitored and updated in real-time by a dedicated team of employment attorneys. Any shifts in state labor codes or federal guidelines are integrated instantly.
- **FAQ 4**: **Can we customize compliance rules for our company handbook?**
  - *Answer*: Yes. On Professional and Enterprise plans, you can upload your internal company policies to cross-reference company-specific benefits, PTO plans, and progressive discipline steps.`
  },
  {
    id: "section-10",
    title: "10. Final CTA & Footer",
    content: `### Wireframe Layout
- **Structure**: A large, centered, dark visual container with abstract background glows, clear risk-reversal subtext, and a high-contrast primary CTA.

### Copy Assets
- **CTA Headline**: "Protect your company before the memo leaves the room."
- **CTA Subheadline**: "Get started today. Scan your first draft in 60 seconds with our 14-day fully featured compliance trial."
- **Primary CTA Button**: "Start Free Compliance Trial"
- **Risk Reversal Badge**: "No credit card required • Instant access"
- **Footer Content**:
  - **Company Info**: "Inhouse Technologies, Inc. © 2026. All rights reserved."
  - **Legal Links**: Privacy Policy, Terms of Service, Legal Disclaimer (Not legal advice).
  - **Compliance Badge**: "SOC2 Type II Certified • GDPR Compliant • HIPAA Compliant"`
}
];

export interface DemoMemoScenario {
  id: string;
  name: string;
  category: string;
  originalText: string;
  resolvedText: string;
  riskScore: number;
  criticalCount: number;
  advisoryCount: number;
  findings: DemoFinding[];
}

export interface DemoFinding {
  id: string;
  title: string;
  severity: "critical" | "advisory";
  originalPhrase: string;
  replacementPhrase: string;
  legalContext: string;
  actionText: string;
}

export const demoScenarios: DemoMemoScenario[] = [
  {
    id: "termination",
    name: "Termination Letter (Sales Rep)",
    category: "Termination Letters",
    riskScore: 84,
    criticalCount: 2,
    advisoryCount: 1,
    originalText: "Dear John,\n\nThis letter is to inform you that we are letting you go from your role as Account Executive, effective immediately. We decided to terminate you because of your poor attitude and lack of motivation, which has caused problems in the sales department recently.\n\nAlso, as you know, you filed a HR complaint against your supervisor last week. We want to be clear that this termination is strictly about your poor performance, and is not related to that complaint.\n\nRegarding your final paycheck, we will mail it to your home address on the next standard pay cycle in two weeks. Please return all company property by tomorrow.",
    resolvedText: "Dear John,\n\nThis letter serves as formal notification that your employment as Account Executive is terminated, effective June 24, 2026.\n\nThis separation is based on a documented failure to meet the standard sales quota of $15,000 per month for three consecutive quarters, as outlined in your Performance Improvement Plan dated March 15, 2026.\n\nYour final paycheck, including all accrued but unused paid time off (PTO) totaling 42 hours, is enclosed with this letter, in accordance with state final pay regulations. Please review the attached document outlining the return of company-issued equipment.",
    findings: [
      {
        id: "term-1",
        title: "Subjective & Biased Language",
        severity: "critical",
        originalPhrase: "because of your poor attitude and lack of motivation, which has caused problems in the sales department recently",
        replacementPhrase: "based on a documented failure to meet the standard sales quota of $15,000 per month for three consecutive quarters, as outlined in your Performance Improvement Plan dated March 15, 2026",
        legalContext: "Subjective reasons like 'poor attitude' are difficult to defend and are frequently used in court to show bias. Use specific, documented performance metrics and objective milestones instead.",
        actionText: "Swap subjective feedback with documented metrics"
      },
      {
        id: "term-2",
        title: "High Retaliation Risk",
        severity: "critical",
        originalPhrase: "Also, as you know, you filed a HR complaint against your supervisor last week. We want to be clear that this termination is strictly about your poor performance, and is not related to that complaint.",
        replacementPhrase: "",
        legalContext: "Explicitly mentioning a recent protected HR complaint in a termination letter creates a severe, immediate presumption of retaliation. Never include self-defensive explanations of recent complaints.",
        actionText: "Remove retaliation mention entirely"
      },
      {
        id: "term-3",
        title: "Final Paycheck Timing Violation",
        severity: "advisory",
        originalPhrase: "we will mail it to your home address on the next standard pay cycle in two weeks",
        replacementPhrase: "including all accrued but unused paid time off (PTO) totaling 42 hours, is enclosed with this letter, in accordance with state final pay regulations",
        legalContext: "Many states (such as CA, CO, MA) require immediate payment of all earned wages upon termination. Delaying payment until the next regular pay cycle creates direct wage-theft liability.",
        actionText: "Issue final pay immediately with accrued PTO disclosure"
      }
    ]
  },
  {
    id: "pip",
    name: "Performance Improvement Plan (PIP)",
    category: "Performance Reviews",
    riskScore: 58,
    criticalCount: 1,
    advisoryCount: 2,
    originalText: "MEMORANDUM\n\nTO: Robert Smith, Customer Support Specialist\nFROM: Clara Vance, Support Lead\nDATE: June 24, 2026\n\nThis Performance Improvement Plan is designed to address issues in your work. Over the last month, we noticed you have been taking too much sick leave, which has forced other agents to take on extra chat queues. We need you to show up and be a team player.\n\nTo pass this PIP, you must significantly improve your customer satisfaction scores and handle a reasonable volume of chats. We expect a complete turnaround by next month, or we will have to terminate your employment.",
    resolvedText: "MEMORANDUM\n\nTO: Robert Smith, Customer Support Specialist\nFROM: Clara Vance, Support Lead\nDATE: June 24, 2026\n\nThis Performance Improvement Plan outlines the performance standards required in your role as Customer Support Specialist.\n\nPerformance Standard: Maintain a weekly customer satisfaction (CSAT) rating of 92% or higher (current average: 81%), and maintain an average resolution rate of 12 chats per hour (current average: 8.5 chats per hour). These metrics will be reviewed weekly over the next 30 days.\n\nFailure to meet and maintain these objective standards by July 24, 2026, will result in further disciplinary action, up to and including termination of employment.",
    findings: [
      {
        id: "pip-1",
        title: "FMLA/Leave Retaliation Risk",
        severity: "critical",
        originalPhrase: "Over the last month, we noticed you have been taking too much sick leave, which has forced other agents to take on extra chat queues.",
        replacementPhrase: "",
        legalContext: "Disciplining an employee or basing a PIP on legally protected sick leave or FMLA usage is a direct violation of federal law and grounds for an interference/retaliation lawsuit.",
        actionText: "Remove all references to protected medical leave"
      },
      {
        id: "pip-2",
        title: "Vague Performance Standards",
        severity: "advisory",
        originalPhrase: "significantly improve your customer satisfaction scores and handle a reasonable volume of chats",
        replacementPhrase: "Maintain a weekly customer satisfaction (CSAT) rating of 92% or higher (current average: 81%), and maintain an average resolution rate of 12 chats per hour (current average: 8.5 chats per hour).",
        legalContext: "Vague terms like 'significantly improve' or 'reasonable volume' lack objective meaning. To be legally defensible, PIP goals must be highly specific, measurable, achievable, relevant, and time-bound (SMART).",
        actionText: "Apply objective, measurable metrics"
      },
      {
        id: "pip-3",
        title: "Hostile & Subjective Tone",
        severity: "advisory",
        originalPhrase: "We need you to show up and be a team player. We expect a complete turnaround by next month, or we will have to terminate your employment.",
        replacementPhrase: "These metrics will be reviewed weekly over the next 30 days. Failure to meet and maintain these objective standards by July 24, 2026, will result in further disciplinary action, up to and including termination of employment.",
        legalContext: "Passive-aggressive phrases ('be a team player') imply personal conflict rather than performance management, weakening the documentation's validity. Use neutral, professional, and clear progressive warnings.",
        actionText: "Format warning with neutral, progressive discipline language"
      }
    ]
  },
  {
    id: "investigation",
    name: "Workplace Investigation Summary",
    category: "Investigation Reports",
    riskScore: 71,
    criticalCount: 1,
    advisoryCount: 2,
    originalText: "INVESTIGATION REPORT SUMMARY\n\nOn May 12, 2026, an employee reported an alleged incident of verbal harassment. \n\nWe interviewed both parties involved. The accused supervisor seemed highly trustworthy and denied making the statement. Conversely, the complainant appeared overly dramatic and emotional during our meeting, likely exaggerating the situation to cover up their own performance issues. \n\nTherefore, we have concluded that no harassment occurred and the case is officially closed. No further notification will be sent to the complainant to avoid causing more drama.",
    resolvedText: "INVESTIGATION REPORT SUMMARY\n\nOn May 12, 2026, a formal complaint regarding verbal harassment was received and investigated in accordance with Company Policy Section 4.2.\n\nInvestigative Findings:\nInterviews were conducted with both the complainant and the respondent supervisor. The respondent supervisor denied making the alleged statement. The complainant provided a timeline of the event but was unable to identify third-party witnesses. Our investigation could not independently corroborate the allegations.\n\nConclusion:\nBased on a thorough review of the testimonies and available correspondence, the allegations are unsubstantiated. Both parties have been formally notified of the closure of this investigation, and standard anti-retaliation guidelines have been reviewed with both individuals.",
    findings: [
      {
        id: "inv-1",
        title: "Credibility Bias & Subjective Opinions",
        severity: "critical",
        originalPhrase: "The accused supervisor seemed highly trustworthy and denied making the statement. Conversely, the complainant appeared overly dramatic and emotional during our meeting, likely exaggerating the situation to cover up their own performance issues.",
        replacementPhrase: "Interviews were conducted with both the complainant and the respondent supervisor. The respondent supervisor denied making the alleged statement. The complainant provided a timeline of the event but was unable to identify third-party witnesses. Our investigation could not independently corroborate the allegations.",
        legalContext: "Relying on subjective impressions ('overly dramatic', 'trustworthy') instead of factual evidence creates a severe perception of investigator bias and pre-determination, destroying the defensibility of the report.",
        actionText: "Convert subjective credibility notes to factual summaries"
      },
      {
        id: "inv-2",
        title: "Missing Closure Notification",
        severity: "advisory",
        originalPhrase: "No further notification will be sent to the complainant to avoid causing more drama.",
        replacementPhrase: "Both parties have been formally notified of the closure of this investigation",
        legalContext: "Failing to formally notify both the complainant and respondent of the investigation's closure violates typical workplace policy guidelines and standard duty of care, raising liability if retaliation occurs.",
        actionText: "Draft formal closure notification checklist"
      },
      {
        id: "inv-3",
        title: "Failure to Issue Anti-Retaliation Warnings",
        severity: "advisory",
        originalPhrase: "and the case is officially closed.",
        replacementPhrase: "and standard anti-retaliation guidelines have been reviewed with both individuals.",
        legalContext: "To prevent subsequent retaliation claims (which often succeed even when the underlying harassment claim fails), investigators must issue, document, and review explicit anti-retaliation policies with all participants.",
        actionText: "Incorporate mandatory anti-retaliation warnings"
      }
    ]
  }
];

export const faqs = [
  {
    question: "Is our company and employee data safe with Inhouse?",
    answer: "Yes, data privacy and security are our highest priorities. Inhouse is SOC2 Type II certified. We run all scans on enterprise-grade, encrypted environments and automatically scrub personally identifiable information (PII) before analysis. Your proprietary HR data is never used to train public language models."
  },
  {
    question: "How does Inhouse know local and state employment laws?",
    answer: "Our system is updated weekly by a team of dedicated employment attorneys who monitor changes in state labor codes, FMLA rulings, EEOC guidelines, and local ordinances. This legal library is fed directly into our compliance checker to map your specific HR drafts."
  },
  {
    question: "Does Inhouse replace our internal or external legal counsel?",
    answer: "No. Inhouse is designed as a quality assurance and speed layer. It handles the bulk of routine draft checks—catching common, high-risk administrative slip-ups, FMLA retaliatory phrases, and vague goals. By resolving these in seconds, you only send truly unique, complex legal files to your attorneys, cutting your billable hours by up to 80%."
  },
  {
    question: "Can we customize compliance rules for our company handbook?",
    answer: "Absolutely! On our Professional and Enterprise plans, you can integrate your employee handbook and state-specific policies. The system will then cross-check discipline procedures, vacation policy references, and sick leave guidelines to ensure absolute compliance with your internal rules."
  },
  {
    question: "What types of documents can Inhouse scan?",
    answer: "Inhouse is optimized for high-stakes HR communication, including: Performance Improvement Plans (PIPs), Termination/Separation Letters, Workplace Investigation Summaries, Interview Notes, Severance Release Offers, and Progressive Discipline Warnings."
  }
];

export const testimonials = [
  {
    quote: "Before Inhouse, we was constantly holding our breath whenever we issued a termination. Now, our managers clear every letter through the system first. It caught three catastrophic California final pay issues in our first month.",
    author: "Sarah Jenkins",
    role: "VP of Human Resources",
    company: "Apex Healthcare Group (350 employees)",
    avatarColor: "bg-emerald-600"
  },
  {
    quote: "As an HR team of one, I don't have the luxury of calling our external counsel for every PIP. Inhouse gives me instant, attorney-grade peace of mind. It's like having an employment lawyer sitting next to me.",
    author: "Michael Sterling",
    role: "Head of People",
    company: "Cloudscale Systems (85 employees)",
    avatarColor: "bg-indigo-600"
  },
  {
    quote: "Our legal spend was getting out of hand with custom-reviewing simple warning letters. Inhouse reduced that friction entirely. Our turnaround time dropped from 5 days to 10 minutes.",
    author: "Evelyn Carter",
    role: "Director of Employee Relations",
    company: "Vanguard Logistics (540 employees)",
    avatarColor: "bg-slate-700"
  }
];

export const features = [
  {
    title: "Jurisdiction-Specific Analysis",
    description: "Never miss a state-specific disclosure. Auto-detects local guidelines for final paychecks, COBRA notifications, and severance release rules across all 50 states.",
    badge: "50-State Rules"
  },
  {
    title: "Retaliation Risk Detection",
    description: "Protect your timeline. Flags when performance write-ups or termination actions occur close to protected activities, like returning from leave or lodging an HR report.",
    badge: "Timeline Guard"
  },
  {
    title: "Objective Metric Scrubber",
    description: "Erase subjective bias. Effortlessly converts vague feedback like 'bad attitude' or 'uncooperative' into specific, documentable, and legally defensible metrics.",
    badge: "Tone Neutrality"
  },
  {
    title: "Vetted Templates",
    description: "Access dozens of premium, attorney-approved structures for PIPs, investigation summaries, separation agreements, and verbal or written warnings.",
    badge: "Legal Library"
  },
  {
    title: "Seamless HRIS Timelines",
    description: "Plugs directly into BambooHR, Workday, and ADP to pull employment timelines automatically, cross-referencing past leave dates with active performance drafts.",
    badge: "Integrations"
  },
  {
    title: "Tamper-Proof Audit Trails",
    description: "Proof of compliance. Generates an encrypted compliance report detailing every flag addressed and corrected, proving your team took every precaution.",
    badge: "Litigation Shield"
  }
];
