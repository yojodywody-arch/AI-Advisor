
import { CourseCatalogItem } from './types';

// Parsing the CSV text provided in the prompt into a structured format
export const COURSE_CATALOG_RAW = `
Fall 2025,ACC,2316,1,Prin/Financial Accounting,3, ,
Spring 2026,ACC,2316,1,Prin/Financial Accounting,3, ,
Summer I 2026,ACC,2316,1,Prin/Financial Accounting,3, ,
Fall 2025,ACC,2317,1,Prin/Managerial Accounting,3,ACC 2316 C-,
Spring 2026,ACC,2317,1,Prin/Managerial Accounting,3,ACC 2316 C-,
Summer I 2026,ACC,2317,1,Prin/Managerial Accounting,3,ACC 2316 C-,
Fall 2025,ACC,3314,1,Income Tax Accounting I,3,ACC 2316 C-,Y
Spring 2026,ACC,3314,1,Income Tax Accounting I,3,ACC 2316 C-,Y
Fall 2025,ACC,3316,1,Intermediate Accounting I,3,ACC 2317 C-,
Spring 2026,ACC,3317,1,Intermediate Accounting II,3,ACC 3316 C-,
Fall 2025,ACC,3319,1,Cost Accounting,3,ACC 2317 C-,
Spring 2026,ACC,3322,1,Accounting Information Systems,3,ACC 3317 C- And ACC 3316 C-,Y
Fall 2025,ACC,3391,1,Accounting Internship,3, ,
Spring 2026,ACC,3391,1,Accounting Internship,3, ,
Summer I 2026,ACC,3391,1,Accounting Internship,3, ,
Spring 2026,ACC,4000,1,Acctg Independent Study,1, ,
Fall 2025,ACC,4321,1,Auditing,3,ACC 3317 C- And ACC 3322 C-,Y
Fall 2025,ACC,4327,1,Consol/Not for Profit Acctg,3,ACC 3317 C-,
Spring 2026,ACC,6321,1,Accounting for Managers,3, ,
Spring 2026,BCO,2311,1,Bus Communication,3,,
Fall 2025,BLA,2325,1,Business Law l,3, ,
Spring 2026,BLA,2325,1,Business Law l,3, ,
Summer I 2026,BLA,2325,1,Business Law l,3, ,
Fall 2025,BUA,2302,1,Ethics in AI & Business,3, ,
Spring 2026,BUA,2302,1,Ethics in AI & Business,3, ,
Fall 2025,BUA,2350,1,Fundamentals of Int'l Business,3, ,
Spring 2026,BUA,2350,1,Fundamentals of Int'l Business,3, ,
Fall 2025,BUA,4000,1,Independent Study/BUA,3, ,
Spring 2026,BUA,4000,1,Independent Study/BUA,3, ,
Fall 2025,BUA,6351,1,Intro to AI for Business,3, ,
Spring 2026,BUA,6352,1,Apps in Artificial Intelligenc,3, ,
Summer I 2026,BUA,6353,1,Ethics & Artificial Intelligen,3,BUA 6352 B,
Summer I 2026,BUA,6354,1,Blockchain Fundamentals,3, ,
Fall 2025,ECO,2311,1,Prin/Microeconomics,3, ,
Spring 2026,ECO,2311,1,Prin/Microeconomics,3, ,
Summer I 2026,ECO,2311,1,Prin/Microeconomics,3, ,
Summer II 2026,ECO,2311,1,Prin/Microeconomics,3, ,
Fall 2025,ECO,2312,1,Prin/Macroeconomics,3, ,
Spring 2026,ECO,2312,1,Prin/Macroeconomics,3, ,
Summer I 2026,ECO,2312,1,Prin/Macroeconomics,3, ,
Summer II 2026,ECO,2312,1,Prin/Macroeconomics,3, ,
Fall 2025,ECO,3313,1,Inter Microecon Theory,3,ECO 2311 D-,Y
Spring 2026,ECO,3314,1,Inter Macroecon Theory,3,ECO 2312 D-,Y
Spring 2026,ECO,3315,1,Economies of East Asia,3,ECO 2312 D-,
Fall 2025,ECO,3316,1,Appl Econometrics/Forecasting,3,QBA 2325 C- Or MAT 2326 C- Or PSY 2326 C- Or SOC 2326 C- Or GER 2326 C-,
Fall 2025,ECO,3317,1,Health Care Economics,3, ,
Spring 2026,ECO,4301,1,Applied Economics,3, ,
Spring 2026,ECO,4350,1,Dir Honors Res Invest Eco,3, ,
Fall 2025,ECO,4384,1,Internat'l Trade/Fin Instituts,3,ECO 2312 D-,Y
Fall 2025,ECO,6321,1,Managerial Economics,3, ,
Fall 2025,FIN,3351,1,Prin/Financial Mgmt,3,ACC 2316 C-,Y
Spring 2026,FIN,3351,1,Prin/Financial Mgmt,3,ACC 2316 C-,Y
Summer I 2026,FIN,3351,1,Prin/Financial Mgmt,3,ACC 2316 C-,Y
Fall 2025,FIN,3357,1,Personal Financial Planning,3, ,
Spring 2026,FIN,3357,1,Personal Financial Planning,3, ,
Summer I 2026,FIN,3357,1,Personal Financial Planning,3, ,
Fall 2025,FIN,3391,1,Finance Internship,3, ,
Spring 2026,FIN,3391,1,Finance Internship,3, ,
Summer I 2026,FIN,3391,1,Finance Internship,3, ,
Fall 2025,FIN,4320,1,Retirement Planning,3, ,
Spring 2026,FIN,4330,1,Estate Planning,3, ,
Spring 2026,FIN,4378,1,Investment Planning,3,FIN 3357 C- And FIN 3351 C-,Y
Fall 2025,FIN,4379,1,Financial Inst and Markets,3, ,
Spring 2026,FIN,4381,1,Intermediate Financial Mgmt,3,FIN 3351 C-,
Fall 2025,FIN,4383,1,Insurance Planning,3,FIN 3357 C- Or FIN 3351 C-,Y
Spring 2026,FIN,4385,1,Adv Financial Planning,3, ,
Fall 2025,FIN,6321,1,Financial Management,3, ,
Fall 2025,MAT,1311,1,College Algebra,3, ,
Spring 2026,MAT,1311,1,College Algebra,3, ,
Summer I 2026,MAT,1311,1,College Algebra,3, ,
Summer II 2026,MAT,1311,1,College Algebra,3, ,
Fall 2025,MAT,1312,1,Precalculus Mathematics I,3,MAT 1311 D,Y
Spring 2026,MAT,1312,1,Precalculus Mathematics I,3,MAT 1311 D,Y
Summer I 2026,MAT,1312,1,Precalculus Mathematics I,3,MAT 1311 D,Y
Fall 2025,MGT,1304,1,Intro/Business,3, ,
Spring 2026,MGT,1304,1,Intro/Business,3, ,
Fall 2025,MGT,2321,1,Principles of Management,3, ,
Spring 2026,MGT,2321,1,Principles of Management,3,ENG 1305 D- Or WRI 1301 D-,
Summer I 2026,MGT,2321,1,Principles of Management,3,ENG 1305 D- Or WRI 1301 D-,
Fall 2025,MGT,3322,1,Organizational Behavior,3, ,
Spring 2026,MGT,3322,1,Organizational Behavior,3, ,
Fall 2025,MGT,3324,1,Entre/Small Bus Mgmt,3,ACC 2317 C- And MGT 2321 C- Or MGT 3321 C-,Y
Fall 2025,MGT,3391,1,Management Internship,3, ,
Spring 2026,MGT,3391,1,Management Internship,3, ,
Summer I 2026,MGT,3391,1,Management Internship,3, ,
Spring 2026,MGT,4335,1,Compensation and Benefits,3,MGT 2321 C- Or MGT 3322 C-,
Spring 2026,MGT,4336,1,Human Resource Trn/Dev&Per Mgt,3,MGT 2321 C- Or MGT 3322 C-,
Fall 2025,MGT,4338,1,Human Resource Staffing,3,MGT 2321 C- Or MGT 3322 C-,
Fall 2025,MGT,4348,1,HR Mgmt and Employment Law,3,MGT 2321 C- Or MGT 3322 C-,Y
Spring 2026,MGT,4348,1,HR Mgmt and Employment Law,3,MGT 2321 C- Or MGT 3322 C-,Y
Summer I 2026,MGT,4348,1,HR Mgmt and Employment Law,3,MGT 2321 C- Or MGT 3322 C-,Y
Spring 2026,MGT,4349,1,Services & Quality Management,3,MGT 3321 C- Or MGT 2321 C-,Y
Spring 2026,MGT,4386,1,Global Issues/Management,3,MGT 2321 C-,Y
Spring 2026,MGT,4387,1,Leadership: Prac/Theor App,3,MGT 3322 C-,Y
Fall 2025,MGT,4391,1,Management Internship,3, ,
Spring 2026,MGT,4391,1,Management Internship,3, ,
Summer I 2026,MGT,4391,1,Management Internship,3, ,
Fall 2025,MGT,4399,1,Strategic Management,3,FIN 3351 C- And MGT 2321 C- And MKT 2331 C- And QBA 3370 C-,N
Spring 2026,MGT,4399,1,Strategic Management,3,FIN 3351 C- And MGT 2321 C- And MKT 2331 C- And QBA 3370 C-,N
Spring 2026,MGT,6321,1,Organizational Behavior,3, ,
Summer II 2026,MGT,6323,1,Business Policy and Strategy,3,ACC 6321 C And MGT 6321 C And MKT 6321 C,Y
Spring 2026,MGT,6327,1,Internship in Management,3, ,
Summer I 2026,MGT,6327,1,Internship in Management,3, ,
Summer II 2026,MGT,6327,1,Internship in Management,3, ,
Spring 2026,MGT,6331,1,Direct Indep Study in MGT,3, ,
Summer I 2026,MGT,6331,1,Direct Indep Study in MGT,3, ,
Fall 2025,MIS,1380,1,Business Computing,3, ,
Spring 2026,MIS,1380,1,Business Computing,3, ,
Spring 2026,MIS,2312,1,Internet Technology,3,MIS 1380 C- Or CSC 1306 C-,Y
Fall 2025,MIS,3320,1,Project Mgmt Concepts & Tools,3,(MIS 1380 C- Or CSC 1306 C-),Y
Fall 2025,MIS,3330,1,Information Systems Concepts,3, ,
Spring 2026,MIS,3330,1,Information Systems Concepts,3, ,
Fall 2025,MIS,3340,1,Bus Info Sys Anal Design & Dev,3,MIS 1380 C-,Y
Fall 2025,MIS,3360,1,Basic Concepts Telecom,3,MIS 1380 C- Or CSC 1306 C-,Y
Spring 2026,MIS,3380,1,File Struc/Database Ops,3,MIS 1380 C- Or CSC 1306 D,Y
Fall 2025,MIS,3391,1,MIS Internship,3, ,
Spring 2026,MIS,3391,1,MIS Internship,3, ,
Summer I 2026,MIS,3391,1,MIS Internship,3, ,
Spring 2026,MIS,4322,1,Global Electronic Commerce,3,CSC 1306 C- Or MIS 1380 C-,Y
Fall 2025,MIS,4391,1,MIS Internship,3, ,
Spring 2026,MIS,4391,1,MIS Internship,3, ,
Summer I 2026,MIS,4391,1,MIS Internship,3, ,
Summer II 2026,MIS,6321,1,Inform Technology/Mgmt,3, ,
Fall 2025,MKT,2331,1,Principles of Marketing,3, ,
Spring 2026,MKT,2331,1,Principles of Marketing,3,ENG 1305 D- Or WRI 1301 D-,
Summer I 2026,MKT,2331,1,Principles of Marketing,3,ENG 1305 D- Or WRI 1301 D-,
Fall 2025,MKT,3302,1,Business Plan Foundations,3, ,
Spring 2026,MKT,3305,1,Entrepreneurial Marketing,3, ,
Fall 2025,MKT,3334,1,Integrated Mktg Commun,3,MKT 3331 C- Or MKT 2331 C-,Y
Fall 2025,MKT,3335,1,Consumer & Org Buyer Behav,3,MKT 3331 C- Or MKT 2331 C-,Y
Fall 2025,MKT,3391,1,Marketing Internship,3,MKT 2331 C Or MKT 3331 C,Y
Spring 2026,MKT,3391,1,Marketing Internship,3,MKT 2331 C Or MKT 3331 C,Y
Summer I 2026,MKT,3391,1,Marketing Internship,3,MKT 2331 C Or MKT 3331 C,Y
Spring 2026,MKT,4372,1,Social Media Marketing,3,MKT 2331 C-,Y
Fall 2025,MKT,4376,1,Marketing Research,3,(QBA 2325 C- Or MAT 2326 C- And MKT 2331 C- Or MKT 3331 C- And MKT 3302 C- Or MKT 3303 C- Or MKT 3305 C- Or MKT 3332 C- Or MKT 3334 C- Or MKT 3335 C- Or MKT 4370 C- Or MKT 4372 C- Or MKT 4379 C-),Y
Spring 2026,MKT,4379,1,International Marketing,3,MKT 2331 C-,Y
Spring 2026,MKT,4380,1,Marketing Strategy,3,MKT 2331 C- And (MKT 3302 C- Or MKT 3303 C- Or MKT 3305 C- Or MKT 3332 C- Or MKT 3334 C- Or MKT 3335 C- Or MKT 4370 C- Or MKT 4372 C- Or MKT 4376 C- Or MKT 4379 C-),Y
Fall 2025,MKT,4391,1,Marketing Internship,3,ACC 3391 C- Or BUA 3391 C- Or ECO 3391 C- Or FIN 3391 C- Or MGT 3391 C- Or MIS 3391 C- Or MKT 3391 C-,Y
Spring 2026,MKT,4391,1,Marketing Internship,3,ACC 3391 C- Or BUA 3391 C- Or ECO 3391 C- Or FIN 3391 C- Or MGT 3391 C- Or MIS 3391 C- Or MKT 3391 C-,Y
Summer I 2026,MKT,4391,1,Marketing Internship,3,ACC 3391 C- Or BUA 3391 C- Or ECO 3391 C- Or FIN 3391 C- Or MGT 3391 C- Or MIS 3391 C- Or MKT 3391 C-,Y
Fall 2025,MKT,6321,1,Marketing Strategy,3, ,
Fall 2025,QBA,2325,1,Business &Economics Statistics,3,(MAT 1312 C-),Y
Spring 2026,QBA,2325,1,Business &Economics Statistics,3,(MAT 1312 C-),N
Fall 2025,QBA,3370,1,Business Analytics,3,QBA 2325 C- Or MAT 2326 C-,Y
Spring 2026,QBA,3370,1,Business Analytics,3,QBA 2325 C- Or MAT 2326 C-,N
Fall 2025,QBA,3377,1,Operations Management,3,QBA 2325 C- Or MAT 2326 C-,Y
Spring 2026,QBA,3377,1,Operations Management,3,QBA 2325 C- Or MAT 2326 C-,Y
Spring 2026,QBA,6321,1,Operations Management,3, ,
`;

