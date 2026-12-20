import React, { useState, useMemo, useEffect } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  School,
  Users,
  BookOpen,
  ClipboardCheck,
  Printer,
  LogOut,
  Plus,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Search,
  Database,
  Save,
  Send,
  ShieldCheck,
  Menu,
  X,
  Upload,
} from 'lucide-react';

// ---------------- TYPES ----------------
type Role = 'admin' | 'teacher';
type MarkStatus = 'draft' | 'submitted' | 'approved';

interface Profile {
  id: string;
  full_name: string;
  email: string;
  role: Role;
}

interface SchoolClass {
  id: string;
  name: string;
  grade: number;
  level: 'Lower Primary' | 'Upper Primary' | 'JSS';
}

interface Subject {
  id: string;
  name: string;
  code: string;
}

interface Student {
  id: string;
  admission_number: string;
  full_name: string;
  class_id: string;
  gender: string;
}

interface TeacherAssignment {
  id: string;
  teacher_id: string;
  class_id: string;
  subject_id: string;
}

interface MarkRecord {
  id: string;
  student_id: string;
  class_id: string;
  subject_id: string;
  term: string;
  academic_year: string;
  exam_name: string;
  score: number;
  status: MarkStatus;
  teacher_comment?: string;
}

// ---------------- KENYAN CBC & JSS CURRICULUM ----------------
const INITIAL_CLASSES: SchoolClass[] = [
  { id: 'c1', name: 'Grade 1', grade: 1, level: 'Lower Primary' },
  { id: 'c2', name: 'Grade 2', grade: 2, level: 'Lower Primary' },
  { id: 'c3', name: 'Grade 3', grade: 3, level: 'Lower Primary' },
  { id: 'c4', name: 'Grade 4', grade: 4, level: 'Upper Primary' },
  { id: 'c5', name: 'Grade 5', grade: 5, level: 'Upper Primary' },
  { id: 'c6', name: 'Grade 6', grade: 6, level: 'Upper Primary' },
  { id: 'c7', name: 'Grade 7', grade: 7, level: 'JSS' },
  { id: 'c8', name: 'Grade 8', grade: 8, level: 'JSS' },
  { id: 'c9', name: 'Grade 9', grade: 9, level: 'JSS' },
];

const INITIAL_SUBJECTS: Subject[] = [
  { id: 's_eng', name: 'English', code: 'ENG' },
  { id: 's_math', name: 'Mathematics', code: 'MAT' },
  { id: 's_kis', name: 'Kiswahili', code: 'KIS' },
  { id: 's_env', name: 'Environmental Science', code: 'ENV' },
  { id: 's_cre', name: 'CRE', code: 'CRE' },
  { id: 's_sci_tech', name: 'Science and Technology', code: 'SCI' },
  { id: 's_art', name: 'Creative Arts', code: 'ART' },
  { id: 's_sst', name: 'Social Studies', code: 'SST' },
  { id: 's_agri', name: 'Agriculture', code: 'AGR' },
  { id: 's_int_sci', name: 'Integrated Science', code: 'ISC' },
  { id: 's_pre_tech', name: 'Pre-Technical Studies', code: 'PTS' },
];

const CLASS_SUBJECT_MAP: Record<string, string[]> = {
  c1: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c2: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c3: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c4: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c5: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c6: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c7: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
  c8: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
  c9: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
};

const INITIAL_TEACHERS: Profile[] = [
  { id: 'admin1', full_name: 'Dr. Grace Mwangi (Headteacher)', email: 'admin@kiseuni.ac.ke', role: 'admin' },
  { id: 't1', full_name: 'Mr. Brian Otieno', email: 'b.otieno@kiseuni.ac.ke', role: 'teacher' },
  { id: 't2', full_name: 'Ms. Faith Wanjiku', email: 'f.wanjiku@kiseuni.ac.ke', role: 'teacher' },
];

const INITIAL_STUDENTS: Student[] = [
  { id: 'st1', admission_number: 'KCS/2026/001', full_name: 'Amina Hassan', class_id: 'c7', gender: 'Female' },
  { id: 'st2', admission_number: 'KCS/2026/002', full_name: 'Kelvin Kamau', class_id: 'c7', gender: 'Male' },
  { id: 'st3', admission_number: 'KCS/2026/003', full_name: 'Mercy Chebet', class_id: 'c7', gender: 'Female' },
  { id: 'st4', admission_number: 'KCS/2026/004', full_name: 'Daniel Mutua', class_id: 'c4', gender: 'Male' },
  { id: 'st5', admission_number: 'KCS/2026/005', full_name: 'Zawadi Juma', class_id: 'c1', gender: 'Female' },
];

