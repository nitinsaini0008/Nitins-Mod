/* Tech With Nitin — portal data. Static, feed-ready: refresh by replacing items
   (latest first per section). UPDATED label shown in the UI. */

export type SectionKey = 'scam' | 'govtjobs' | 'internships' | 'privatejobs' | 'forms' | 'courses' | 'scholarships' | 'tools';

export interface PItem {
  id: string;
  s: SectionKey;
  title: string;
  url: string; // official destination
  date?: string; // ISO
  source?: string;
  severity?: 'Low' | 'Medium' | 'High' | 'Critical';
  tag?: string; // scam type or field
  tip?: string;
  city?: string;
  state?: string;
  elig?: string;
  vac?: string;
  last?: string;
  pos?: string;
  desc?: string;
  stipend?: string;
  dur?: string;
  mode?: string; // Remote/On-site
  field?: string; // course field
  summary?: string;
  kind2?: string;
  kind?: 'Latest Forms' | 'Admit Cards' | 'Results';
  board?: string;
  provider?: string;
  level?: string;
  cert?: string;
  paid?: boolean;
  step?: number; // roadmap order within field
  amount?: string;
  internal?: string; // internal route instead of external url
}

export const UPDATED = '29 Dec 2026';

export const SECTIONS: { key: SectionKey; label: string; sub: string }[] = [
  { key: 'scam', label: 'Scam Shield', sub: 'Daily fraud alerts' },
  { key: 'govtjobs', label: 'Government Jobs', sub: 'Sarkari naukri updates' },
  { key: 'internships', label: 'Internships', sub: 'Govt + private openings' },
  { key: 'privatejobs', label: 'Private Jobs', sub: 'Tech & corporate roles' },
  { key: 'forms', label: 'Govt Forms & Exam Alerts', sub: 'Forms, admit cards, results' },
  { key: 'courses', label: 'Free Courses', sub: 'Learn with roadmaps' },
  { key: 'scholarships', label: 'Scholarships', sub: 'Apply before deadlines' },
  { key: 'tools', label: 'Cyber Tools & Free Resources', sub: 'By Nitin + handpicked' },
];

export const JOB_FIELDS = ['Engineering', 'IT', 'Banking', 'Railway', 'SSC', 'UPSC', 'Police', 'Teaching', 'Defence', 'Medical'];