export const MOCK_OCR_TEXT = `
Degree Audit
Level Undergraduate Classification 3-Junior Major U - Business Administration Minor African & African American Studies
Concentration U - BUS - Management Information Systems Advisor Cretson Dalmadge Transfer Credits 13 Total WSSU Credits Earned 56
Overall Credits Earned 69 Credits in Progress 33
Degree progress
85%
Requirements
83%
Credits
Overall GPA
2.32
Audit date 11/20/2025 10:26 PM
Moore, Jordan Sanai
Bachelor of Science
Unmet conditions for this set of requirements: 120 credits are required. You currently have *99, you still need 21 more credits.
2.0 GPA requirement met
General Education Requirement Still needed: See section
Major Requirements Still needed: See section
*Your credits required toward graduation includes total graduation hours earned at WSSU, transfer credit hours
awarded, credits in progress, and credits that could be earned upon successful completion of incomplete coursework.
You may not earn additional credit hours for repeated coursework in which you have earned a D- grade or higher. You
may need additional hours to meet the total minimum 120 hours for graduation if you are repeating coursework in
which you have earned a D- grade or higher. You are encouraged to use this degree audit report as a guide when
planning your progress toward completion of the above requirements. Contact your academic advisor or department
chair for assistance in interpreting this report or regarding your official degree/certificate. You may also use the
RAMPath 'Help Link' to submit your questions or concerns.
Blocks included in this block
Degree in Bachelor of Science
INCOMPLETE
Credits Required Toward Graduation: 120 Credits Applied Toward Graduation: 99 Academic Year: 2023-2024
General Education Curricula
Major in Business Administration
General Education Curricula
Major in Business Administration
Concentration in Management Information Systems
Minor in African & African American Studies
Name
Degree
12/1/25, 2:50 PM Dashboard
https://rampath.wssu.edu:9904/Dashboard/ 1/7
Course Title Grade Credits Term Repeated
AREAS OF KNOWLEDGE
Literature ENG 2306 Women's Lit/Global Context C 3 Spring 2025
Social and Behavioral Sciences SOC 2301 Introduction to Sociology TR 3 Spring 2022
Satisfied by: SOC210 - Introduction to Sociology - Forsyth Tech Comm College
Natural Sciences CLS 1303 Infectious Disease Mod Society C 3 Spring 2024
Mathematics & Quantitative Logic MAT 1312 Pre-Calculus I TR 4 Spring 2022
Satisfied by: MAT171 - Precalculus Algebra - Forsyth Tech Comm College
Fine Arts MUS 1303 Music and the Movies B 3 Spring 2024
Foreign Language or Culture AAS 2316 BLK Fmle Identity Through Time C 3 Spring 2024
Historical Studies HIS 1325 The Atlantic World C- 3 Fall 2024 (R)
LEARNING OUTCOMES
Critical Reading ENG 2306 Women's Lit/Global Context C 3 Spring 2025
Critical Thinking AAS 2316 BLK Fmle Identity Through Time C 3 Spring 2024
HIS 1325 The Atlantic World C- 3 Fall 2024 (R)
MUS 1303 Music and the Movies B 3 Spring 2024
Information Literacy MGT 1304 Intro/Business C- 3 Fall 2024
Oral Communication CMS 3320 Intercultural Communication B 3 Fall 2024
Quantitative Literacy QBA 3370 Business Analytics IP (3) Fall 2025
MAT 1312 Pre-Calculus I TR 4 Spring 2022
Satisfied by: MAT171 - Precalculus Algebra - Forsyth Tech Comm College
Scientific Literacy CLS 1303 Infectious Disease Mod Society C 3 Spring 2024
Still needed: 1 Course and 3 Credits in @ @ with attribute = 3-SL and residence = Y
COMPOSITION AND WRITTEN
COMMUNICATION COURSES
Composition Course WRI 1301 Expository Writing TR 3 Fall 2021
Satisfied by: ENG111 - Writing & Inquiry - Forsyth Tech Comm College
Written Communication Course ENG 1305 Thinking and Writing Crit. C 3 Fall 2023
General Education Curricula
INCOMPLETE
Academic Year: 2023-2024
attribute = 3-SL
12/1/25, 2:50 PM Dashboard
https://rampath.wssu.edu:9904/Dashboard/ 2/7
CURRICULAR THEMES
Ethical and Moral Reasoning BLA 2325 Business Law l A 3 Fall 2024
Healthy Living CLS 1303 Infectious Disease Mod Society C 3 Spring 2024
First Year Experience
First Year Experience I FYE 1250 FYE 1250 D 2 Fall 2023
First Year Experience II FYE 1251 First Year Experience II A 2 Spring 2024
60 Hour General Education Check AAS 1301 Intro Africa/African-Amer Stud A 3 Summer II 2025
AAS 2316 BLK Fmle Identity Through Time C 3 Spring 2024
ACC 2317 Prin/Managerial Accounting IP (3) Spring 2026
ART 3305 African-American Art B- 3 Summer II 2025
CLS 1303 Infectious Disease Mod Society C 3 Spring 2024
CMS 3320 Intercultural Communication B 3 Fall 2024
ENG 1305 Thinking and Writing Crit. C 3 Fall 2023
ENG 2306 Women's Lit/Global Context C 3 Spring 2025
FYE 1250 FYE 1250 D 2 Fall 2023
FYE 1251 First Year Experience II A 2 Spring 2024
HIS 1325 The Atlantic World C- 3 Fall 2024 (R)
MAT 1312 Pre-Calculus I TR 4 Spring 2022
Satisfied by: MAT171 - Precalculus Algebra - Forsyth Tech Comm College
MGT 1304 Intro/Business C- 3 Fall 2024
MGT 3322 Organizational Behavior IP (3) Fall 2025
MIS 3330 Information Systems Concepts IP (3) Spring 2026
MIS 3380 File Struc/Database Ops IP (3) Spring 2026
MUS 1303 Music and the Movies B 3 Spring 2024
PED 2117 Yoga A 1 Fall 2023
PSY 1301 Intro to Psychological Science TR 3 Fall 2021
Satisfied by: PSY150 - General Psychology - Forsyth Tech Comm College
SOC 2301 Introduction to Sociology TR 3 Spring 2022
Satisfied by: SOC210 - Introduction to Sociology - Forsyth Tech Comm College
WRI 1301 Expository Writing TR 3 Fall 2021
Satisfied by: ENG111 - Writing & Inquiry - Forsyth Tech Comm College
Courses may appear more than once; however, the hours are only counted once.
12/1/25, 2:50 PM Dashboard
https://rampath.wssu.edu:9904/Dashboard/ 3/7
Unmet conditions for this set of requirements: 63 credits are required. You currently have 49, you still need 14 more credits.
A minimum grade of 'C-' or better is required in each major course.
Course Title Grade Credits Term Repeated
Pre-Requisite Requirement
Pre-Calculus I MAT 1312 Pre-Calculus I TR 4 Spring 2022
Satisfied by: MAT171 - Precalculus Algebra - Forsyth Tech Comm College
FOUNDATION COURSES
Principles of Financial Accounting ACC 2316 Prin/Financial Accounting IP (3) Fall 2025 (R)
Business Law BLA 2325 Business Law l A 3 Fall 2024
Principles of Microeconomics ECO 2311 Prin/Microeconomics B 3 Spring 2024
Principles of Macroeconomics ECO 2312 Prin/Macroeconomics C 3 Fall 2023
Principles of Management MGT 2321 Principles of Management IP (3) Fall 2025
Business Computing MIS 1380 Business Computing B 3 Fall 2023
Principles of Marketing MKT 2331 Principles of Marketing C 3 Spring 2025
Business Statistics QBA 2325 Business &Economics Statistics C 3 Spring 2025
BREADTH COURSES
Managerial Accounting ACC 2317 Prin/Managerial Accounting IP (3) Spring 2026
Principles of Financial Management Still needed: 1 Course in FIN 3351
Statistics & Quantitative Methods of
Business
QBA 3370 Business Analytics IP (3) Fall 2025
Operations Management QBA 3377 Operations Management IP (3) Spring 2026
BUSINESS ADMINISTRATION
CONCENTRATION
Concentration in Management
Information Systems
Still needed: See section
Major in Business Administration
INCOMPLETE
Academic Year: 2023-2024
FIN 3351
Concentration in Management Information Systems
Concentration in Management Information Systems
INCOMPLETE
12/1/25, 2:50 PM Dashboard
https://rampath.wssu.edu:9904/Dashboard/ 4/7
A minimum grade of 'C-' or better in required in all concentration courses
Course Title Grade Credits Term Repeated
Management Information Systems
Concentration
Internet Technology (GE) MIS 2312 Internet Technology IP (3) Spring 2026
Project Management MIS 3320 Project Mgmt Concepts & Tools IP (3) Fall 2025
Information System Concepts MIS 3330 Information Systems Concepts IP (3) Spring 2026
System Analysis & Design Still needed: 1 Course in MIS 3340
Basic Concepts in Telecommunications Still needed: 1 Course in MIS 3360
File Structures & Database Operations MIS 3380 File Struc/Database Ops IP (3) Spring 2026
Global Electronic Commerce Still needed: 1 Course in MIS 4322
Strategic Management (Capstone) Still needed: 1 Course in MGT 4399
Academic Year: 2023-2024
Unmet conditions for this set of requirements: 18 credits are required. You currently have 15, you still need 3 more credits.
A minimum grade of 'C' or better is required in each minor course.
Course Title Grade Credits Term Repeated
Intro Africa/African-Amer Stud AAS 1301 Intro Africa/African-Amer Stud A 3 Summer II 2025
African & African American Studies Elective Still needed: 3 Credits in AAS 2310 or ENG 3355 or HIS 3316 or IDS 4370 or POS 3349 or PSY 2440
Additional Courses at the 3000 or 4000
Level
ART 3305 African-American Art B- 3 Summer II 2025
CMS 3320 Intercultural Communication B 3 Fall 2024
QBA 3370 Business Analytics IP (3) Fall 2025
MGT 4348 HR Mgmt and Employment Law IP (3) Fall 2025
Minor in African & African American Studies
INCOMPLETE
Academic Year: 2023-2024
Courses Not Meeting Requirements
Credits applied: 3 Classes applied: 7
12/1/25, 2:50 PM Dashboard
https://rampath.wssu.edu:9904/Dashboard/ 5/7
Legend
Complete
Not complete
Complete (with courses in-progress)
Nearly complete - see advisor
Prerequisite
@ Any course number
(R) Repeated course
Course Title Grade Credits Term Repeated
ACC 2316 Prin/Financial Accounting W 0 Fall 2024
ACC 2316 Prin/Financial Accounting D 3 Spring 2025 (R)
ACC 2316 Prin/Financial Accounting D 0 Summer I 2025 (R)
BIO 1313 General Biology l F 0 Summer I 2025
ENG 2306 Women's Lit/Global Context W 0 Spring 2024
HIS 1325 The Atlantic World F 0 Fall 2023 (R)
MIS 3380 File Struc/Database Ops W 0 Spring 2025
Course Title Grade Credits Term Repeated
ACC 2316 Prin/Financial Accounting IP (3) Fall 2025 (R)
MGT 2321 Principles of Management IP (3) Fall 2025
MGT 3322 Organizational Behavior IP (3) Fall 2025
MGT 4348 HR Mgmt and Employment Law IP (3) Fall 2025
MIS 3320 Project Mgmt Concepts & Tools IP (3) Fall 2025
QBA 3370 Business Analytics IP (3) Fall 2025
ACC 2317 Prin/Managerial Accounting IP (3) Spring 2026
MIS 2312 Internet Technology IP (3) Spring 2026
MIS 3330 Information Systems Concepts IP (3) Spring 2026
MIS 3380 File Struc/Database Ops IP (3) Spring 2026
QBA 3377 Operations Management IP (3) Spring 2026
In-progress and Preregistered
Credits applied: 33 Classes applied: 11
12/1/25, 2:50 PM Dashboard
https://rampath.wssu.edu:9904/Dashboard/ 6/7
`;
