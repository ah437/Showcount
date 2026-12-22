"""Rebuilds the research tables. Run: python3 research/build_research.py
Codes are only given when the text I could read supports them, so counts are minimums."""
import csv, json, collections, pathlib
H = pathlib.Path(__file__).parent
CODES = dict(REQ="Requirements, specs or user stories", ANA="Data analysis and product reporting", EXP="A/B tests or experiments",
 RES="User or market research, feedback", COMP="Competitor analysis", PRI="Prioritization or backlog", ROAD="Roadmap, scope or MVP planning",
 STK="Cross-functional or stakeholder work", COMM="Written or verbal communication", AGILE="Agile or sprints", SQL="SQL", VIZ="Dashboards or visualization tools",
 XLS="Excel or Sheets", JIRA="Jira, Trello or Asana", FIG="Wireframes, mockups or Figma", AI="AI tools or AI fluency", KPI="Defining metrics or KPIs",
 LAUNCH="Launches and release work", COM="Commercial: pricing, P&L, revenue, strategy", TECH="Technical: APIs, systems, code", QA="Testing or QA")
P = [l.split("|") for l in """Scotiabank|Velocity Project/Product Management (Summer 2026)|Toronto|Bank|https://ca.prosple.com/graduate-employers/scotiabank-canada/jobs-internships/velocity-projectproduct-management-internshipco-op-1|REQ AGILE STK ROAD
Scotiabank|Velocity Project/Product Management (Fall 2026)|Toronto|Bank|https://www.ziprecruiter.com/c/Scotiabank/Job/Velocity-Project-Product-Management-Internship-Co-Op-Fall-2026/-in-Toronto,ON?jid=150177a0a25a62c5|STK ROAD ANA
Scotiabank|Velocity Project/Product Management (Winter 2027)|Toronto|Bank|https://jobs.scotiabank.com/job/Toronto-Velocity-ProjectProduct-Management-InternshipCo-Op-Winter-2027-ON/605881617/|STK ROAD PRI KPI AGILE REQ ANA
BMO|Savings Product Manager Intern|Toronto|Bank|https://ca.prosple.com/graduate-employers/bmo-canada/jobs-internships/savings-product-manager-intern-summer-co-opinternship|COM RES COMP ANA LAUNCH
BMO|Product Management Summer Intern|Toronto|Bank|https://ca.prosple.com/graduate-employers/bmo-canada/jobs-internships/product-management-summer-intern|COM RES COMP ANA
BMO|Product Associate (Summer 2027)|Toronto|Bank|https://freehire.me/jobs/product-associate-summer-2027-co-op-internship-4-months-bmo-xk6pkv2i|ANA COMM TECH
TD|Personal Savings & Investing Product Management (Winter 2027)|Toronto|Bank|https://workopia.io/jobs/8b17d729066a2a8f0bc856153addee5f|ANA
RBC|Global Asset Management Product Analyst (Winter 2027)|Toronto|Bank|https://freehire.me/jobs/2027-global-asset-management-winter-product-analyst-4-months-royal-bank-of-canada-wipkgaca|SQL ANA COMM STK TECH
EQ Bank|Product Management Intern (Winter 2027)|Toronto|Bank|https://jobs.lever.co/eqbank/e4ed38f2-5de1-405f-a02d-c21f421bc7c1|ANA EXP SQL XLS LAUNCH
EQ Bank|Product Management Intern (Summer 2025)|Toronto|Bank|https://builtintoronto.com/job/product-management-intern-summer-2025/6284026|PRI COMP STK
EQ Bank|Product Management Intern (Fall 2025)|Toronto|Bank|https://www.theladders.com/job-listing/1565717490027079270/product-management-intern-fall-2025.htm|PRI STK COM
Canadian Tire Bank|Digital Product Owner Student (Fall 2026)|Oakville|Bank|https://workopia.io/jobs/e0a61fee5b01c19d0627edd7e0da3e83|STK
Interac|Product Management Intern (Sep 2025)|Toronto|Payments|https://ca.prosple.com/graduate-employers/interac/jobs-internships/product-management-intern|STK REQ ROAD RES AGILE
Interac|Payments Product Intern (Winter 2027)|Toronto|Payments|https://zapply.jobs/jobs/9548bc56-5eca-48cb-ba83-7cfde5157b6d/|REQ STK
Interac|Product Intern, Money Movement (Winter 2027)|Toronto|Payments|https://www.ziprecruiter.com/c/Interac-Corp./Job/Product-Intern-(Money-Movement)/-in-Toronto,ON?jid=6a342b952e818e7e|ROAD REQ RES COM
Interac|Product Management Intern, Verified (Summer 2026)|Toronto|Payments|https://www1.communitech.ca/companies/interac/jobs/67827282-product-management-intern-verified|ROAD REQ RES AGILE
Interac|Product Intern, Money Movement (earlier posting)|Toronto|Payments|https://www1.communitech.ca/companies/interac/jobs/67827284-product-intern-money-movement|ANA COMM RES JIRA AGILE
Interac|Product Management Intern, Verified (2025)|Toronto|Payments|https://builtintoronto.com/job/product-management-intern/6581559|STK ROAD REQ RES JIRA FIG
Interac|Product Management Intern (earlier posting)|Toronto|Payments|https://www1.communitech.ca/companies/interac/jobs/46434494-product-management-intern|ANA COMM STK AGILE XLS RES
Sezzle|Product Intern (Canada)|Remote, Canada|Payments|https://www.workopolis.com/jobsearch/viewjob/poMgFhu8u9vMO7IdX0VIYWXjLSe4SRoBSXC4j_gy3NeiHbkAAJXLIg-9pdNstIzl|QA JIRA AGILE ANA VIZ RES REQ STK SQL XLS
Autodesk|Product Management Intern (AI, Montreal)|Montreal|Software|https://ca.prosple.com/graduate-employers/autodesk-canada/jobs-internships/product-management-intern-stagiaire-gestion-de-produit|RES COMM AI
Autodesk|Intern, Product Management (Winter 2027)|Toronto|Software|https://jobs.joinimagine.com/companies/autodesk-3/jobs/95606519-intern-product-management-winter-2027|ANA SQL VIZ COMM RES
Shopify|Associate Product Manager Intern (expired)|Toronto|Software|https://startup.jobs/associate-product-manager-intern-shopify-638096|COMM STK AGILE
Hootsuite|Product Management Co-op (Winter 2026)|Toronto|Software|https://careers.blumbergcapital.com/companies/hootsuite-19807/jobs/61834799-co-op-intern-product-management|REQ PRI RES
Hootsuite|Product Management Intern (Summer 2025)|Vancouver|Software|https://www1.communitech.ca/companies/hootsuite-19807/jobs/46862415-intern-product-management|REQ ROAD STK
Workday|Product Manager Intern (2027)|Vancouver|Software|https://interninsider.me/internships/workday/product-manager-intern-e8e7e1d2-a525-4506-9251-427da46585d7|COMM ANA RES
Intuit|Product Research Co-op (Winter 2027)|Toronto|Software|https://www.jobs.ca/intuit/jobs/winter-2027-product-research-co-op-8-months-toronto-on-d4fe88a79264|RES ANA AI COMM
Geotab|Product Coordinator Intern (Jan 2026)|Oakville|Software|https://prosple.com/graduate-employers/geotab/jobs-internships/product-coordinator-intern-0|ANA STK COMM
Geotab|Product Operations Intern (May 2026)|Oakville|Software|https://ca.prosple.com/graduate-employers/geotab/jobs-internships/product-operations-intern-core-team|ANA RES QA STK COMM AI
Geotab|Product Management Intern, Growth & Marketplace (Jan 2027)|Canada|Software|https://job-boards.greenhouse.io/internshiplist2000/jobs/5291162008|COMM COM
Geotab|Product Coordinator Intern (Fall 2026)|Canada|Software|https://www.intern-list.com/pm-intern-list/product_coordinator_intern_fall_september_2026_8_months__at_geotab_60238492|ANA COMM
Pelmorex|Product Co-op (Fall 2026)|Oakville|Consumer|https://remotearmy.io/jobs/rAaOqZE3-product-2026-fall-co-op|REQ PRI RES STK LAUNCH
Not shown|Product Management Intern for E-Commerce|Vancouver|Consumer|https://ca.sercanto.com/detail/a/product-management-intern-for-e-commerce_vancouver_172862642|QA REQ PRI FIG STK XLS
Zynga|Product Management Intern, Wizard of Oz Slots|Toronto|Games|https://job-boards.greenhouse.io/zyngaearlycareers/jobs/6255474004|REQ LAUNCH AI SQL XLS ANA EXP COMP STK
Zynga|Intern Product Manager, Two Dots|Not shown|Games|https://gamejobs.co/Intern-Product-Manager-at-Zynga|ANA EXP LAUNCH STK COMP
Electronic Arts|Product Management Intern (growth)|Not shown|Games|https://gamejobs.co/Product-Management-Intern-at-Electronic-Arts-8724|EXP ANA SQL XLS VIZ COM STK
Electronic Arts|Intern, Product Management (platform)|Vancouver|Games|https://www.showbizjobs.com/internships/electronic-arts-intern-product-management-in-vancouver/jid-6knm49|STK REQ RES TECH COMM
Electronic Arts|Product Management Intern (Digital Platform)|Vancouver|Games|https://outscal.com/job/product-management-intern-at-electronic-arts-in-vancouver-british-columbia-canada|RES KPI REQ STK FIG ANA VIZ
Miraterra|Product Management Co-op (2026)|Vancouver|AI and startups|https://www.ziprecruiter.com/c/Miraterra/Job/Product-Management-Co-op-(Summer-Fall-2026)/-in-Remote,CA?jid=4aee7a2b5ffca652|RES REQ STK COMM
Landjourney.ai|Product Manager Intern (Winter 2027)|Montreal|AI and startups|https://careers.springtimeventures.com/companies/landjourney-ai-2/jobs/92756684-product-manager-intern-winter-2027|REQ PRI JIRA ANA VIZ RES LAUNCH AI COMM
Sanctuary AI|Technical Product Management Intern (Jan 2027)|Vancouver|AI and startups|https://www.dreamworkhq.com/job/4f4060a1-a37a-4312-95fc-7981f4855831|REQ STK ANA TECH
OpusClip|AI PM Intern|Vancouver|AI and startups|https://wellfound.com/jobs/3537148-ai-pm-intern-vancouver|RES QA ANA LAUNCH STK COMM
Not shown|Associate Product Manager (Winter 2027)|Toronto and others|AI and startups|https://www.karkidi.com/job-details/90476-associate-product-manager-winter-2027-job|AI
T-Mobile|Associate Technical Product Manager (Summer 2027)|United States|US comparison|https://careers.t-mobile.com/summer-2027-associate-technical-product-manager-internship/job/85BE5D46A8FF1D8E5C51BFF3863F5E7C|REQ TECH STK RES
Amazon|Product Manager Technical Intern, MBA (Summer 2027)|United States|US comparison|https://www.amazon.jobs/en/jobs/10509639/product-manager-technical-pmt-intern-summer-2027|REQ STK ANA COMM COM
Intuit|Product Manager Intern (Summer 2027)|United States|US comparison|https://www.glassdoor.com/job-listing/jv?jl=1010263780633|AI
C3 AI|AI Product Manager, MBA Intern (Summer 2027)|United States|US comparison|https://zapply.jobs/jobs/ccc7c315-16f5-45cb-a147-2407f1dc24d3/|REQ KPI FIG QA AI""".splitlines()]
with open(H/"postings.csv","w",newline="") as f:
    w=csv.writer(f); w.writerow(["company","title","location","sector","url",*CODES]); 
    for r in P: w.writerow(r[:5]+[int(c in r[5].split()) for c in CODES])
