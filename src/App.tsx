import React, { useState, useMemo, useEffect } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  School, Users, BookOpen, ClipboardCheck, Printer, LogOut,
  Plus, CheckCircle2, Clock, FileSpreadsheet, Search, Database,
  Save, Send, ShieldCheck, Menu, X, Upload,
} from 'lucide-react';

type Role = 'admin' | 'teacher';
type MarkStatus = 'draft' | 'submitted' | 'approved';

interface Profile { id: string; full_name: string; email: string; role: Role; }
interface SchoolClass { id: string; name: string; grade: number; level: 'Lower Primary' | 'Upper Primary' | 'JSS'; }
interface Subject { id: string; name: string; code: string; }
interface Student { id: string; admission_number: string; full_name: string; class_id: string; gender: string; }
interface TeacherAssignment { id: string; teacher_id: string; class_id: string; subject_id: string; }
interface MarkRecord {
  id: string; student_id: string; class_id: string; subject_id: string;
  term: string; academic_year: string; exam_name: string; score: number; status: MarkStatus;
}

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

function getCBCGrade(score: number) {
  if (score >= 80) return { code: 'EE', label: 'Exceeding Expectation', color: 'bg-emerald-100 text-emerald-800' };
  if (score >= 65) return { code: 'ME', label: 'Meeting Expectation', color: 'bg-blue-100 text-blue-800' };
  if (score >= 50) return { code: 'AE', label: 'Approaching Expectation', color: 'bg-amber-100 text-amber-800' };
  return { code: 'BE', label: 'Below Expectation', color: 'bg-rose-100 text-rose-800' };
}
export default function App() {
  const [sbUrl, setSbUrl] = useState(() => (import.meta as any).env?.VITE_SUPABASE_URL || localStorage.getItem('kcs_sb_url') || '');
  const [sbKey, setSbKey] = useState(() => (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || localStorage.getItem('kcs_sb_key') || '');
  const [showSbModal, setShowSbModal] = useState(false);

  const supabase: SupabaseClient | null = useMemo(() => {
    if (!sbUrl || !sbKey) return null;
    try { return createClient(sbUrl, sbKey); } catch { return null; }
  }, [sbUrl, sbKey]);

  const [user, setUser] = useState<Profile | null>(null);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [classes] = useState(INITIAL_CLASSES);
  const [subjects] = useState(INITIAL_SUBJECTS);
  const [teachers, setTeachers] = useState(INITIAL_TEACHERS);
  const [students, setStudents] = useState(INITIAL_STUDENTS);
  const [assignments, setAssignments] = useState(INITIAL_ASSIGNMENTS);
  const [marks, setMarks] = useState(INITIAL_MARKS);

  const [selectedClassId, setSelectedClassId] = useState('c7');
  const [selectedSubjectId, setSelectedSubjectId] = useState('s_math');
  const [selectedTerm, setSelectedTerm] = useState('Term 1');
  const [selectedYear] = useState('2026');
  const [selectedExam, setSelectedExam] = useState('Mid-Term');
  const [searchQuery, setSearchQuery] = useState('');
  const [draftScores, setDraftScores] = useState<Record<string, string>>({});
  const [toast, setToast] = useState<string | null>(null);

  const [newStudent, setNewStudent] = useState({ full_name: '', admission_number: '', class_id: 'c7', gender: 'Female' });
  const [newTeacher, setNewTeacher] = useState({ full_name: '', email: '' });
  const [newAssign, setNewAssign] = useState({ teacher_id: 't1', class_id: 'c7', subject_id: 's_eng' });
  const [reportStudentId, setReportStudentId] = useState('st1');

  useEffect(() => { document.title = 'KISEUNI COMPREHENSIVE SCHOOL - Marks Management System'; }, []);
  const notify = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault(); setAuthError('');
    if (supabase && emailInput && passwordInput) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: emailInput, password: passwordInput });
      if (error) { setAuthError(error.message); return; }
      if (data.user) {
        const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
        if (profile) { setUser(profile as Profile); setActiveTab(profile.role === 'admin' ? 'dashboard' : 'enter_marks'); return; }
      }
    }
    const found = teachers.find((t) => t.email.toLowerCase() === emailInput.trim().toLowerCase());
    if (found) { setUser(found); setActiveTab(found.role === 'admin' ? 'dashboard' : 'enter_marks'); }
    else setAuthError('User not found. Use Demo Admin / Demo Teacher or connect Supabase.');
  };

  const addStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudent.full_name || !newStudent.admission_number) return;
    setStudents((prev) => [{ id: `st_${Date.now()}`, ...newStudent }, ...prev]);
    setNewStudent({ full_name: '', admission_number: '', class_id: newStudent.class_id, gender: 'Female' });
    notify('Student registered.');
  };

  const handleCSVUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const lines = String(reader.result || '').split(/\r?\n/).filter(Boolean);
      const added = lines.slice(1).map((line, idx) => {
        const [adm, name, gender] = line.split(',').map((s) => s?.trim());
        return adm && name ? { id: `csv_${Date.now()}_${idx}`, admission_number: adm, full_name: name, class_id: selectedClassId, gender: gender || 'Female' } : null;
      }).filter(Boolean) as Student[];
      if (added.length) { setStudents((prev) => [...added, ...prev]); notify(`Imported ${added.length} students.`); }
    };
    reader.readAsText(file);
  };

  const addTeacher = (e: React.FormEvent) => {
    e.preventDefault(); if (!newTeacher.full_name || !newTeacher.email) return;
    setTeachers((prev) => [...prev, { id: `t_${Date.now()}`, ...newTeacher, role: 'teacher' }]);
    setNewTeacher({ full_name: '', email: '' }); notify('Teacher registered.');
  };

  const assignTeacher = (e: React.FormEvent) => {
    e.preventDefault();
    if (assignments.some((a) => a.teacher_id === newAssign.teacher_id && a.class_id === newAssign.class_id && a.subject_id === newAssign.subject_id)) {
      notify('Assignment already exists.'); return;
    }
    setAssignments((prev) => [...prev, { id: `a_${Date.now()}`, ...newAssign }]); notify('Teacher assigned.');
  };

  const saveMarks = (status: MarkStatus) => {
    const updated = [...marks]; let saved = 0;
    for (const st of students.filter((s) => s.class_id === selectedClassId)) {
      const raw = draftScores[st.id]; if (raw === undefined || raw === '') continue;
      const num = Number(raw);
      if (Number.isNaN(num) || num < 0 || num > 100) { notify(`Invalid mark for ${st.full_name}.`); return; }
      const idx = updated.findIndex((m) => m.student_id === st.id && m.subject_id === selectedSubjectId && m.term === selectedTerm && m.academic_year === selectedYear && m.exam_name === selectedExam);
      if (idx >= 0) { if (updated[idx].status !== 'approved' || user?.role === 'admin') updated[idx] = { ...updated[idx], score: num, status }; }
      else updated.push({ id: `m_${Date.now()}_${st.id}`, student_id: st.id, class_id: selectedClassId, subject_id: selectedSubjectId, term: selectedTerm, academic_year: selectedYear, exam_name: selectedExam, score: num, status });
      saved++;
    }
    setMarks(updated); notify(status === 'submitted' ? `Submitted ${saved} marks.` : `Saved ${saved} drafts.`);
  };

  const exportMarksCSV = () => {
    const rows = [['Adm No', 'Name', 'Class', 'Subject', 'Term', 'Year', 'Exam', 'Score', 'Grade', 'Status']];
    marks.forEach((m) => rows.push([
      students.find((s) => s.id === m.student_id)?.admission_number || '',
      students.find((s) => s.id === m.student_id)?.full_name || '',
      classes.find((c) => c.id === m.class_id)?.name || '',
      subjects.find((s) => s.id === m.subject_id)?.name || '',
      m.term, m.academic_year, m.exam_name, String(m.score), getCBCGrade(m.score).code, m.status,
    ]));
    const blob = new Blob([rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
    a.download = `KISEUNI_COMPREHENSIVE_SCHOOL_Marks_${selectedYear}.csv`; a.click();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-sky-700 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
          <div className="bg-blue-900 p-6 text-white text-center">
            <School className="w-10 h-10 mx-auto mb-2" />
            <h1 className="text-xl font-bold">KISEUNI COMPREHENSIVE SCHOOL</h1>
            <p className="text-blue-200 text-sm">Primary & Junior Secondary School Marks Portal</p>
          </div>
          <form onSubmit={handleLogin} className="p-6 space-y-4">
            {authError && <div className="p-3 rounded-lg bg-rose-50 text-rose-700 text-sm">{authError}</div>}
            <input type="email" required value={emailInput} onChange={(e) => setEmailInput(e.target.value)} placeholder="admin@kiseuni.ac.ke" className="w-full px-3 py-2.5 border rounded-lg" />
            <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} placeholder="Password" className="w-full px-3 py-2.5 border rounded-lg" />
            <button type="submit" className="w-full py-2.5 bg-blue-700 text-white font-semibold rounded-lg">Sign In</button>
            <div className="grid grid-cols-2 gap-2 pt-2">
              <button type="button" onClick={() => { setUser(teachers[0]); setActiveTab('dashboard'); }} className="py-2 bg-blue-50 text-blue-800 rounded-lg text-sm font-medium">Demo Admin</button>
              <button type="button" onClick={() => { setUser(teachers[1]); setActiveTab('enter_marks'); }} className="py-2 bg-sky-50 text-sky-800 rounded-lg text-sm font-medium">Demo Teacher</button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const isAdmin = user.role === 'admin';
  const visibleClasses = isAdmin ? classes : classes.filter((c) => assignments.some((a) => a.teacher_id === user.id && a.class_id === c.id));
  const pendingMarks = marks.filter((m) => m.status === 'submitted');
  const avgScore = marks.length ? (marks.reduce((a, b) => a + b.score, 0) / marks.length).toFixed(1) : '0.0';
  const reportStudent = students.find((s) => s.id === reportStudentId) || students[0];
  const reportClass = classes.find((c) => c.id === reportStudent?.class_id);
  const reportRows = (CLASS_SUBJECT_MAP[reportStudent?.class_id || ''] || []).map((subId) => {
    const rec = marks.find((m) => m.student_id === reportStudent?.id && m.subject_id === subId && m.term === selectedTerm && m.academic_year === selectedYear && m.exam_name === selectedExam);
    return { code: subId, subject: subjects.find((s) => s.id === subId)?.name || subId, score: rec?.score ?? null };
  });
  const validScores = reportRows.map((r) => r.score).filter((n): n is number => n !== null);
  const reportTotal = validScores.reduce((a, b) => a + b, 0);
  const reportAvg = validScores.length ? (reportTotal / validScores.length).toFixed(1) : '0.0';

  const navItems = isAdmin
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: School },
        { id: 'students', label: 'Students', icon: Users },
        { id: 'teachers', label: 'Teachers', icon: BookOpen },
        { id: 'approvals', label: `Approve (${pendingMarks.length})`, icon: ClipboardCheck },
        { id: 'reports', label: 'Report Cards', icon: Printer },
      ]
    : [
        { id: 'enter_marks', label: 'Enter Marks', icon: ClipboardCheck },
        { id: 'reports', label: 'Report Cards', icon: FileSpreadsheet },
      ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {toast && <div className="fixed bottom-4 right-4 z-50 bg-blue-900 text-white px-4 py-3 rounded-xl shadow-lg text-sm no-print">{toast}</div>}
      <div className="md:hidden bg-blue-900 text-white p-4 flex justify-between items-center no-print">
        <span className="font-bold text-sm">KISEUNI COMPREHENSIVE SCHOOL</span>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>{mobileMenuOpen ? <X /> : <Menu />}</button>
      </div>
      <aside className={`${mobileMenuOpen ? 'block' : 'hidden'} md:flex md:flex-col w-full md:w-64 bg-blue-900 text-white shrink-0 no-print`}>
        <div className="p-5 border-b border-blue-800 font-bold text-sm">KISEUNI COMPREHENSIVE</div>
        <nav className="p-3 space-y-1 flex-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => { setActiveTab(item.id); setMobileMenuOpen(false); }} className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm ${activeTab === item.id ? 'bg-blue-700' : 'hover:bg-blue-800'}`}>
                <Icon className="w-4 h-4" />{item.label}
              </button>
            );
          })}
          {isAdmin && <button onClick={() => setShowSbModal(true)} className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-blue-800 mt-4"><Database className="w-4 h-4" />Supabase Settings</button>}
        </nav>
        <div className="p-4 border-t border-blue-800 text-xs">
          <div className="font-semibold">{user.full_name}</div>
          <button onClick={() => setUser(null)} className="mt-2 w-full py-2 bg-blue-800 rounded-lg flex items-center justify-center gap-2"><LogOut className="w-4 h-4" />Sign Out</button>
        </div>
      </aside>

      <main className="flex-1 p-4 md:p-6 overflow-x-hidden space-y-6">
        {activeTab === 'dashboard' && isAdmin && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border"><div className="text-xs text-slate-500">Students</div><div className="text-2xl font-bold text-blue-900">{students.length}</div></div>
            <div className="bg-white p-4 rounded-xl border"><div className="text-xs text-slate-500">Teachers</div><div className="text-2xl font-bold text-blue-900">{teachers.filter((t) => t.role === 'teacher').length}</div></div>
            <div className="bg-white p-4 rounded-xl border"><div className="text-xs text-slate-500">Pending</div><div className="text-2xl font-bold text-amber-600">{pendingMarks.length}</div></div>
            <div className="bg-white p-4 rounded-xl border"><div className="text-xs text-slate-500">Mean</div><div className="text-2xl font-bold text-emerald-700">{avgScore}%</div></div>
          </div>
        )}

        {activeTab === 'students' && isAdmin && (
          <div className="space-y-4">
            <div className="grid md:grid-cols-2 gap-4">
              <form onSubmit={addStudent} className="bg-white p-4 rounded-xl border space-y-2">
                <div className="font-bold flex items-center gap-2"><Plus className="w-4 h-4" />Register Student</div>
                <input required placeholder="Full Name" value={newStudent.full_name} onChange={(e) => setNewStudent({ ...newStudent, full_name: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
                <input required placeholder="Admission No" value={newStudent.admission_number} onChange={(e) => setNewStudent({ ...newStudent, admission_number: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
                <select value={newStudent.class_id} onChange={(e) => setNewStudent({ ...newStudent, class_id: e.target.value })} className="w-full p-2 border rounded-lg text-sm">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <button className="w-full py-2 bg-blue-700 text-white rounded-lg text-sm font-semibold">Add Student</button>
              </form>
              <div className="bg-white p-4 rounded-xl border space-y-2">
                <div className="font-bold flex items-center gap-2"><Upload className="w-4 h-4" />CSV Import</div>
                <select value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} className="w-full p-2 border rounded-lg text-sm">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
                <input type="file" accept=".csv" onChange={handleCSVUpload} className="text-sm" />
              </div>
            </div>
            <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-100"><tr><th className="p-3 text-left">Adm</th><th className="p-3 text-left">Name</th><th className="p-3 text-left">Class</th></tr></thead><tbody>{students.map((s) => <tr key={s.id} className="border-t"><td className="p-3">{s.admission_number}</td><td className="p-3">{s.full_name}</td><td className="p-3">{classes.find((c) => c.id === s.class_id)?.name}</td></tr>)}</tbody></table></div>
          </div>
        )}

        {activeTab === 'teachers' && isAdmin && (
          <div className="grid md:grid-cols-2 gap-4">
            <form onSubmit={addTeacher} className="bg-white p-4 rounded-xl border space-y-2">
              <div className="font-bold">Register Teacher</div>
              <input required placeholder="Full Name" value={newTeacher.full_name} onChange={(e) => setNewTeacher({ ...newTeacher, full_name: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
              <input required type="email" placeholder="Email" value={newTeacher.email} onChange={(e) => setNewTeacher({ ...newTeacher, email: e.target.value })} className="w-full p-2 border rounded-lg text-sm" />
              <button className="w-full py-2 bg-blue-700 text-white rounded-lg text-sm font-semibold">Add Teacher</button>
            </form>
            <form onSubmit={assignTeacher} className="bg-white p-4 rounded-xl border space-y-2">
              <div className="font-bold">Assign Class & Subject</div>
              <select value={newAssign.teacher_id} onChange={(e) => setNewAssign({ ...newAssign, teacher_id: e.target.value })} className="w-full p-2 border rounded-lg text-sm">{teachers.filter((t) => t.role === 'teacher').map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}</select>
              <select value={newAssign.class_id} onChange={(e) => setNewAssign({ ...newAssign, class_id: e.target.value })} className="w-full p-2 border rounded-lg text-sm">{classes.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select value={newAssign.subject_id} onChange={(e) => setNewAssign({ ...newAssign, subject_id: e.target.value })} className="w-full p-2 border rounded-lg text-sm">{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <button className="w-full py-2 bg-emerald-700 text-white rounded-lg text-sm font-semibold">Assign</button>
            </form>
          </div>
        )}

        {activeTab === 'approvals' && isAdmin && (
          <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm"><thead className="bg-slate-100"><tr><th className="p-3 text-left">Student</th><th className="p-3 text-left">Subject</th><th className="p-3">Score</th><th className="p-3">Status</th><th className="p-3">Action</th></tr></thead><tbody>{marks.map((m) => <tr key={m.id} className="border-t"><td className="p-3">{students.find((s) => s.id === m.student_id)?.full_name}</td><td className="p-3">{subjects.find((s) => s.id === m.subject_id)?.name}</td><td className="p-3 text-center font-bold">{m.score}%</td><td className="p-3 text-center capitalize">{m.status}</td><td className="p-3 text-center">{m.status !== 'approved' && <button onClick={() => setMarks((prev) => prev.map((x) => x.id === m.id ? { ...x, status: 'approved' } : x))} className="px-3 py-1 bg-blue-700 text-white rounded text-xs">Approve</button>}</td></tr>)}</tbody></table></div>
        )}

        {activeTab === 'enter_marks' && !isAdmin && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl border grid grid-cols-2 md:grid-cols-4 gap-2">
              <select value={selectedClassId} onChange={(e) => setSelectedClassId(e.target.value)} className="p-2 border rounded-lg text-sm">{visibleClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
              <select value={selectedSubjectId} onChange={(e) => setSelectedSubjectId(e.target.value)} className="p-2 border rounded-lg text-sm">{subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <select value={selectedTerm} onChange={(e) => setSelectedTerm(e.target.value)} className="p-2 border rounded-lg text-sm"><option>Term 1</option><option>Term 2</option><option>Term 3</option></select>
              <div className="relative"><Search className="w-4 h-4 absolute left-2.5 top-2.5 text-slate-400" /><input placeholder="Search" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full pl-8 p-2 border rounded-lg text-sm" /></div>
            </div>
            <div className="bg-white rounded-xl border overflow-x-auto"><table cla