const INITIAL_ASSIGNMENTS: TeacherAssignment[] = [
  { id: 'a1', teacher_id: 't1', class_id: 'c7', subject_id: 's_math' },
  { id: 'a2', teacher_id: 't1', class_id: 'c7', subject_id: 's_int_sci' },
  { id: 'a3', teacher_id: 't2', class_id: 'c4', subject_id: 's_eng' },
  { id: 'a4', teacher_id: 't2', class_id: 'c1', subject_id: 's_env' },
];

const INITIAL_MARKS: MarkRecord[] = [
  { id: 'm1', student_id: 'st1', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 86, status: 'approved' },
  { id: 'm2', student_id: 'st2', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 74, status: 'submitted' },
  { id: 'm3', student_id: 'st3', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 61, status: 'submitted' },
  { id: 'm4', student_id: 'st1', class_id: 'c7', subject_id: 's_int_sci', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 81, status: 'approved' },
];

function getCBCGrade(score: number): { code: string; label: string; color: string } {
  if (score >= 80) return { code: 'EE', label: 'Exceeding Expectation', color: 'bg-emerald-100 text-emerald-800' };
  if (score >= 65) return { code: 'ME', label: 'Meeting Expectation', color: 'bg-blue-100 text-blue-800' };
  if (score >= 50) return { code: 'AE', label: 'Approaching Expectation', color: 'bg-amber-100 text-amber-800' };
  return { code: 'BE', label: 'Below Expectation', color: 'bg-rose-100 text-rose-800' };
}

