import { GoogleGenAI } from "@google/genai";
import { AIAdvice, Course, Semester, StudentProfile } from "../types";

export const getAIAdvice = async (
  profile: StudentProfile,
  plan: Semester[],
  allCourses: Course[]
): Promise<AIAdvice> => {
  
  if (!process.env.API_KEY) {
     return {
         summary: "API Key not configured.",
         studyTips: [],
         workloadAnalysis: "Unavailable",
         improvementPath: "Unavailable"
     }
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Construct a prompt context
  const completed = allCourses.filter(c => c.status === 'completed').map(c => `${c.code} (${c.grade})`).join(', ');
  const planned = plan.map(s => `\n${s.name}: ${s.courses.map(c => `${c.code} (${c.credits}cr)`).join(', ')}`).join('');
  
  const prompt = `
    You are a world-class Academic Advisor for a university student.
    
    Student Profile:
    Name: ${profile.name}
    Major: ${profile.major}
    GPA: ${profile.gpa}
    
    Completed Courses (Grades):
    ${completed}
    
    Planned Schedule:
    ${planned}
    
    Task:
    1. Summarize the student's progress and graduation timeline in a motivating, professional tone.
    2. Provide 3 specific, actionable study tips tailored to the most difficult upcoming courses found in the plan (look for advanced code numbers or known hard subjects like Accounting/Finance).
    3. Analyze the workload. Specifically identify "Heavy" semesters (hard courses, high credits) vs "Light" semesters. Provide a specific "Course Heavy" vs "Course Light" strategy for the upcoming year.
    4. Suggest a strategy to improve GPA based on current performance (specifically addressing any repeated courses or low grades).
    
    Output JSON format:
    {
      "summary": "string",
      "studyTips": ["string", "string", "string"],
      "workloadAnalysis": "string",
      "improvementPath": "string"
    }
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    
    return JSON.parse(text) as AIAdvice;
  } catch (error) {
    console.error("Gemini Error:", error);
    return {
      summary: "Could not generate advice at this time.",
      studyTips: ["Focus on time management.", "Utilize office hours.", "Form study groups."],
      workloadAnalysis: "Please review your schedule manually.",
      improvementPath: "Retake courses with D or F grades."
    };
  }
};