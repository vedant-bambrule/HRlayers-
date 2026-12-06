export interface DemoFinding {
  id: string;
  title: string;
  severity: "critical" | "advisory";
  originalPhrase: string;
  replacementPhrase: string;
  legalContext: string;
  actionText: string;
}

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
    question: "What does the scanner do?",
    answer: "It sends pasted text to a configured AI provider and returns possible language risks with suggested rewrites. Results can be incomplete or incorrect and should be reviewed by a qualified person."
  },
  {
    question: "Is this legal advice?",
    answer: "No. HRlayers is an AI-assisted writing review tool, not a law firm or legal service. It does not determine whether a document complies with law. Consult qualified employment counsel for decisions."
  },
  {
    question: "What happens to the text I submit?",
    answer: "Submitted text is sent to the AI provider configured by the operator for analysis. Do not submit employee personal data or confidential information unless your organization has approved that use and the provider configuration."
  },
  {
    question: "Which documents can I scan?",
    answer: "The current scanner accepts pasted text. It is intended for drafts such as termination letters, performance plans, and investigation summaries."
  },
  {
    question: "How many free scans are available?",
    answer: "Visitors can try up to three scans per IP address. Creating an account provides three additional free scans. Starter includes five scans per billing cycle; Professional includes unlimited scans."
  }
];

export const features = [
  { title: "Review sensitive language", description: "Surface phrases that may deserve a closer look in an HR draft.", badge: "AI suggestions" },
  { title: "Compare rewrite ideas", description: "Review a possible alternative alongside the phrase that was flagged.", badge: "Human review" },
  { title: "Try before creating an account", description: "Run up to three sample scans per IP address without signing up.", badge: "3 sample scans" },
  { title: "Keep your existing workflow", description: "Paste text into the scanner; no HRIS integration is required.", badge: "Paste text" },
  { title: "Choose a plan when ready", description: "Starter and Professional subscriptions are handled through PayPal.", badge: "PayPal checkout" },
  { title: "Use it as a first pass", description: "AI output can be wrong. A qualified person remains responsible for review.", badge: "Not legal advice" }
];