export default function App() {
  // Supabase Settings
  const [sbUrl, setSbUrl] = useState(
    () => (import.meta as any).env?.VITE_SUPABASE_URL || localStorage.getItem('kcs_sb_url') || ''
  );
  const [sbKey, setSbKey] = useState(
    () => (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || localStorage.getItem('kcs_sb_key') || ''
  );
  const [showSbModal, setShowSbModal] = useState(false);

  const supabase: SupabaseClient | null = useMemo(() => {
    if (sbUrl && sbKey) {
      try {
        return createClient(sbUrl, sbKey);
      } catch {
        return null;
      }
    }
    return null;
  }, [sbUrl, sbKey]);

  // Auth & Navigation
  const [user, setUser] = useState<Profile | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // App Data
  const [classes] = useState<SchoolClass[]>(INITIAL_CLASSES);
  const [subjects] = useState<Subject[]>(INITIAL_SUBJECTS);
  const [teachers, setTeachers] = useState<Profile[]>(INITIAL_TEACHERS);
  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>(INITIAL_ASSIGNMENTS);
  const [marks, setMarks] = useState<MarkRecord[]>(INITIAL_MARKS);

  // Filters
  const [selectedClassId, setSelectedClassId] = useState('c7');
  const [selectedSubjectId, setSelectedSubjectId] = useState('s_math');
  const [selectedTerm, setSelectedTerm] = useState('Term 1');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedExam, setSelectedExam] = useState('Mid-Term');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftScores, setDraftScores] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  // Form states
  const [newStudent, setNewStudent] = useState({ full_name: '', admission_number: '', class_id: 'c7', gender: 'Female' });
  const [newTeacher, setNewTeacher] = useState({ full_name: '', email: '' });
  const [newAssign, setNewAssign] = useState({ teacher_id: 't1', class_id: 'c7', subject_id: 's_eng' });
  const [reportStudentId, setReportStudentId] = useState('st1');

  useEffect(() => {
    document.title = 'KISEUNI COMPREHENSIVE SCHOOL - Marks Management System';
  }, []);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  // ---------------- AUTH ----------------
  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (supabase && emailInput && passwordInput) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: emailInput,
        password: passwordInput,
      });
      if (error) {
        setAuthError(error.message);
        return;
      }
      if (data.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();
        if (profile) {
          setUser(profile as Profile);
          setActiveTab(profile.role === 'admin' ? 'dashboard' : 'enter_marks');
          return;
        }
      }
    }
    // Demo fallback lookup
    const found = teachers.find((t) => t.email.toLowerCase() === emailInput.trim().toLowerCase());
    if (found) {
      setUser(found);
      setActiveTab(found.role === 'admin' ? 'dashboard' : 'enter_marks');
    } else {
      setAuthError('User not found. Use Demo Admin / Demo Teacher buttons below, or connect Supabase.');
    }
  };

  const quickDemoLogin = (role: Role) => {
    const demoUser = role === 'admin' ? teachers[0] : teachers[1];
    setUser(demoUser);
    setActiveTab(role === 'admin' ? 'dashboard' : 'enter_marks');
  };

  // ---------------- ACTIONS ----------------
  const addStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.full_name || !newStudent.admission_number) return;
    setStudents((prev) => [{ id: `st_${Date.now()}`, ...newStudent }, ...prev]);
    setNewStudent({ full_name: '', admission_number: '', class_id: newStudent.class_id, gender: 'Female' });
    notify('Student registered successfully.');
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\r?\n/).filter(Boolean);
      const added: Student[] = [];
      lines.slice(1).forEach((line, idx) => {
        const [adm, name, gender] = line.split(',').map((s) => s?.trim());
        if (adm && name) {
          added.push({
            id: `csv_${Date.now()}_${idx}`,
            admission_number: adm,
            full_name: name,
            class_id: selectedClassId,
            gender: gender || 'Female',
          });
        }
      });
      if (added.length > 0) {
        setStudents((prev) => [...added, ...prev]);
        notify(`Imported ${added.length} students into ${classes.find((c) => c.id === selectedClassId)?.name}.`);
      }
    };
    reader.readAsText(file);
  };

  const addTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeacher.full_name || !newTeacher.email) return;
    setTeachers((prev) => [
      ...prev,
      { id: `t_${Date.now()}`, full_name: newTeacher.full_name, email: newTeacher.email, role: 'teacher' },
    ]);
    setNewTeacher({ full_name: '', email: '' });
    notify('Teacher registered.');
  };

  const assignTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    const exists = assignments.some(
      (a) =>
        a.teacher_id === newAssign.teacher_id &&
        a.class_id === newAssign.class_id &&
        a.subject_id === newAssign.subject_id
    );
    if (exists) {
      notify('Assignment already exists.');
      return;
    }
    setAssignments((prev) => [...prev, { id: `a_${Date.now()}`, ...newAssign }]);
    notify('Teacher assigned to class and subject.');
  };

  const saveMarks = (status: MarkStatus) => {
    const classStudents = students.filter((s) => s.class_id === selectedClassId);
    const updated = [...marks];
    let savedCount = 0;

    for (const st of classStudents) {
      const raw = draftScores[st.id];
      if (raw === undefined || raw === '') continue;
      const num = Number(raw);
      if (Number.isNaN(num) || num < 0 || num > 100) {
        notify(`Invalid mark for ${st.full_name}. Enter 0–100.`);
        return;
      }
      const existingIdx = updated.findIndex(
        (m) =>
          m.student_id === st.id &&
          m.subject_id === selectedSubjectId &&
          m.term === selectedTerm &&
          m.academic_year === selectedYear &&
          m.exam_name === selectedExam
      );
      if (existingIdx >= 0) {
        if (updated[existingIdx].status === 'approved' && user?.role === 'teacher') continue;
        updated[existingIdx] = { ...updated[existingIdx], score: num, status };
      } else {
        updated.push({
          id: `m_${Date.now()}_${st.id}`,
          student_id: st.id,
          class_id: selectedClassId,
          subject_id: selectedSubjectId,
          term: selectedTerm,
          academic_year: selectedYear,
          exam_name: selectedExam,
          score: num,
          status,
        });
      }
      savedCount++;
    }
    setMarks(updated);
    notify(status === 'submitted' ? `Submitted ${savedCount} marks to Administrator.` : `Saved ${savedCount} marks as draft.`);
  };

  const approveMark = (id: string) => {
    setMarks((prev) => prev.map((m) => (m.id === id ? { ...m, status: 'approved' } : m)));
    notify('Mark approved.');
  };

  const exportMarksCSV = () => {
    const rows = [
      ['Admission No', 'Student Name', 'Class', 'Subject', 'Term', 'Year', 'Exam', 'Score', 'Grade', 'Status'],
    ];
    marks.forEach((m) => {
      const st = students.find((s) => s.id === m.student_id);
      const cl = classes.find((c) => c.id === m.class_id);
      const sb = subjects.find((s) => s.id === m.subject_id);
      rows.push([
        st?.admission_number || '',
        st?.full_name || '',
        cl?.name || '',
        sb?.name || '',
        m.term,
        m.academic_year,
        m.exam_name,
        String(m.score),
        getCBCGrade(m.score).code,
        m.status,
      ]);
    });
    const csv = rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `KISEUNI_COMPREHENSIVE_SCHOOL_Marks_${selectedYear}_${selectedTerm.replace(' ', '_')}.csv`;
    a.click();
  };

  // ---------------- LOGIN SCREEN ----------------
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-sky-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="bg-blue-900 p-6 text-white text-center">
            <div className="w-14 h-14 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3">
              <School className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-wide">KISEUNI COMPREHENSIVE SCHOOL</h1>
            <p className="text-blue-200 text-sm mt-1">Primary & Junior Secondary School Marks Portal</p>
          </div>
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {authError && (
              <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm border border-rose-200">{authError}</div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="admin@kiseuni.ac.ke"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-600 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-700 hover:bg-blue-800 text-white font-semibold rounded-lg transition"
            >
              Sign In
            </button>

            <div className="pt-3 border-t border-slate-200">
              <p className="text-xs text-slate-500 text-center mb-2">Quick Demo Access</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => quickDemoLogin('admin')}
                  className="py-2 px-3 text-sm font-medium bg-blue-50 text-blue-800 hover:bg-blue-100 rounded-lg border border-blue-200"
                >
                  Demo Admin
                </button>
                <button
                  type="button"
                  onClick={() => quickDemoLogin('teacher')}
                  className="py-2 px-3 text-sm font-medium bg-sky-50 text-sky-800 hover:bg-sky-100 rounded-lg border border-sky-200"
                >
                  Demo Teacher
                </button>
              </div>
            </div>
          </form>
          <div className="bg-slate-50 px-6 py-3 text-center text-xs text-slate-500 border-t">
            © {new Date().getFullYear()} Kiseuni Comprehensive School
          </div>
        </div>
      </div>
    );
  }

  // ---------------- DASHBOARD DATA ----------------
  const isAdmin = user.role === 'admin';
  const assignedForTeacher = assignments.filter((a) => a.teacher_id === user.id);
  const teacherClassIds = Array.from(new Set(assignedForTeacher.map((a) => a.class_id)));
  const visibleClasses = isAdmin ? classes : classes.filter((c) => teacherClassIds.includes(c.id));
  const currentClassStudents = students.filter(
    (s) =>
      s.class_id === selectedClassId &&
      s.full_name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const pendingMarks = marks.filter((m) => m.status === 'submitted');
  const avgScore = marks.length ? (marks.reduce((a, b) => a + b.score, 0) / marks.length).toFixed(1) : '0.0';

  const reportStudent = students.find((s) => s.id === reportStudentId) || students[0];
  const reportStudentClass = classes.find((c) => c.id === reportStudent?.class_id);
  const reportSubjectIds = reportStudent ? CLASS_SUBJECT_MAP[reportStudent.class_id] || [] : [];
  const reportMarks = reportSubjectIds.map((subId) => {
    const sub = subjects.find((s) => s.id === subId);
    const rec = marks.find(
      (m) =>
        m.student_id === reportStudent?.id &&
        m.subject_id === subId &&
        m.term === selectedTerm &&
        m.academic_year === selectedYear &&
        m.exam_name === selectedExam
    );
    return { subject: sub?.name || subId, code: sub?.code || '', score: rec?.score ?? null };
  });
  const validReportScores = reportMarks.filter((r) => r.score !== null).map((r) => r.score as number);
  const reportTotal = validReportScores.reduce((a, b) => a + b, 0);
  const reportAvg = validReportScores.length ? (reportTotal / validReportScores.length).toFixed(1) : '0.0';

  const navItems = isAdmin
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: School },
        { id: 'students', label: 'Students', icon: Us
