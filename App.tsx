
import React, { useState, useEffect } from 'react';
import { 
  BookOpen, Calendar, CheckCircle, AlertTriangle, FileText, Download, 
  Upload, ExternalLink, GraduationCap, BrainCircuit, ChevronRight, 
  TrendingUp, Clock, AlertCircle, RefreshCw, LayoutDashboard, 
  ListChecks, Library, Settings, LogOut, Search, User
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Course, Semester, StudentProfile, CourseCatalogItem, AIAdvice } from './types';
import { MOCK_OCR_TEXT } from './constants';
import { parseCatalog, parseStudentProfile, parseCoursesFromOCR, generateInitialPlan } from './services/dataService';
import { getAIAdvice } from './services/geminiService';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

interface CourseRowProps {
  course: Course;
  type: 'unmet' | 'ip' | 'done';
}

const CourseRow: React.FC<CourseRowProps> = ({ course, type }) => (
  <div className={`flex items-center justify-between p-4 rounded-xl border mb-3 ${
      type === 'unmet' ? 'bg-white border-slate-100 hover:border-red-200' :
      type === 'ip' ? 'bg-blue-50/50 border-blue-100' :
      'bg-slate-50 border-transparent opacity-75 hover:opacity-100'
  }`}>
      <div className="flex items-center gap-4">
          <div className={`p-2 rounded-full ${
              type === 'unmet' ? 'bg-red-100 text-red-600' :
              type === 'ip' ? 'bg-blue-100 text-blue-600' :
              'bg-emerald-100 text-emerald-600'
          }`}>
              {type === 'unmet' ? <AlertCircle size={16} /> : 
               type === 'ip' ? <Clock size={16} /> : 
               <CheckCircle size={16} />}
          </div>
          <div>
              <div className="flex items-center gap-2">
                  <h4 className="font-bold text-slate-800">{course.code}</h4>
                  {course.isRepeated && <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 rounded">Retake</span>}
              </div>
              <p className="text-sm text-slate-500">{course.title}</p>
          </div>
      </div>
      <div className="text-right">
          <span className="text-sm font-semibold text-slate-600">{course.credits} Credits</span>
          {course.grade && <p className="text-xs text-slate-400">Grade: {course.grade}</p>}
      </div>
  </div>
);

function App() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [catalog, setCatalog] = useState<CourseCatalogItem[]>([]);
  const [plan, setPlan] = useState<Semester[]>([]);
  const [advice, setAdvice] = useState<AIAdvice | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);
  const [draggedCourse, setDraggedCourse] = useState<{ course: Course, fromSemesterId: string } | null>(null);
  
  // Navigation State
  const [activeSection, setActiveSection] = useState<'dashboard' | 'audit' | 'planner' | 'advisor' | 'resources'>('dashboard');

  // Initialize with Mock Data for Demo
  useEffect(() => {
    const cat = parseCatalog();
    setCatalog(cat);
    
    const prof = parseStudentProfile(MOCK_OCR_TEXT);
    setProfile(prof);
    
    const courses = parseCoursesFromOCR(MOCK_OCR_TEXT, cat);
    setAllCourses(courses);
    
    const initialPlan = generateInitialPlan(prof, courses, cat);
    setPlan(initialPlan);
  }, []);

  const handleDragStart = (course: Course, fromSemesterId: string) => {
    setDraggedCourse({ course, fromSemesterId });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (toSemesterId: string) => {
    if (!draggedCourse) return;
    
    const { course, fromSemesterId } = draggedCourse;
    if (fromSemesterId === toSemesterId) return;

    // Logic: Remove from old semester, add to new
    const newPlan = plan.map(sem => {
        if (sem.id === fromSemesterId) {
            return { ...sem, courses: sem.courses.filter(c => c.id !== course.id) };
        }
        if (sem.id === toSemesterId) {
            return { ...sem, courses: [...sem.courses, course] };
        }
        return sem;
    });

    setPlan(newPlan);
    setDraggedCourse(null);
  };

  const generateAdvice = async () => {
    if (!profile || !plan) return;
    setLoadingAdvice(true);
    const result = await getAIAdvice(profile, plan, allCourses);
    setAdvice(result);
    setLoadingAdvice(false);
  };

  const downloadPDF = () => {
     // (Existing PDF logic simplified for brevity, works same as before)
    const doc = new jsPDF();
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(220, 38, 38); 
    doc.text("AI Advisor Degree Audit", 10, 15);
    doc.setFontSize(12);
    doc.setTextColor(0);
    doc.text(`Student: ${profile?.name}`, 10, 35);
    
    let yPos = 55;
    plan.forEach(sem => {
        if (yPos > 250) { doc.addPage(); yPos = 20; }
        doc.setFont("helvetica", "bold");
        doc.text(`${sem.name}`, 12, yPos);
        yPos += 8;
        doc.setFont("helvetica", "normal");
        sem.courses.forEach(c => {
            doc.text(`${c.code} - ${c.title}`, 15, yPos);
            yPos += 6;
        });
        yPos += 4;
    });
    doc.save("AI_Advisor_Plan.pdf");
  };

  const getPrereqIssues = (course: Course, semesterIndex: number) => {
      if (!course.prereqsRaw) return null;
      const codes = course.prereqsRaw.match(/[A-Z]{3,4}\s\d{3,4}/g);
      if (!codes) return null;
      
      const prevCourses = plan.slice(0, semesterIndex).flatMap(s => s.courses)
                             .concat(allCourses.filter(c => c.status === 'completed'));
      
      const missing = codes.filter(req => !prevCourses.find(pc => pc.code === req));
      return missing.length > 0 ? missing : null;
  };

  // --- Views ---

  const Sidebar = () => (
    <div className="fixed left-0 top-0 bottom-0 w-64 bg-slate-900 text-white p-6 flex flex-col z-50 shadow-2xl">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-gradient-to-tr from-red-600 to-red-500 p-2 rounded-xl">
           <GraduationCap className="w-6 h-6 text-white" />
        </div>
        <div>
           <h1 className="text-xl font-bold tracking-tight">AI Advisor</h1>
           <p className="text-xs text-slate-400">Academic Planner</p>
        </div>
      </div>

      <nav className="space-y-2 flex-1">
        <SidebarItem icon={<LayoutDashboard />} label="Dashboard" section="dashboard" />
        <SidebarItem icon={<ListChecks />} label="Degree Audit" section="audit" />
        <SidebarItem icon={<Calendar />} label="Planner" section="planner" />
        <SidebarItem icon={<BrainCircuit />} label="AI Advisor" section="advisor" />
        <SidebarItem icon={<Library />} label="Resources" section="resources" />
      </nav>

      <div className="mt-auto pt-6 border-t border-slate-800">
        <div className="flex items-center gap-3 px-3 py-3 rounded-xl bg-slate-800/50 hover:bg-slate-800 transition-colors">
            <div className="bg-slate-700 p-2.5 rounded-full flex-shrink-0">
                <User className="w-4 h-4 text-slate-300" />
            </div>
            <div className="overflow-hidden">
                <p className="text-sm font-bold text-white truncate">{profile?.name || 'Student'}</p>
                <p className="text-xs text-slate-400 truncate font-medium">{profile?.classification}</p>
                {profile?.advisor && (
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">Adv: {profile.advisor}</p>
                )}
            </div>
        </div>
      </div>
    </div>
  );

  const SidebarItem = ({ icon, label, section }: { icon: any, label: string, section: typeof activeSection }) => (
    <button 
      onClick={() => setActiveSection(section)}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        activeSection === section 
          ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' 
          : 'text-slate-400 hover:bg-slate-800 hover:text-white'
      }`}
    >
      {React.cloneElement(icon, { size: 18 })}
      {label}
    </button>
  );

  const DashboardView = () => (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div>
            <h2 className="text-2xl font-bold text-slate-900">Welcome back, {profile?.name.split(',')[0]}</h2>
            <p className="text-slate-500">Here's an overview of your academic progress.</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
                 <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Overall GPA</div>
                 <div className="flex items-end gap-2">
                     <span className="text-5xl font-light text-slate-900">{profile?.gpa.toFixed(2)}</span>
                     <span className="text-sm font-medium text-emerald-500 mb-1.5 flex items-center bg-emerald-50 px-2 py-0.5 rounded-full">Good</span>
                 </div>
                 <div className="h-16 mt-4 -mx-4 -mb-4">
                    <ResponsiveContainer width="100%" height="100%">
                         <AreaChart data={[{v:2.1}, {v:2.2}, {v:2.4}, {v:2.3}, {v:2.32}]}>
                             <defs>
                               <linearGradient id="colorGpa" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/>
                                 <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                               </linearGradient>
                             </defs>
                             <Area type="monotone" dataKey="v" stroke="#ef4444" fillOpacity={1} fill="url(#colorGpa)" strokeWidth={2} />
                         </AreaChart>
                    </ResponsiveContainer>
                 </div>
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                 <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Credits Earned</div>
                 <div className="flex items-center justify-between mb-4">
                     <span className="text-4xl font-light text-slate-900">{profile?.creditsEarned}</span>
                     <span className="text-xs text-slate-400">/ {profile?.creditsRequired} Required</span>
                 </div>
                 <div className="w-full bg-slate-100 h-3 rounded-full overflow-hidden">
                     <div className="bg-red-600 h-full rounded-full" style={{ width: `${Math.round((profile?.creditsEarned || 0) / (profile?.creditsRequired || 120) * 100)}%` }}></div>
                 </div>
            </div>

            <div 
                onClick={() => setActiveSection('advisor')}
                className="col-span-1 md:col-span-2 bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-6 text-white shadow-xl cursor-pointer hover:scale-[1.01] transition-transform relative overflow-hidden group"
            >
                <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-3">
                        <BrainCircuit className="w-5 h-5 text-red-400" />
                        <span className="text-xs font-bold text-slate-300 uppercase">AI Recommendations</span>
                    </div>
                    <h3 className="text-xl font-semibold mb-1">Get personalized advice</h3>
                    <p className="text-slate-400 text-sm mb-4">Analyze your schedule for heavy workloads and get study tips.</p>
                    <div className="flex items-center text-sm font-medium text-red-400 group-hover:text-red-300">
                        Go to Advisor <ChevronRight className="w-4 h-4 ml-1" />
                    </div>
                </div>
            </div>
        </div>

        {/* Quick Audit Snapshot */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
             <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500" /> Action Items
                    </h3>
                    <button onClick={() => setActiveSection('audit')} className="text-xs font-bold text-slate-400 hover:text-slate-900">View All</button>
                </div>
                <div className="space-y-3">
                    {allCourses.filter(c => c.status === 'unmet').slice(0, 4).map(course => (
                        <div key={course.id} className="flex items-center justify-between p-3 bg-red-50 rounded-xl border border-red-100">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-red-500"></div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">{course.code}</p>
                                    <p className="text-xs text-slate-500 truncate max-w-[200px]">{course.title}</p>
                                </div>
                            </div>
                            <span className="text-xs font-medium text-red-600 bg-white px-2 py-1 rounded-md shadow-sm">Needed</span>
                        </div>
                    ))}
                    {allCourses.filter(c => c.status === 'unmet').length === 0 && (
                        <p className="text-sm text-slate-500 italic">No unmet requirements found.</p>
                    )}
                </div>
             </div>

             <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-slate-900 flex items-center gap-2">
                        <Clock className="w-5 h-5 text-blue-500" /> In Progress
                    </h3>
                    <button onClick={() => setActiveSection('planner')} className="text-xs font-bold text-slate-400 hover:text-slate-900">View Schedule</button>
                </div>
                <div className="space-y-3">
                    {allCourses.filter(c => c.status === 'in-progress').slice(0, 4).map(course => (
                        <div key={course.id} className="flex items-center justify-between p-3 bg-blue-50 rounded-xl border border-blue-100">
                            <div className="flex items-center gap-3">
                                <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                <div>
                                    <p className="text-sm font-bold text-slate-800">{course.code}</p>
                                    <p className="text-xs text-slate-500 truncate max-w-[200px]">{course.title}</p>
                                </div>
                            </div>
                            <span className="text-xs font-medium text-blue-600 bg-white px-2 py-1 rounded-md shadow-sm">IP ({course.credits}cr)</span>
                        </div>
                    ))}
                </div>
             </div>
        </div>
    </div>
  );

  const AuditView = () => {
    const unmet = allCourses.filter(c => c.status === 'unmet');
    const inProgress = allCourses.filter(c => c.status === 'in-progress');
    const completed = allCourses.filter(c => c.status === 'completed');

    return (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
             <div className="mb-8 flex justify-between items-end">
                <div>
                    <h2 className="text-2xl font-bold text-slate-900">Degree Checklist</h2>
                    <p className="text-slate-500">A complete breakdown of your academic requirements.</p>
                </div>
                <div className="text-right">
                    <p className="text-2xl font-bold text-slate-900">{Math.round((profile?.creditsEarned || 0) / (profile?.creditsRequired || 120) * 100)}%</p>
                    <p className="text-xs text-slate-400 uppercase tracking-wider">Completion</p>
                </div>
            </div>

            <div className="space-y-8">
                <section>
                    <h3 className="text-sm font-bold text-red-600 uppercase tracking-wider mb-4 border-b border-red-100 pb-2">Still Needed ({unmet.length})</h3>
                    {unmet.map(c => <CourseRow key={c.id} course={c} type="unmet" />)}
                </section>

                <section>
                    <h3 className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-4 border-b border-blue-100 pb-2">In Progress ({inProgress.length})</h3>
                    {inProgress.map(c => <CourseRow key={c.id} course={c} type="ip" />)}
                </section>

                <section>
                    <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-wider mb-4 border-b border-emerald-100 pb-2">Completed ({completed.length})</h3>
                    {completed.map(c => <CourseRow key={c.id} course={c} type="done" />)}
                </section>
            </div>
        </div>
    );
  };

  const PlannerView = () => (
      <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 h-full">
         <div className="flex justify-between items-center mb-4">
            <div>
                <h2 className="text-2xl font-bold text-slate-900">Semester Planner</h2>
                <p className="text-slate-500">Drag and drop courses to organize your path to graduation.</p>
            </div>
            <button onClick={downloadPDF} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-slate-600 text-sm font-medium hover:bg-slate-50 shadow-sm">
                <Download size={16} /> Export PDF
            </button>
         </div>
         
         <div className="flex gap-6 overflow-x-auto pb-6 -mx-6 px-6 snap-x">
            {plan.map((semester, sIndex) => {
                const creditTotal = semester.courses.reduce((sum, c) => sum + c.credits, 0);
                const isOverloaded = creditTotal > 18;
                return (
                    <div 
                        key={semester.id}
                        onDragOver={handleDragOver}
                        onDrop={() => handleDrop(semester.id)}
                        className="min-w-[320px] bg-white rounded-3xl p-5 shadow-sm border border-slate-100 flex flex-col snap-start"
                    >
                        <div className="flex justify-between items-end mb-4 border-b border-slate-50 pb-3">
                            <div>
                                <h4 className="font-bold text-slate-800">{semester.name}</h4>
                                <p className="text-xs text-slate-400 mt-0.5">{semester.courses.length} Courses</p>
                            </div>
                            <span className={`text-xs font-bold px-2 py-1 rounded-full ${isOverloaded ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'}`}>
                                {creditTotal} Cr
                            </span>
                        </div>
                        
                        <div className="flex-1 space-y-3 min-h-[100px]">
                            {semester.courses.length === 0 && (
                                <div className="h-full border-2 border-dashed border-slate-100 rounded-xl flex items-center justify-center text-slate-300 text-xs italic">
                                    Drop courses here
                                </div>
                            )}
                            {semester.courses.map((course) => {
                                const issues = getPrereqIssues(course, sIndex);
                                return (
                                    <div
                                        key={course.id}
                                        draggable
                                        onDragStart={() => handleDragStart(course, semester.id)}
                                        className={`
                                            relative p-3 rounded-xl border transition-all cursor-move active:scale-95
                                            ${issues ? 'bg-red-50/50 border-red-200' : 'bg-white border-slate-100 hover:border-red-200 hover:shadow-sm'}
                                        `}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="font-bold text-slate-700 text-sm">{course.code}</span>
                                            {course.isRepeated && <RefreshCw size={12} className="text-amber-500" />}
                                        </div>
                                        <p className="text-xs text-slate-500 truncate mb-1">{course.title}</p>
                                        <div className="flex justify-between items-center">
                                            <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 rounded">{course.credits}cr</span>
                                            {issues && <AlertTriangle size={12} className="text-red-500" />}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
         </div>

         {/* Unassigned Area */}
         <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100">
             <h4 className="font-bold text-slate-800 mb-4 flex items-center gap-2">
                 <ListChecks size={18} /> Available Courses
             </h4>
             <div className="flex flex-wrap gap-3">
                {allCourses.filter(c => c.status === 'unmet').map(c => (
                    <div 
                        key={c.id} 
                        draggable 
                        onDragStart={() => handleDragStart(c, 'unassigned')} 
                        className="bg-white px-3 py-2 rounded-lg border border-slate-200 text-sm hover:border-red-400 cursor-grab active:cursor-grabbing shadow-sm"
                    >
                        <span className="font-bold text-slate-700">{c.code}</span> <span className="text-slate-400 text-xs">({c.credits}cr)</span>
                    </div>
                ))}
             </div>
         </div>
      </div>
  );

  const AdvisorView = () => (
      <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="text-center mb-10">
              <div className="w-20 h-20 bg-gradient-to-tr from-red-600 to-rose-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-red-200">
                  <BrainCircuit className="w-10 h-10 text-white" />
              </div>
              <h2 className="text-3xl font-bold text-slate-900 mb-3">AI Academic Advisor</h2>
              <p className="text-slate-500 max-w-lg mx-auto">
                  Using Google Gemini to analyze your transcript, prerequisites, and graduation timeline to provide personalized advice.
              </p>
          </div>

          {!advice ? (
              <div className="flex justify-center">
                  <button 
                    onClick={generateAdvice}
                    disabled={loadingAdvice}
                    className="flex items-center gap-3 bg-slate-900 text-white px-8 py-4 rounded-2xl font-semibold hover:bg-slate-800 transition-all shadow-xl hover:shadow-2xl disabled:opacity-70 disabled:cursor-not-allowed"
                  >
                      {loadingAdvice ? (
                          <>
                            <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
                            Analyzing Transcript...
                          </>
                      ) : (
                          <>Generate Recommendations <ChevronRight /></>
                      )}
                  </button>
              </div>
          ) : (
            <div className="space-y-6">
                 {/* Summary Card */}
                 <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                     <h3 className="text-lg font-bold text-slate-900 mb-4 border-b border-slate-50 pb-4">Executive Summary</h3>
                     <p className="text-slate-600 leading-relaxed">{advice.summary}</p>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     {/* Workload */}
                     <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                         <h3 className="text-sm font-bold text-amber-600 uppercase tracking-wider mb-4 flex items-center gap-2">
                             <Clock size={16} /> Workload Analysis
                         </h3>
                         <p className="text-sm text-slate-600 bg-amber-50 p-4 rounded-xl border border-amber-100">
                             {advice.workloadAnalysis}
                         </p>
                     </div>

                     {/* Tips */}
                     <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
                         <h3 className="text-sm font-bold text-emerald-600 uppercase tracking-wider mb-4 flex items-center gap-2">
                             <CheckCircle size={16} /> Study Strategy
                         </h3>
                         <ul className="space-y-3">
                             {advice.studyTips.map((tip, i) => (
                                 <li key={i} className="flex gap-3 text-sm text-slate-600">
                                     <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center text-xs font-bold flex-shrink-0">{i+1}</span>
                                     {tip}
                                 </li>
                             ))}
                         </ul>
                     </div>
                 </div>

                 {/* Improvement Path */}
                 <div className="bg-slate-900 rounded-3xl p-8 text-white shadow-xl">
                     <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                         <TrendingUp size={20} className="text-red-500" /> Improvement Path
                     </h3>
                     <p className="text-slate-300 leading-relaxed">{advice.improvementPath}</p>
                     <div className="mt-6 flex justify-end">
                         <button onClick={() => setAdvice(null)} className="text-sm text-slate-400 hover:text-white flex items-center gap-1">
                             <RefreshCw size={14} /> Regenerate Analysis
                         </button>
                     </div>
                 </div>
            </div>
          )}
      </div>
  );

  const ResourcesView = () => (
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Campus Resources</h2>
          <p className="text-slate-500 mb-8">Quick links to essential university tools and forms.</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
                { name: "Registrar Forms", url: "https://www.wssu.edu/administration/registrar/forms.html", icon: FileText, desc: "Drop/Add, Major Change" },
                { name: "University Catalog", url: "https://catalog.wssu.edu/", icon: BookOpen, desc: "Course descriptions & policies" },
                { name: "Course Schedule", url: "https://www.wssu.edu/academics/academic-calendar/index.html", icon: Calendar, desc: "Semester dates & deadlines" },
                { name: "Graduation Services", url: "https://www.wssu.edu/administration/registrar/graduation/index.html", icon: GraduationCap, desc: "Apply for graduation" },
                { name: "Career Services", url: "https://www.wssu.edu/academics/career-development-services/students/internships.html", icon: Search, desc: "Internships & Job fairs" }
            ].map((link) => (
                <a 
                    key={link.name} 
                    href={link.url} 
                    target="_blank" 
                    rel="noreferrer" 
                    className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md hover:border-red-200 transition-all group"
                >
                    <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-4 group-hover:bg-red-50 group-hover:text-red-600 transition-colors">
                        <link.icon className="w-6 h-6 text-slate-400 group-hover:text-red-600" />
                    </div>
                    <h3 className="font-bold text-slate-900 mb-1 flex items-center gap-2">
                        {link.name} <ExternalLink size={14} className="opacity-30 group-hover:opacity-100" />
                    </h3>
                    <p className="text-sm text-slate-500">{link.desc}</p>
                </a>
            ))}
          </div>
      </div>
  );

  return (
    <div className="min-h-screen font-sans text-slate-800 bg-slate-50/50 flex">
        {/* Fixed Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 ml-64 p-8 lg:p-12 overflow-y-auto h-screen">
            {/* Top Bar (Contextual) */}
            <header className="flex justify-between items-center mb-8">
                <div className="flex items-center text-sm text-slate-400">
                    <span>AI Advisor</span>
                    <ChevronRight size={14} className="mx-2" />
                    <span className="text-slate-900 font-medium capitalize">{activeSection.replace('-', ' ')}</span>
                </div>
                <div className="flex gap-3">
                    <button onClick={downloadPDF} className="p-2 text-slate-400 hover:text-slate-900 bg-white rounded-lg border border-slate-200 shadow-sm" title="Download Report">
                        <Download size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-900 bg-white rounded-lg border border-slate-200 shadow-sm" title="Settings">
                        <Settings size={18} />
                    </button>
                </div>
            </header>

            {/* View Router */}
            {activeSection === 'dashboard' && <DashboardView />}
            {activeSection === 'audit' && <AuditView />}
            {activeSection === 'planner' && <PlannerView />}
            {activeSection === 'advisor' && <AdvisorView />}
            {activeSection === 'resources' && <ResourcesView />}
        </main>
    </div>
  );
}

export default App;