n=len(P); c=collections.Counter(x for r in P for x in r[5].split())
sec=collections.Counter(r[3] for r in P)
out=[(CODES[k],v,round(100*v/n)) for k,v in c.most_common()]
print(n,sec); [print(f"{b:3} {p:3}% {a}") for a,b,p in out]
print("EXP by sector",collections.Counter(r[3] for r in P if "EXP" in r[5].split()))

W=[25,25,15,15,10,10]
# scores 1-5: alignment, competencies, value, analytics, execution, originality | outside evidence | why
C=[l.split("|") for l in """Showcount|Campus and community events|Free events order food for everyone who said yes, and many never come|5 5 4 5 4 4|checked|Turns uncertain RSVPs into one order, then scores itself at the door
Private group budget|Friends and travel|People agree to plans they can't afford because saying so is awkward|4 4 4 4 4 1|checked|Strong problem, but at least eight live products already do it
Return window watch|Retail|Shoppers miss return deadlines and keep things they don't want|4 4 4 3 3 2|checked|Strong problem, but value comes from inbox access and reminders are easy to copy
Slot swap|Student work|Part-time staff can't find someone to cover a shift|4 4 4 3 3 2|not checked|Needs a whole workplace to join at once
Menu cut lab|Restaurants|Owners can't tell which dishes to drop from a menu|4 4 4 4 3 4|not checked|Needs private sales data a student can't get
Deposit dial|Restaurants and salons|Owners guess at deposits for no-shows|4 5 4 4 2 4|not checked|Real test needs live bookings and payments
Transfer risk|Transit|A trip planner hides how often a connection is missed|3 4 4 4 3 3|not checked|Too close to CivicLoop: public data and city service
Library of things|Sharing|Expensive tools sit unused in one building|3 3 3 3 4 2|not checked|Supply problem more than a product problem
Patch pulse|Gaming|Small studios can't tell if an update upset players|4 4 3 4 3 3|not checked|Needs access to a live game
Set list vote|Live music|Small venues don't know what a crowd wants|3 3 2 3 4 3|not checked|Fun, weak business case
Refill sync|Health|Several prescriptions run out on different days|3 4 5 2 2 3|not checked|Health risk is too high for a student launch
Waiting room truth|Health|Clinics give no honest wait estimate|3 4 4 4 2 3|not checked|Needs clinic systems
Dock clock|Logistics|Trucks queue because loading times are guesses|3 4 4 4 2 3|not checked|Users can't be reached for testing
Return to shelf|Retail operations|Returned items wait too long to be resold|3 4 4 3 2 3|not checked|Needs store systems
Plan switch|Telecom|People stay on a plan that no longer fits|4 4 4 3 3 2|not checked|Prices change daily and comparison sites exist
Trial referee|SaaS|Small teams can't agree if a software trial worked|4 4 3 4 4 4|not checked|Good fit, slow cycle: one trial takes a month
Reply debt|Marketplaces|Sellers lose buyers by replying late|4 4 3 4 3 2|not checked|Needs access to a marketplace inbox
Prompt receipts|AI|Teams can't tell which AI answers were checked|4 4 3 3 4 3|not checked|Crowded and hard to measure""".splitlines()]
rows=[]
for r in C:
    s=list(map(int,r[3].split())); rows.append([r[0],r[1],r[2],*s,round(sum(a*b for a,b in zip(s,W))/5,1),r[4],r[5]])
rows.sort(key=lambda r:-r[9])
hd=["concept","industry","problem","alignment_25","competencies_25","value_15","analytics_15","execution_10","originality_10","score_100","outside_evidence","deciding_factor"]
with open(H/"concepts.csv","w",newline="") as f: csv.writer(f).writerows([hd]+rows)
for r in rows: print(r[0],r[3:10])
# does the winner survive different opinions? move every score by -1/0/+1 and each weight by up to 30%
import random; rnd=random.Random(7); wins=collections.Counter()
for _ in range(20000):
    ww=[w*rnd.uniform(.7,1.3) for w in W]
    wins[max(rows,key=lambda r:sum(min(5,max(1,s+rnd.choice((-1,0,1))))*w for s,w in zip(r[3:9],ww))+rnd.random()*1e-6)[0]]+=1
print("wins",[(k,round(v/200,1)) for k,v in wins.most_common(6)])
