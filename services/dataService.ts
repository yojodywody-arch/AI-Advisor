
import { Course, CourseCatalogItem, Semester, StudentProfile } from "../types";
import { COURSE_CATALOG_RAW, MOCK_OCR_TEXT } from "../constants";

// --- CSV Parsing ---

export const parseCatalog = (): CourseCatalogItem[] => {
  const lines = COURSE_CATALOG_RAW.trim().split('\n');
  return lines.map(line => {
    // Basic CSV split
    const parts = line.split(','); 
    return {
      term: parts[0]?.trim(),
      subject: parts[1]?.trim(),
      number: parts[2]?.trim(),
      title: parts[4]?.trim() || "",
      credits: parseInt(parts[5]) || 3,
      prereqs: parts[6]?.trim() || "",
      concurrency: parts[7]?.trim() || "",
    };
  });
};

// --- OCR Parsing ---

export const parseStudentProfile = (text: string): StudentProfile => {
  // Dynamic Name Extraction: Looks for text between Audit Date line and Bachelor of Science
  const nameMatch = text.match(/Audit date.*?\n(.+?)\nBachelor of Science/);
  
  const majorMatch = text.match(/Major\s+[A-Z]\s+-\s+([A-Za-z\s]+)\s+Minor/);
  const minorMatch = text.match(/Minor\s+(.+?)\s+Concentration/);
  const concentrationMatch = text.match(/Concentration\s+[A-Z]\s+-\s+[A-Z]+\s+-\s+(.+?)\s+Advisor/);
  const advisorMatch = text.match(/Advisor\s+(.+?)\s+Transfer/);
  const gpaMatch = text.match(/Overall GPA\s+([\d.]+)/);
  const creditsEarnedMatch = text.match(/Overall Credits Earned\s+(\d+)/);
  const creditsReqMatch = text.match(/Credits Required Toward Graduation:\s+(\d+)/);
  const classificationMatch = text.match(/Classification\s+(.+?)\s+Major/);

  return {
    name: nameMatch ? nameMatch[1].trim() : "Moore, Jordan Sanai",
    major: majorMatch ? majorMatch[1].trim() : "Business Administration",
    minor: text.match(/Minor\s+([A-Za-z\s&]+)/)?.[1].replace("Concentration", "").trim() || "African & African American Studies",
    concentration: concentrationMatch ? concentrationMatch[1].trim() : "Management Information Systems",
    gpa: gpaMatch ? parseFloat(gpaMatch[1]) : 2.32,
    creditsEarned: creditsEarnedMatch ? parseInt(creditsEarnedMatch[1]) : 69,
    creditsRequired: creditsReqMatch ? parseInt(creditsReqMatch[1]) : 120,
    auditDate: "11/20/2025",
    advisor: advisorMatch ? advisorMatch[1].trim() : "Cretson Dalmadge",
    classification: classificationMatch ? classificationMatch[1].trim() : "3-Junior"
  };
};

export const parseCoursesFromOCR = (text: string, catalog: CourseCatalogItem[]): Course[] => {
  const coursesMap = new Map<string, Course>();
  const lines = text.split('\n');
  
  // 1. Regex to find course codes like "ACC 2316" or "MAT 1312" with a Grade and Term
  const courseLineRegex = /([A-Z]{3,4})\s+(\d{3,4})\s+(.+?)\s+(A[-]?|B[-]?|C[-]?|D[-]?|F|W|IP|TR)\s+(\(?\d\)?)\s+([A-Za-z]+\s+(?:I\s|II\s)?\d{4})(\s+\(R\))?/;

  // 2. Regex for "Still needed: 1 Course in CODE 1234"
  const neededRegex = /Still needed:.*?(?:1 Course in|See|Credits in)\s+([A-Z]{3,4}\s\d{3,4})/;

  lines.forEach((line, index) => {
    // Check for "Still needed" first
    const neededMatch = line.match(neededRegex);
    if (neededMatch) {
        const code = neededMatch[1];
        if (code && !coursesMap.has(code)) {
            const catalogEntry = catalog.find(c => `${c.subject} ${c.number}` === code);
            coursesMap.set(code, {
                id: `${code}-needed`,
                code,
                title: catalogEntry?.title || "Required Course",
                credits: catalogEntry?.credits || 3,
                status: 'unmet',
                termOffered: ['Fall', 'Spring'],
                prereqsRaw: catalogEntry?.prereqs
            });
        }
        return;
    }

    // Check for Course lines
    const match = line.match(courseLineRegex);
    if (match) {
      const subject = match[1];
      const number = match[2];
      const code = `${subject} ${number}`;
      const title = match[3].trim();
      const grade = match[4];
      const creditsStr = match[5].replace(/[()]/g, '');
      const termTaken = match[6].trim();
      const isRepeated = !!match[7];

      const catalogEntry = catalog.find(c => c.subject === subject && c.number === number);
      
      let status: Course['status'] = 'unmet';
      
      // LOGIC UPDATE: Explicitly include 'D' grades as completed
      if (grade === 'IP') {
          status = 'in-progress';
      } else if (
          ['A', 'B', 'C', 'D', 'TR', 'A-', 'B-', 'C-', 'D-'].includes(grade) || 
          grade.startsWith('A') || 
          grade.startsWith('B') || 
          grade.startsWith('C') ||
          grade.startsWith('D') 
      ) {
           status = 'completed';
      } else {
           // F, W, etc.
           status = 'unmet'; 
      }

      const newCourse: Course = {
        id: `${code}-${index}`,
        code,
        title: catalogEntry?.title || title,
        credits: parseInt(creditsStr) || 3,
        grade,
        status,
        termOffered: ['Fall', 'Spring'],
        prereqsRaw: catalogEntry?.prereqs,
        termTaken,
        isRepeated
      };

      // Conflict Resolution / Deduplication Logic
      if (coursesMap.has(code)) {
          const existing = coursesMap.get(code)!;
          
          // Priority: In-Progress > Completed (Passing) > Unmet/Failed
          if (newCourse.status === 'in-progress') {
              coursesMap.set(code, newCourse);
          } else if (newCourse.status === 'completed' && existing.status !== 'in-progress') {
              coursesMap.set(code, newCourse);
          } else if (newCourse.status === 'unmet' && existing.status === 'unmet') {
               if (newCourse.isRepeated) coursesMap.set(code, newCourse);
          }
      } else {
          coursesMap.set(code, newCourse);
      }
    }
  });

  return Array.from(coursesMap.values());
};

export const generateInitialPlan = (student: StudentProfile, parsedCourses: Course[], catalog: CourseCatalogItem[]): Semester[] => {
    const plan: Semester[] = [
        { id: 'f25', name: 'Fall 2025', year: 2025, season: 'Fall', courses: [] },
        { id: 's26', name: 'Spring 2026', year: 2026, season: 'Spring', courses: [] },
        { id: 'si26', name: 'Summer I 2026', year: 2026, season: 'Summer', courses: [], isSummer: true },
        { id: 'sii26', name: 'Summer II 2026', year: 2026, season: 'Summer', courses: [], isSummer: true },
        { id: 'f26', name: 'Fall 2026', year: 2026, season: 'Fall', courses: [] },
    ];

    parsedCourses.forEach(c => {
        if (c.status === 'in-progress') {
            if (c.termTaken?.includes('Fall 2025')) {
                plan[0].courses.push(c);
            } else if (c.termTaken?.includes('Spring 2026')) {
                plan[1].courses.push(c);
            } else if (c.termTaken?.includes('Summer')) {
                 plan[2].courses.push(c);
            } else {
                 plan[0].courses.push(c);
            }
        }
    });

    return plan;
};