export const ITEMS: PItem[] = [
  // ── 1 Scam Shield (latest first) ─────────────────────────────
  { id: 'sc1', s: 'scam', title: '“Digital Arrest” video-call scams target senior citizens nationwide', date: '2026-12-28', source: 'PIB Fact Check / CERT-In', severity: 'Critical', tag: 'Digital Arrest',
    summary: 'Fraudsters posing as police/CBI/ED officials hold victims on video calls wearing fake uniforms, claim a case exists in their name, and demand money “to clear the case”. Law enforcement never arrests anyone over a video call or asks for money.',
    tip: 'No government agency demands money over video calls. Hang up, verify independently, and report at cybercrime.gov.in or call 1930.', url: 'https://www.cybercrime.gov.in' },
  { id: 'sc2', s: 'scam', title: 'Fake KYC update SMS links harvest banking credentials', date: '2026-12-27', source: 'RBI Advisory', severity: 'High', tag: 'Phishing / KYC',
    summary: 'SMS and WhatsApp messages claiming “your bank KYC has expired” lead to lookalike bank pages that steal net-banking logins and OTPs. Banks never ask for OTP, PIN, or full card details via links.',
    tip: 'Update KYC only through your branch or the official bank app — never through links received in SMS or WhatsApp.', url: 'https://www.rbi.org.in' },
  { id: 'sc3', s: 'scam', title: 'WhatsApp “job offer” scams ask for registration fees', date: '2026-12-26', source: 'Cybercrime.gov.in Advisory', severity: 'High', tag: 'Job Fraud',
    summary: 'Messages promising easy part-time jobs (like liking videos or hotel reviews) first pay small returns, then demand ₹5,000–₹50,000 “registration” or “task” deposits and vanish. Legitimate employers never charge money to give you work.',
    tip: 'Any job asking for a deposit is a scam. Verify the company website independently and never pay to get paid.', url: 'https://www.cybercrime.gov.in' },
  { id: 'sc4', s: 'scam', title: 'Fake investment groups running “stock tips” app fraud', date: '2026-12-24', source: 'SEBI / CERT-In', severity: 'Critical', tag: 'Investment Fraud',
    summary: 'Telegram/WhatsApp groups with fake celebrity endorsements push unregistered trading apps. Victims see fake profits on screen but cannot withdraw; losses in 2026 have crossed thousands of crores nationwide.',
    tip: 'Trade only on SEBI-registered brokers (check sebi.gov.in). “Guaranteed returns” are always fake.', url: 'https://investor.sebi.gov.in' },
  { id: 'sc5', s: 'scam', title: 'Parcel-with-drugs courier calls: fake police verification extortion', date: '2026-12-22', source: 'PIB Fact Check', severity: 'High', tag: 'Courier Scam',
    summary: 'Callers claiming to be from FedEx/customs say a parcel in your name held drugs, then “transfer” the call to fake police who demand online payment for “verification” to avoid arrest. This entire flow is scripted fraud.',
    tip: 'Customs and police never resolve cases by phone payments. Disconnect and report on 1930.', url: 'https://www.cybercrime.gov.in' },
  { id: 'sc6', s: 'scam', title: 'Malicious APK files disguised as festive loan apps', date: '2026-12-20', source: 'CERT-In', severity: 'High', tag: 'Malicious Apps',
    summary: 'Fake instant-loan apps outside official app stores read SMS, contacts, and gallery once installed, then harass contacts and extort victims. Many demand access to phone functions far beyond a loan app’s need.',
    tip: 'Install loan apps only from official stores and check the developer name; deny contacts/SMS permissions.', url: 'https://www.cert-in.org.in' },
  { id: 'sc7', s: 'scam', title: 'UPI “collect request” scam wipes bank balance in seconds', date: '2026-12-18', source: 'NCRP / Cybercrime.gov.in', severity: 'Medium', tag: 'UPI Fraud',
    summary: 'Scammers send UPI collect requests that look like “receive money” screens. Approving them actually SENDS money. Screenshots of fake refunds are used to confuse victims onOLUS.', tip: 'You never need to enter a UPI PIN to RECEIVE money. If a screen asks for PIN to receive, it is a scam.', url: 'https://www.cybercrime.gov.in' },

  // ── 2 Government Jobs (latest first) ─────────────────────────
  { id: 'gj1', s: 'govtjobs', title: 'SSC Combined Graduate Level (CGL) 2027', date: '2026-12-27', tag: 'SSC', pos: 'Group B & C Posts', city: 'Multiple', state: 'All India', elig: 'Any Bachelor’s degree', vac: 'See official notice', last: '2027-01-25', source: 'ssc.gov.in',
    desc: 'Flagship recruitment for Group B and C posts across ministries including Auditor, Sub-Inspector, and Assistant Section Officer. Four-tier selection with Tier-1 computer test.', url: 'https://ssc.gov.in' },
  { id: 'gj2', s: 'govtjobs', title: 'UPSC Civil Services Examination 2027', date: '2026-12-26', tag: 'UPSC', pos: 'IAS / IPS / IFS', city: 'Multiple', state: 'All India', elig: 'Any Bachelor’s degree', vac: 'Approx. 1,000 (see notice)', last: '2027-02-10', source: 'upsc.gov.in',
    desc: 'Prelims in May, Mains from September. Age 21–32 with category relaxations. Apply only on the official UPSC portal.', url: 'https://upsc.gov.in' },
  { id: 'gj3', s: 'govtjobs', title: 'IBPS PO / Management Trainee XVI', date: '2026-12-24', tag: 'Banking', pos: 'Probationary Officer', city: 'Multiple', state: 'All India', elig: 'Any Bachelor’s degree, 60% preferred', vac: 'See official notice', last: '2027-01-20', source: 'ibps.in',
    desc: 'Recruitment for PO posts in 11 public sector banks. Prelims, mains, and interview; bond terms vary by bank.', url: 'https://www.ibps.in' },
  { id: 'gj4', s: 'govtjobs', title: 'RRB NTPC Graduate Level 2026-27', date: '2026-12-23', tag: 'Railway', pos: 'Station Master, Goods Guard, Clerk', city: 'Multiple', state: 'All India', elig: 'Any Bachelor’s degree', vac: 'See official notice', last: '2027-01-28', source: 'indianrailways.gov.in',
    desc: 'Non-technical popular categories recruitment across railway zones. CBT-1, CBT-2, typing/skill test, document verification.', url: 'https://indianrailways.gov.in' },
  { id: 'gj5', s: 'govtjobs', title: 'UP Police Sub-Inspector Direct Recruitment', date: '2026-12-22', tag: 'Police', pos: 'Sub-Inspector', city: 'Lucknow', state: 'Uttar Pradesh', elig: 'Any Bachelor’s degree, physical standards apply', vac: 'See official notice', last: '2027-01-30', source: 'uppbpb.gov.in',
    desc: 'Written exam, PET/PST, and medical. UP residents get reservation benefits as per state rules.', url: 'https://uppbpb.gov.in' },
  { id: 'gj6', s: 'govtjobs', title: 'KVS Teaching Recruitment 2027', date: '2026-12-20', tag: 'Teaching', pos: 'PGT / TGT / PRT', city: 'Multiple', state: 'All India', elig: 'B.Ed + subject degree (PGT/TGT), D.El.Ed (PRT)', vac: 'See official notice', last: '2027-01-22', source: 'kvs.gov.in',
    desc: 'Kendriya Vidyalaya Sangathan teacher recruitment with CTET requirement for TGT/PRT. All-India posting preferences collected at application.', url: 'https://kvs.gov.in' },
  { id: 'gj7', s: 'govtjobs', title: 'DRDO Scientist ‘B’ Recruitment (RAC)', date: '2026-12-19', tag: 'Engineering', pos: 'Scientist B', city: 'Multiple', state: 'All India', elig: 'B.Tech/B.E in relevant branch, GATE score preferred', vac: 'See official notice', last: '2027-01-18', source: 'rac.gov.in',
    desc: 'Defence Research and Development Organisation entry-level scientist posts in electronics, mechanical, computer science, and aero disciplines.', url: 'https://rac.gov.in' },
  { id: 'gj8', s: 'govtjobs', title: 'NIC Scientist & Programmer Recruitment', date: '2026-12-18', tag: 'IT', pos: 'Scientist-B / Programmer', city: 'New Delhi', state: 'Delhi', elig: 'B.Tech/MCA/M.Sc CS with relevant experience', vac: 'See official notice', last: '2027-01-15', source: 'nic.in',
    desc: 'National Informatics Centre technical recruitment; posting across NIC state centres. CBT + interview selection.', url: 'https://www.nic.in' },
  { id: 'gj9', s: 'govtjobs', title: 'SSC CHSL 10+2 2027', date: '2026-12-16', tag: 'SSC', pos: 'LDC / JSA / DEO', city: 'Multiple', state: 'All India', elig: '10+2 pass', vac: 'See official notice', last: '2027-02-05', source: 'ssc.gov.in',
    desc: 'Combined Higher Secondary Level exam for data entry and lower division clerk posts in central government offices.', url: 'https://ssc.gov.in' },
  { id: 'gj10', s: 'govtjobs', title: 'Indian Army Agniveer Rally 2027 (Zone-wise)', date: '2026-12-15', tag: 'Defence', pos: 'Agniveer General Duty / Technical', city: 'Multiple', state: 'All India', elig: '10th/12th as per entry, physical standards apply', vac: 'See official notice', last: '2027-01-12', source: 'joinindianarmy.nic.in',
    desc: 'Online CEE followed by physical fitness and medical. Enrolment as Agniveer for four years with 25% retention.', url: 'https://joinindianarmy.nic.in' },
  { id: 'gj11', s: 'govtjobs', title: 'AIIMS Delhi Nursing Officer Recruitment', date: '2026-12-14', tag: 'Medical', pos: 'Nursing Officer', city: 'New Delhi', state: 'Delhi', elig: 'B.Sc Nursing + registration', vac: 'See official notice', last: '2027-01-10', source: 'aiims.edu',
    desc: 'Central government nursing posts through CBT. Pay level 7 with hospital allowances.', url: 'https://www.aiims.edu' },
  { id: 'gj12', s: 'govtjobs', title: 'Bihar State Cooperative Bank Assistant Recruitment', date: '2026-12-12', tag: 'Banking', pos: 'Assistant / Multipurpose', city: 'Patna', state: 'Bihar', elig: 'Any Bachelor’s degree', vac: 'See official notice', last: '2027-01-08', source: 'rbi.org.in',
    desc: 'State cooperative bank recruitment notified with NABARD guidance; local language test applies.', url: 'https://www.rbi.org.in' },

  // ── 3 Internships (latest first) ─────────────────────────────
  { id: 'in1', s: 'internships', title: 'NITI Aayog Research Internship 2027', date: '2026-12-27', tag: 'Policy/Research', city: 'New Delhi', state: 'Delhi', elig: 'UG/PG students, 2nd year onwards', stipend: 'Unpaid (certificate)', dur: '6–8 weeks', mode: 'On-site', source: 'niti.gov.in',
    desc: 'Work with NITI Aayog divisions on live policy research. Completion certificate from the institution.', url: 'https://www.niti.gov.in' },
  { id: 'in2', s: 'internships', title: 'PM Internship Scheme — IT Sector Batch', date: '2026-12-26', tag: 'IT', city: 'Multiple', state: 'All India', elig: 'Age 21–24, not in full-time job/study', stipend: '₹5,000/month + one-time grant', dur: '12 months', mode: 'On-site', source: 'pminternship.mca.gov.in',
    desc: 'Central government scheme placing youth in top 500 companies with real project work and monthly stipend.', url: 'https://pminternship.mca.gov.in' },
  { id: 'in3', s: 'internships', title: 'DRDO Summer Internship (Defence Labs)', date: '2026-12-24', tag: 'Engineering', city: 'Multiple', state: 'All India', elig: 'B.Tech/M.Sc 3rd year+, CGPA 6.5+', stipend: 'Unpaid (lab access + certificate)', dur: '8 weeks', mode: 'On-site', source: 'drdo.gov.in',
    desc: 'Guided project work in defence labs; security clearance and institute recommendation required.', url: 'https://www.drdo.gov.in' },
  { id: 'in4', s: 'internships', title: 'Google Summer of Code (Open Source)', date: '2026-12-22', tag: 'IT', city: 'Remote', state: 'All India', elig: 'Students & beginners in open source, 18+', stipend: 'USD 750–6,600 by project size', dur: '12–22 weeks', mode: 'Remote', source: 'summerofcode.withgoogle.com',
    desc: 'Contribute to open-source organizations under mentors. Strong Git/GitHub skills needed; selection via proposal.', url: 'https://summerofcode.withgoogle.com' },
  { id: 'in5', s: 'internships', title: 'AWS Cloud Support Engineer Internship', date: '2026-12-20', tag: 'Cloud', city: 'Hyderabad', state: 'Telangana', elig: 'B.Tech CS/IT final or pre-final year', stipend: '₹50,000–75,000/month', dur: '12–24 weeks', mode: 'On-site', source: 'amazon.jobs',
    desc: 'Work on real AWS customer escalations; Linux, networking, and scripting fundamentals tested in interviews.', url: 'https://www.amazon.jobs' },
  { id: 'in6', s: 'internships', title: 'CERT-In Cyber Security Internship', date: '2026-12-18', tag: 'Cyber Security', city: 'New Delhi', state: 'Delhi', elig: 'B.Tech/M.Sc CS or cybersecurity, final year', stipend: '₹10,000/month', dur: '3–6 months', mode: 'On-site', source: 'cert-in.org.in',
    desc: 'Exposure to threat monitoring, incident response, and vulnerability analysis with national CERT team.', url: 'https://www.cert-in.org.in' },
  { id: 'in7', s: 'internships', title: 'Cisco Networking Academy Virtual Internship', date: '2026-12-16', tag: 'Networking', city: 'Remote', state: 'All India', elig: 'Any student with CCNA-level coursework', stipend: 'Unpaid (badge + certificate)', dur: '10 weeks', mode: 'Remote', source: 'netacad.com',
    desc: 'Structured virtual internship with labs on routing, switching, and network security fundamentals.', url: 'https://www.netacad.com' },
  { id: 'in8', s: 'internships', title: 'Zoho Full-Stack Developer Internship', date: '2026-12-14', tag: 'IT', city: 'Chennai', state: 'Tamil Nadu', elig: 'Any degree, strong JS/Python basics', stipend: '₹20,000–30,000/month', dur: '6 months', mode: 'On-site', source: 'zoho.com',
    desc: 'Hands-on product development; pre-placement offer possible for top performers.', url: 'https://www.zoho.com/careers' },
  { id: 'in9', s: 'internships', title: 'Ministry of Education Digital Internship', date: '2026-12-12', tag: 'Policy/Research', city: 'New Delhi', state: 'Delhi', elig: 'UG/PG/research students', stipend: '₹10,000/month', dur: '2–3 months', mode: 'Hybrid', source: 'education.gov.in',
    desc: 'Support digital education initiatives, data dashboards, and content review with ministry teams.', url: 'https://www.education.gov.in' },

  // ── 4 Private Jobs (latest first) ────────────────────────────
  { id: 'pj1', s: 'privatejobs', title: 'TCS — System Engineer (NQT 2027)', date: '2026-12-27', tag: 'IT', pos: 'System Engineer', city: 'Multiple', state: 'All India', elig: 'B.E/B.Tech/MCA, 60%+, NQT score', vac: 'See official notice', last: '2027-01-20',
    desc: 'Entry-level engineering roles across digital, infrastructure, and BPS units. NQT-based selection with interview.', url: 'https://www.tcs.com/careers' },
  { id: 'pj2', s: 'privatejobs', title: 'Infosys — Power Programmer / Digital Specialist', date: '2026-12-26', tag: 'IT', pos: 'Power Programmer', city: 'Bengaluru', state: 'Karnataka', elig: 'B.E/B.Tech CS/IT, strong DSA + coding test', vac: 'See official notice', last: '2027-01-18',
    desc: 'Specialist track with higher pay; selection includes advanced coding rounds and hackathon-style evaluation.', url: 'https://www.infosys.com/careers' },
  { id: 'pj3', s: 'privatejobs', title: 'Wipro — Cyber Security Analyst (SOC)', date: '2026-12-24', tag: 'Engineering', pos: 'SOC Analyst L1', city: 'Pune', state: 'Maharashtra', elig: 'B.Tech/BCA/MCA, SIEM basics, shifts flexibility', vac: 'See official notice', last: '2027-01-15',
    desc: '24x7 security operations centre monitoring, incident triage, and escalation handling with training provided.', url: 'https://careers.wipro.com' },
  { id: 'pj4', s: 'privatejobs', title: 'HCLTech — Network Engineer (NOC)', date: '2026-12-22', tag: 'Engineering', pos: 'Network Engineer G1', city: 'Noida', state: 'Uttar Pradesh', elig: 'B.Tech/ECE or CCNA certified', vac: 'See official notice', last: '2027-01-12',
    desc: 'Enterprise network monitoring and configuration on Cisco/Juniper stacks; CCNA/CCNP valued.', url: 'https://www.hcltech.com/careers' },
  { id: 'pj5', s: 'privatejobs', title: 'Deloitte India — Risk Advisory (Cyber)', date: '2026-12-20', tag: 'IT', pos: 'Analyst — Cyber Risk', city: 'Hyderabad', state: 'Telangana', elig: 'B.Tech/M.Sc Cyber, GRC or VAPT exposure', vac: 'See official notice', last: '2027-01-10',
    desc: 'Client-facing governance, risk, and compliance work or technical VAPT assessments depending on team.', url: 'https://www2.deloitte.com/in' },
  { id: 'pj6', s: 'privatejobs', title: 'Zoho — Web Developer (Frontend)', date: '2026-12-18', tag: 'IT', pos: 'Member Technical Staff', city: 'Chennai', state: 'Tamil Nadu', elig: 'Any degree, HTML/CSS/JS portfolio', vac: 'See official notice', last: '2027-01-08',
    desc: 'Build product interfaces used by millions; written test on JS fundamentals plus practical task.', url: 'https://www.zoho.com/careers' },
  { id: 'pj7', s: 'privatejobs', title: 'Amazon — Associate (Operations) Walk-in Batches', date: '2026-12-16', tag: 'Operations', pos: 'Operations Associate', city: 'Multiple', state: 'All India', elig: 'Any graduate, night-shift readiness', vac: 'See official notice', last: '2027-01-06',
    desc: 'Fulfilment centre operations roles with fixed-term and permanent options; internal growth tracks.', url: 'https://www.amazon.jobs' },
  { id: 'pj8', s: 'privatejobs', title: 'Cognizant — GenC 2027 Hiring', date: '2026-12-14', tag: 'IT', pos: 'Programmer Analyst Trainee', city: 'Multiple', state: 'All India', elig: 'B.E/B.Tech/MCA 2027 batch, 60%+', vac: 'See official notice', last: '2027-01-05',
    desc: 'Superset-hosted registration; aptitude + coding interview; training academy posting afterwards.', url: 'https://www.cognizant.com/in/en/careers' },
  { id: 'pj9', s: 'privatejobs', title: 'Tech Mahindra — Junior AI/ML Engineer', date: '2026-12-12', tag: 'Engineering', pos: 'Junior Engineer — AI/ML', city: 'Pune', state: 'Maharashtra', elig: 'B.Tech, Python + ML coursework', vac: 'See official notice', last: '2027-01-04',
    desc: 'Work on enterprise AI deployments; model training and MLOps exposure with mentorship.', url: 'https://careers.techmahindra.com' },

  // ── 5 Govt Forms & Exam Alerts (latest first) ────────────────
  { id: 'f1', s: 'forms', title: 'SSC CGL 2027 Application Form', kind: 'Latest Forms', board: 'SSC', date: '2026-12-27', last: '2027-01-25', desc: 'One-time registration then CGL application; keep photo/signature scan ready.', url: 'https://ssc.gov.in' },
  { id: 'f2', s: 'forms', title: 'UPSC Civil Services Prelims 2027 Form', kind: 'Latest Forms', board: 'UPSC', date: '2026-12-26', last: '2027-02-10', desc: 'Apply online with fee payment; correction window opens after close.', url: 'https://upsc.gov.in' },
  { id: 'f3', s: 'forms', title: 'IBPS Clerk XVI Application', kind: 'Latest Forms', board: 'Banking', date: '2026-12-25', last: '2027-01-20', desc: 'State-wise vacancies; choose exam state carefully — it locks later.', url: 'https://www.ibps.in' },
  { id: 'f4', s: 'forms', title: 'RRB ALP Application 2027', kind: 'Latest Forms', board: 'Railway', date: '2026-12-24', last: '2027-01-22', desc: 'Zonal railway application with Aadhaar-based verification.', url: 'https://indianrailways.gov.in' },
  { id: 'f5', s: 'forms', title: 'CBSE Board Class 10 & 12 Admit Cards (2027)', kind: 'Admit Cards', board: 'All India Boards', date: '2026-12-23', last: '—', desc: 'School candidates collect from school; private candidates download from the portal.', url: 'https://www.cbse.gov.in' },
  { id: 'f6', s: 'forms', title: 'SSC CHSL 2027 Admit Card (Tier-1)', kind: 'Admit Cards', board: 'SSC', date: '2026-12-22', last: '—', desc: 'Region-wise release; carry one photo ID matching the application name.', url: 'https://ssc.gov.in' },
  { id: 'f7', s: 'forms', title: 'IBPS PO Mains Admit Card', kind: 'Admit Cards', board: 'Banking', date: '2026-12-21', last: '—', desc: 'Download with scribe declaration if applicable; verify exam city early.', url: 'https://www.ibps.in' },
  { id: 'f8', s: 'forms', title: 'UGC NET December 2026 Admit Card', kind: 'Admit Cards', board: 'Govt Exams', date: '2026-12-20', last: '—', desc: 'NTA portal release; check subject and shift timings carefully.', url: 'https://ugcnet.nta.ac.in' },
  { id: 'f9', s: 'forms', title: 'SSC MTS 2026 Result (Havaldar)', kind: 'Results', board: 'SSC', date: '2026-12-19', last: '—', desc: 'Scorecard and next-stage notice available on regional SSC sites.', url: 'https://ssc.gov.in' },
  { id: 'f10', s: 'forms', title: 'UPSC CSE Mains 2026 Result', kind: 'Results', board: 'UPSC', date: '2026-12-18', last: '—', desc: 'Roll numbers of qualified candidates; DAF for interview to follow.', url: 'https://upsc.gov.in' },
  { id: 'f11', s: 'forms', title: 'RRB NTPC CBT-1 Result & Scorecard', kind: 'Results', board: 'Railway', date: '2026-12-17', last: '—', desc: 'Zone-wise PDF; CBT-2 shortlist details in the same notice.', url: 'https://indianrailways.gov.in' },
  { id: 'f12', s: 'forms', title: 'IBPS Clerk Prelims Result 2026', kind: 'Results', board: 'Banking', date: '2026-12-16', last: '—', desc: 'Provisional selection status and mains call letter link for qualifiers.', url: 'https://www.ibps.in' },

  // ── 6 Free Courses (roadmap steps per field) ─────────────────
  { id: 'c1', s: 'courses', title: 'Introduction to Cybersecurity', field: 'Cyber Security', provider: 'Cisco Networking Academy', level: 'Beginner', dur: '6 hours', paid: false, cert: 'Free certificate (badge)', step: 1, desc: 'Start here: threats, attacks, and defence basics.', url: 'https://www.netacad.com/courses/introduction-to-cybersecurity' },
  { id: 'c2', s: 'courses', title: 'Cybersecurity Essentials', field: 'Cyber Security', provider: 'Cisco Networking Academy', level: 'Beginner-Intermediate', dur: '30 hours', paid: false, cert: 'Free certificate (badge)', step: 2, desc: 'Cryptography, secure network design, monitoring basics.', url: 'https://www.netacad.com/courses/cybersecurity-essentials' },
  { id: 'c3', s: 'courses', title: 'Network Defense', field: 'Cyber Security', provider: 'Cisco Networking Academy', level: 'Intermediate', dur: '20 hours', paid: false, cert: 'Free certificate (badge)', step: 3, desc: 'Firewalls, IDS/IPS, and monitoring concepts.', url: 'https://www.netacad.com/courses/network-defense' },
  { id: 'c4', s: 'courses', title: 'Microsoft Cybersecurity Analyst (SC-900 path)', field: 'Cyber Security', provider: 'Microsoft Learn', level: 'Beginner', dur: '8 hours', paid: false, cert: 'Free learning path; exam paid', step: 1, desc: 'Microsoft security, compliance, and identity fundamentals.', url: 'https://learn.microsoft.com/en-us/training/courses/sc-900t00' },
  { id: 'c5', s: 'courses', title: 'Networking Basics', field: 'Networking', provider: 'Cisco Networking Academy', level: 'Beginner', dur: '30 hours', paid: false, cert: 'Free certificate (badge)', step: 1, desc: 'IP addressing, OSI model, cabling, and protocols.', url: 'https://www.netacad.com/courses/networking-basics' },
  { id: 'c6', s: 'courses', title: 'Networking Devices and Initial Configuration', field: 'Networking', provider: 'Cisco Networking Academy', level: 'Beginner-Intermediate', dur: '25 hours', paid: false, cert: 'Free certificate (badge)', step: 2, desc: 'Router/switch setup, VLANs, DHCP, and troubleshooting.', url: 'https://www.netacad.com/courses/networking-devices-and-initial-configuration' },
  { id: 'c7', s: 'courses', title: 'CCNA: Enterprise Networking, Security, and Automation', field: 'Networking', provider: 'Cisco Networking Academy', level: 'Intermediate', dur: '120+ hours', paid: true, cert: 'Certificate of completion; CCNA exam paid', step: 3, desc: 'Industry-standard CCNA curriculum via academies.', url: 'https://www.netacad.com/courses/ccna' },
  { id: 'c8', s: 'courses', title: 'Linux Fundamentals (NDG)', field: 'Linux', provider: 'Cisco Networking Academy / Linux Foundation', level: 'Beginner', dur: '30 hours', paid: false, cert: 'Free certificate (badge)', step: 1, desc: 'Shell, filesystem, permissions, and basic administration.', url: 'https://www.netacad.com/courses/ndg-linux-essentials' },
  { id: 'c9', s: 'courses', title: 'Introduction to Linux (LFS101)', field: 'Linux', provider: 'The Linux Foundation', level: 'Beginner', dur: '60 hours', paid: false, cert: 'Free audit; paid verified certificate', step: 2, desc: 'Comprehensive Linux getting-started course.', url: 'https://training.linuxfoundation.org/training/introduction-to-linux/' },
  { id: 'c10', s: 'courses', title: 'Linux System Administration Essentials', field: 'Linux', provider: 'Microsoft Learn + Ubuntu', level: 'Intermediate', dur: '12 hours', paid: false, cert: 'Free learning path', step: 3, desc: 'Services, users, storage, and scripting on servers.', url: 'https://learn.microsoft.com/en-us/training/paths/administer-linux-infrastructure-services/' },
  { id: 'c11', s: 'courses', title: 'AI For Everyone', field: 'AI', provider: 'DeepLearning.AI (Coursera)', level: 'Beginner', dur: '6 hours', paid: false, cert: 'Free audit; paid certificate', step: 1, desc: 'Non-technical AI concepts for everyone.', url: 'https://www.coursera.org/learn/ai-for-everyone' },
  { id: 'c12', s: 'courses', title: 'Generative AI for Beginners', field: 'AI', provider: 'Microsoft Learn', level: 'Beginner', dur: '10 hours', paid: false, cert: 'Free learning path', step: 2, desc: 'LLMs, prompting, and building with generative AI.', url: 'https://learn.microsoft.com/en-us/training/paths/introduction-generative-ai/' },
  { id: 'c13', s: 'courses', title: 'Machine Learning Crash Course', field: 'AI', provider: 'Google', level: 'Intermediate', dur: '15+ hours', paid: false, cert: 'Free (no certificate)', step: 3, desc: 'Google’s ML fundamentals with TensorFlow exercises.', url: 'https://developers.google.com/machine-learning/crash-course' },
  { id: 'c14', s: 'courses', title: 'Data Analysis with Python', field: 'Data Science', provider: 'freeCodeCamp', level: 'Beginner-Intermediate', dur: '300 hours', paid: false, cert: 'Free certificate', step: 1, desc: 'NumPy, pandas, matplotlib with certification projects.', url: 'https://www.freecodecamp.org/learn/data-analysis-with-python/' },
  { id: 'c15', s: 'courses', title: 'Google Data Analytics Professional Certificate', field: 'Data Science', provider: 'Google (Coursera)', level: 'Beginner', dur: '6 months (self-paced)', paid: true, cert: 'Paid professional certificate', step: 2, desc: 'Job-ready data analytics curriculum with capstone.', url: 'https://www.coursera.org/professional-certificates/google-data-analytics' },
  { id: 'c16', s: 'courses', title: 'Intro to Cybersecurity Tools & Cyber Attacks (IBM)', field: 'Security Analyst', provider: 'IBM (Coursera)', level: 'Beginner', dur: '18 hours', paid: false, cert: 'Free audit; paid certificate', step: 1, desc: 'SOC analyst foundations: tools, attack types, frameworks.', url: 'https://www.coursera.org/learn/cybersecurity-tools-and-technologies' },
  { id: 'c17', s: 'courses', title: 'Google Cybersecurity Professional Certificate', field: 'Security Analyst', provider: 'Google (Coursera)', level: 'Beginner', dur: '6 months (self-paced)', paid: true, cert: 'Paid professional certificate', step: 2, desc: 'Full analyst track: SIEM, Python, network security.', url: 'https://www.coursera.org/professional-certificates/google-cybersecurity' },
  { id: 'c18', s: 'courses', title: 'Automate the Boring Stuff with Python', field: 'Automation', provider: 'AutomateTheBoringStuff.com (book)', level: 'Beginner', dur: 'Self-paced', paid: false, cert: 'None (free book)', step: 1, desc: 'Practical Python automation for daily tasks.', url: 'https://automatetheboringstuff.com' },
  { id: 'c19', s: 'courses', title: 'Python for Automation — Microsoft Path', field: 'Automation', provider: 'Microsoft Learn', level: 'Beginner-Intermediate', dur: '8 hours', paid: false, cert: 'Free learning path', step: 2, desc: 'Scripting, scheduling, and API automation basics.', url: 'https://learn.microsoft.com/en-us/training/paths/python-language-beginner/' },
  { id: 'c20', s: 'courses', title: 'Responsive Web Design', field: 'Frontend', provider: 'freeCodeCamp', level: 'Beginner', dur: '300 hours', paid: false, cert: 'Free certificate', step: 1, desc: 'HTML, CSS, flexbox, grid with projects.', url: 'https://www.freecodecamp.org/learn/2022/responsive-web-design/' },
  { id: 'c21', s: 'courses', title: 'Frontend Developer Path (JS + React basics)', field: 'Frontend', provider: 'Microsoft Learn + freeCodeCamp', level: 'Intermediate', dur: '40 hours', paid: false, cert: 'Free learning paths', step: 2, desc: 'JavaScript deep dive then component frameworks.', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/' },
  { id: 'c22', s: 'courses', title: 'Back End Development and APIs', field: 'Backend', provider: 'freeCodeCamp', level: 'Intermediate', dur: '300 hours', paid: false, cert: 'Free certificate', step: 1, desc: 'Node.js, Express, MongoDB with API projects.', url: 'https://www.freecodecamp.org/learn/back-end-development-and-apis/' },
  { id: 'c23', s: 'courses', title: 'Cloud Fundamentals', field: 'Cloud', provider: 'AWS Skill Builder', level: 'Beginner', dur: '6 hours', paid: false, cert: 'Free (badge on completion)', step: 1, desc: 'AWS core services, pricing, and security basics.', url: 'https://skillbuilder.aws' },
  { id: 'c24', s: 'courses', title: 'Cloud Digital Leader Learning Path', field: 'Cloud', provider: 'Google Cloud Skills Boost', level: 'Beginner', dur: '8 hours', paid: false, cert: 'Free courses; exam paid', step: 2, desc: 'Google Cloud concepts, modernisation, and trust.', url: 'https://www.cloudskillsboost.google/paths/9' },
  { id: 'c25', s: 'courses', title: 'Scientific Computing with Python', field: 'Programming', provider: 'freeCodeCamp', level: 'Beginner-Intermediate', dur: '300 hours', paid: false, cert: 'Free certificate', step: 1, desc: 'Python deep dive with scientific computing projects.', url: 'https://www.freecodecamp.org/learn/scientific-computing-with-python/' },

  // ── 7 Scholarships (latest first) ────────────────────────────
  { id: 'so1', s: 'scholarships', title: 'National Scholarship Portal (NSP) — Central Schemes', date: '2026-12-27', kind2: 'Government', amount: '₹5,000–₹1,00,000/yr (scheme-wise)', elig: 'Class 1 to PhD, scheme-specific', state: 'All India', last: 'See official notice', desc: 'Umbrella portal for pre-matric, post-matric, and merit-cum-means central scholarships.', url: 'https://scholarships.gov.in' },
  { id: 'so2', s: 'scholarships', title: 'PM YASASVI Entrance Scholarship 2027', date: '2026-12-26', kind2: 'Government', amount: '₹75,000–₹1,25,000/yr', elig: 'OBC/EBC/DNT students, class 9 & 11 entry', state: 'All India', last: '2027-01-20', desc: 'Entrance-test based scholarship for top schools under the social justice ministry.', url: 'https://yet.nta.ac.in' },
  { id: 'so3', s: 'scholarships', title: 'AICTE Pragati Scholarship for Girl Students', date: '2026-12-24', kind2: 'Government', amount: '₹50,000/yr', elig: 'Girl students in AICTE diploma/degree, max 2 per family', state: 'All India', last: '2027-01-15', desc: 'Tuition reimbursement and contingency support for technical education.', url: 'https://www.aicte-india.org/schemes/students/scholarships' },
  { id: 'so4', s: 'scholarships', title: 'Sitaram Jindal Foundation Scholarship', date: '2026-12-22', kind2: 'Private', amount: '₹2,500–₹4,000/month', elig: 'Class 11 to postgraduate, income limits apply', state: 'All India', last: 'See official notice', desc: 'Long-running private scholarship across categories S–W including ITI and nursing.', url: 'https://www.sitaramjindalfoundation.org' },
  { id: 'so5', s: 'scholarships', title: 'Tata Trusts Means-Grant for College Students', date: '2026-12-20', kind2: 'Private', amount: 'Up to 80% of course fee', elig: 'Family income under ₹5 lakh, merit based', state: 'All India', last: '2027-01-12', desc: 'Need-cum-merit support for undergraduate professional courses.', url: 'https://www.tatatrusts.org' },
  { id: 'so6', s: 'scholarships', title: 'Uttar Pradesh UP Scholarship (Samaj Kalyan)', date: '2026-12-18', kind2: 'Government', amount: 'Fee reimbursement + maintenance', elig: 'UP domicile, category income rules', state: 'Uttar Pradesh', last: '2027-01-10', desc: 'State post-matric scholarships via the SAKSHAM portal.', url: 'https://scholarship.up.gov.in' },
  { id: 'so7', s: 'scholarships', title: 'Karnataka SSP Post-Matric Scholarship', date: '2026-12-16', kind2: 'Government', amount: 'Fee + maintenance (category-wise)', elig: 'Karnataka domicile, category rules', state: 'Karnataka', last: '2027-01-08', desc: 'State scholarship portal application with Aadhaar-linked verification.', url: 'https://ssp.postmatric.karnataka.gov.in' },
  { id: 'so8', s: 'scholarships', title: 'Reliance Foundation Undergraduate Scholarships', date: '2026-12-14', kind2: 'Private', amount: 'Up to ₹2,00,000 over course', elig: 'First-year UG students, household income up to ₹15 lakh', state: 'All India', last: '2027-01-06', desc: 'Merit-cum-means support with leadership development components.', url: 'https://scholarships.reliancefoundation.org' },
  { id: 'so9', s: 'scholarships', title: 'Buddy4Study India Scholarship (multiple)', date: '2026-12-12', kind2: 'Private', amount: '₹10,000–₹1,00,000 (varies)', elig: 'Varies by running scheme', state: 'All India', last: 'See official notice', desc: 'Aggregator of corporate-funded scholarships; check each scheme’s own notice.', url: 'https://www.buddy4study.com' },

  // ── 8 Cyber Tools & Free Resources ───────────────────────────
  { id: 't1', s: 'tools', title: 'Nitin Recon Finder', tag: 'Owner Tools', desc: 'Nitin’s own reconnaissance tool for finding subdomains, open ports, and exposed services during authorised testing.', internal: '/downloads', url: '/downloads' },
  { id: 't2', s: 'tools', title: 'Kali Linux Simulator', tag: 'Owner Tools', desc: 'Browser-based Kali-style practice environment to learn Linux and security tooling safely.', internal: '/apps/kalilinuxsimulator', url: '/apps/kalilinuxsimulator' },
  { id: 't3', s: 'tools', title: 'Nitin-OS', tag: 'Owner Tools', desc: 'Nitin’s flagship build — a security-focused OS experience with curated tooling.', internal: '/apps/nitinos', url: '/apps/nitinos' },
  { id: 't4', s: 'tools', title: 'DilSe60', tag: 'Owner Tools', desc: 'A compact 60-second utility build from Nitin’s collection. Details on the downloads page.', internal: '/downloads', url: '/downloads' },
  { id: 't5', s: 'tools', title: 'OWASP Cheat Sheet Series', tag: 'Cheat Sheets', desc: 'Authoritative, free cheat sheets on XSS, SQLi, authentication, and every common vulnerability class.', url: 'https://cheatsheetseries.owasp.org' },
  { id: 't6', s: 'tools', title: 'roadmap.sh — Security & Dev Roadmaps', tag: 'Roadmaps', desc: 'Community-maintained step-by-step learning paths for cybersecurity, backend, frontend, and DevOps.', url: 'https://roadmap.sh' },
  { id: 't7', s: 'tools', title: 'TryHackMe — Free Learning Paths', tag: 'Practice', desc: 'Beginner-friendly offensive and defensive security labs; substantial free tier.', url: 'https://tryhackme.com' },
  { id: 't8', s: 'tools', title: 'Interview Questions — Cyber & IT (curated list)', tag: 'Interview Prep', desc: 'Regularly updated question bank for SOC analyst, network engineer, and developer interviews.', url: 'https://github.com' },
  { id: 't9', s: 'tools', title: 'freeCodeCamp — Full Curriculum', tag: 'Notes & Courses', desc: 'Completely free certifications across programming, security, and data.', url: 'https://www.freecodecamp.org' },
];

export const COURSE_FIELDS = Array.from(new Set(ITEMS.filter((i) => i.s === 'courses').map((i) => i.field!)));

export const STATES = Array.from(new Set(ITEMS.filter((i) => i.state).map((i) => i.state!)));
