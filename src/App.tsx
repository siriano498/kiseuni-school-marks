import React, { useEffect, useMemo, useState } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import {
  School,
  Users,
  ClipboardCheck,
  Printer,
  LogOut,
  FileSpreadsheet,
  Database,
  Save,
  Send,
  X,
} from 'lucide-react';

type Role = 'admin' | 'teacher';
type MarkStatus = 'draft' | 'submitted' | 'approved';

interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: Role;
}

interface Student {
  id: string;
  adm: string;
  name: string;
  grade: string;
}

interface Mark {
  id: string;
  studentId: string;
  subject: string;
  term: string;
  score: number;
  status: MarkStatus;
}

const DEMO_USERS: UserProfile[] = [
  { id: 'u1', name: 'Dr. Grace Mwangi', email: 'admin@kiseuni.ac.ke', role: 'admin' },
  { id: 'u2', name: 'Mr. Brian Otieno', email: 'b.otieno@kiseuni.ac.ke', role: 'teacher' },
];

const INITIAL_STUDENTS: Student[] = [
  { id: 's1', adm: 'KCS/2026/001', name: 'Amina Hassan', grade: 'Grade 7' },
  { id: 's2', adm: 'KCS/2026/002', name: 'Kelvin Kamau', grade: 'Grade 7' },
  { id: 's3', adm: 'KCS/2026/003', name: 'Mercy Chebet', grade: 'Grade 4' },
];

const SUBJECTS_BY_GRADE: Record<string, string[]> = {
  'Grade 1': ['English', 'Mathematics', 'Kiswahili', 'Environmental Science', 'CRE'],
  'Grade 4': [
    'Mathematics',
    'English',
    'Kiswahili',
    'Science and Technology',
    'Creative Arts',
    'Social Studies',
    'Agriculture',
    'CRE',
  ],
  'Grade 7': [
    'Mathematics',
    'Kiswahili',
    'English',
    'Integrated Science',
    'Agriculture',
    'Creative Arts',
    'Pre-Technical Studies',
    'CRE',
  ],
};

function getCBCGrade(score: number): string {
  if (score >= 80) return 'EE';
  if (score >= 65) return 'ME';
  if (score >= 50) return 'AE';
  return 'BE';
}
export function App() {
  const [sbUrl, setSbUrl] = useState(
    () =>
      (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_URL ||
      localStorage.getItem('kcs_sb_url') ||
      ''
  );
  const [sbKey, setSbKey] = useState(
    () =>
      (import.meta as unknown as { env?: Record<string, string> }).env?.VITE_SUPABASE_ANON_KEY ||
      localStorage.getItem('kcs_sb_key') ||
      ''
  );
  const [showDbModal, setShowDbModal] = useState(false);

  const supabase: SupabaseClient | null = useMemo(() => {
    if (!sbUrl || !sbKey) return null;
    try {
      return createClient(sbUrl, sbKey);
    } catch {
      return null;
    }
  }, [sbUrl, sbKey]);

  const [user, setUser] = useState<UserProfile | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'admin' | 'marks' | 'reports'>('admin');

  const [students, setStudents] = useState<Student[]>(INITIAL_STUDENTS);
  const [marks, setMarks] = useState<Mark[]>([
    { id: 'm1', studentId: 's1', subject: 'Mathematics', term: 'Term 1', score: 82, status: 'submitted' },
  ]);

  const [grade, setGrade] = useState('Grade 7');
  const [subject, setSubject] = useState('Mathematics');
  const [term, setTerm] = useState('Term 1');
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [newAdm, setNewAdm] = useState('');
  const [newName, setNewName] = useState('');
  const [reportStudentId, setReportStudentId] = useState('s1');

  useEffect(() => {
    document.title = 'KISEUNI COMPREHENSIVE SCHOOL - Marks Management System';
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (supabase && password) {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password });
      if (authErr) {
        setError(authErr.message);
        return;
      }
      if (data.user) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('id,full_name,email,role')
          .eq('id', data.user.id)
          .single();
        const role: Role = prof?.role === 'admin' ? 'admin' : 'teacher';
        setUser({
          id: data.user.id,
          name: prof?.full_name || data.user.email || 'User',
          email: data.user.email || email,
          role,
        });
        setTab(role === 'admin' ? 'admin' : 'marks');
        return;
      }
    }

    const found = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (found) {
      setUser(found);
      setTab(found.role === 'admin' ? 'admin' : 'marks');
    } else {
      setError('Use Demo Admin/Teacher or sign in with Supabase.');
    }
  };

  const handleSaveMarks = (status: MarkStatus) => {
    const classStudents = students.filter((s) => s.grade === grade);
    const next = [...marks];

    for (const s of classStudents) {
      const raw = drafts[s.id];
      if (raw === undefined || raw === '') continue;
      const score = Number(raw);
      if (Number.isNaN(score) || score < 0 || score > 100) {
        setError(`Mark for ${s.name} must be between 0 and 100.`);
        return;
      }
      const existingIndex = next.findIndex(
        (m) => m.studentId === s.id && m.subject === subject && m.term === term
      );
      if (existingIndex >= 0) {
        next[existingIndex] = { ...next[existingIndex], score, status };
      } else {
        next.push({
          id: `${Date.now()}_${s.id}`,
          studentId: s.id,
          subject,
          term,
          score,
          status,
        });
      }
    }

    setMarks(next);
    setError('');
  };

  const handleExportCsv = () => {
    const lines = ['Adm,Student,Grade,Subject,Term,Score,GradeCode,Status'];
    marks.forEach((m) => {
      const s = students.find((x) => x.id === m.studentId);
      if (s) {
        lines.push(
          `${s.adm},"${s.name}",${s.grade},"${m.subject}",${m.term},${m.score},${getCBCGrade(m.score)},${m.status}`
        );
      }
    });
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'KISEUNI_COMPREHENSIVE_SCHOOL_marks.csv';
    link.click();
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-blue-950 flex items-center justify-center p-4">
        <form onSubmit={handleLogin} className="bg-white rounded-2xl p-6 w-full max-w-sm space-y-3 shadow-xl">
          <div className="flex items-center gap-2 text-blue-900 font-bold">
            <School className="w-6 h-6" /> KISEUNI COMPREHENSIVE SCHOOL
          </div>
          {error && <div className="text-xs text-rose-700 bg-rose-50 p-2 rounded">{error}</div>}
          <input
            className="w-full border rounded-lg p-2.5 text-sm"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            className="w-full border rounded-lg p-2.5 text-sm"
            type="password"
            placeholder="Password (optional for demo)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button className="w-full bg-blue-700 text-white py-2.5 rounded-lg text-sm font-semibold">
            Sign In
          </button>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                setUser(DEMO_USERS[0]);
                setTab('admin');
              }}
              className="border rounded-lg py-2 text-xs font-semibold text-blue-900"
            >
              Demo Admin
            </button>
            <button
              type="button"
              onClick={() => {
                setUser(DEMO_USERS[1]);
                setTab('marks');
              }}
              className="border rounded-lg py-2 text-xs font-semibold text-blue-900"
            >
              Demo Teacher
            </button>
          </div>
        </form>
      </div>
    );
  }
    const subjects = SUBJECTS_BY_GRADE[grade] || SUBJECTS_BY_GRADE['Grade 7'];
  const reportStudent = students.find((s) => s.id === reportStudentId) || students[0];
  const reportMarks = marks.filter((m) => m.studentId === reportStudent.id && m.term === term);
  const totalScore = reportMarks.reduce((sum, m) => sum + m.score, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-blue-900 text-white px-4 py-3 flex flex-wrap items-center justify-between gap-2 no-print">
        <div className="font-bold text-sm flex items-center gap-2">
          <School className="w-5 h-5" /> KISEUNI COMPREHENSIVE SCHOOL
        </div>
        <div className="flex items-center gap-2 text-xs">
          {user.role === 'admin' && (
            <button onClick={() => setTab('admin')} className="px-3 py-1.5 rounded bg-blue-800 flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Admin
            </button>
          )}
          <button onClick={() => setTab('marks')} className="px-3 py-1.5 rounded bg-blue-800 flex items-center gap-1">
            <ClipboardCheck className="w-3.5 h-3.5" /> Marks
          </button>
          <button onClick={() => setTab('reports')} className="px-3 py-1.5 rounded bg-blue-800 flex items-center gap-1">
            <Printer className="w-3.5 h-3.5" /> Reports
          </button>
          {user.role === 'admin' && (
            <button onClick={() => setShowDbModal(true)} className="px-3 py-1.5 rounded bg-blue-800 flex items-center gap-1">
              <Database className="w-3.5 h-3.5" /> DB
            </button>
          )}
          <button onClick={() => setUser(null)} className="px-3 py-1.5 rounded bg-blue-700 flex items-center gap-1">
            <LogOut className="w-3.5 h-3.5" /> Exit
          </button>
        </div>
      </header>

      <main className="max-w-5xl mx-auto p-4 space-y-4">
        {error && (
          <div className="text-sm text-rose-700 bg-rose-50 border border-rose-200 p-3 rounded-xl no-print">
            {error}
          </div>
        )}

        {tab === 'admin' && user.role === 'admin' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white p-4 rounded-xl border">
                <div className="text-xs text-slate-500">Students</div>
                <div className="text-2xl font-bold text-blue-900">{students.length}</div>
              </div>
              <div className="bg-white p-4 rounded-xl border">
                <div className="text-xs text-slate-500">Pending</div>
                <div className="text-2xl font-bold text-amber-600">
                  {marks.filter((m) => m.status === 'submitted').length}
                </div>
              </div>
              <div className="bg-white p-4 rounded-xl border">
                <div className="text-xs text-slate-500">Approved</div>
                <div className="text-2xl font-bold text-emerald-700">
                  {marks.filter((m) => m.status === 'approved').length}
                </div>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newAdm || !newName) return;
                setStudents((prev) => [...prev, { id: `s_${Date.now()}`, adm: newAdm, name: newName, grade }]);
                setNewAdm('');
                setNewName('');
              }}
              className="bg-white p-4 rounded-xl border flex flex-wrap gap-2"
            >
              <input
                className="border rounded-lg px-3 py-2 text-sm"
                placeholder="Adm No"
                value={newAdm}
                onChange={(e) => setNewAdm(e.target.value)}
              />
              <input
                className="border rounded-lg px-3 py-2 text-sm flex-1"
                placeholder="Student Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
              />
              <select className="border rounded-lg px-3 py-2 text-sm" value={grade} onChange={(e) => setGrade(e.target.value)}>
                {Object.keys(SUBJECTS_BY_GRADE).map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <button className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold">Register</button>
            </form>

            <div className="bg-white rounded-xl border overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-2 text-left">Student</th>
                    <th className="p-2 text-left">Subject</th>
                    <th className="p-2">Score</th>
                    <th className="p-2">Status</th>
                    <th className="p-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {marks.map((m) => {
                    const s = students.find((x) => x.id === m.studentId);
                    return (
                      <tr key={m.id} className="border-t">
                        <td className="p-2">{s?.name}</td>
                        <td className="p-2">{m.subject}</td>
                        <td className="p-2 text-center">
                          {m.score} ({getCBCGrade(m.score)})
                        </td>
                        <td className="p-2 text-center">{m.status}</td>
                        <td className="p-2 text-center">
                          {m.status !== 'approved' && (
                            <button
                              onClick={() =>
                                setMarks((prev) =>
                                  prev.map((x) => (x.id === m.id ? { ...x, status: 'approved' } : x))
                                )
                              }
                              className="bg-emerald-700 text-white px-2.5 py-1 rounded text-xs"
                            >
                              Approve
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'marks' && (
          <div className="bg-white p-4 rounded-xl border space-y-3">
            <div className="flex flex-wrap gap-2">
              <select
                className="border rounded-lg px-3 py-2 text-sm"
                value={grade}
                onChange={(e) => {
                  setGrade(e.target.value);
                  setSubject((SUBJECTS_BY_GRADE[e.target.value] || ['Mathematics'])[0]);
                }}
              >
                {Object.keys(SUBJECTS_BY_GRADE).map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
              <select
                className="border rounded-lg px-3 py-2 text-sm"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
              >
                {subjects.map((sub) => (
                  <option key={sub}>{sub}</option>
                ))}
              </select>
              <select className="border rounded-lg px-3 py-2 text-sm" value={term} onChange={(e) => setTerm(e.target.value)}>
                <option>Term 1</option>
                <option>Term 2</option>
                <option>Term 3</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="p-2 text-left">Adm</th>
                    <th className="p-2 text-left">Name</th>
                    <th className="p-2">Score (/100)</th>
                    <th className="p-2">Code</th>
                  </tr>
                </thead>
                <tbody>
                  {students
                    .filter((s) => s.grade === grade)
                    .map((s) => {
                      const existing = marks.find(
                        (m) => m.studentId === s.id && m.subject === subject && m.term === term
                      );
                      const val = drafts[s.id] ?? (existing ? String(existing.score) : '');
                      return (
                        <tr key={s.id} className="border-t">
                          <td className="p-2">{s.adm}</td>
                          <td className="p-2">{s.name}</td>
                          <td className="p-2 text-center">
                            <input
                              type="number"
                              min={0}
                              max={100}
                              className="border rounded w-20 p-1 text-center"
                              value={val}
                              onChange={(e) => setDrafts((d) => ({ ...d, [s.id]: e.target.value }))}
                            />
                          </td>
                          <td className="p-2 text-center font-semibold">
                            {val !== '' ? getCBCGrade(Number(val)) : '-'}
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => handleSaveMarks('draft')}
                className="bg-slate-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1"
              >
                <Save className="w-4 h-4" /> Save Draft
              </button>
              <button
                onClick={() => handleSaveMarks('submitted')}
                className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1"
              >
                <Send className="w-4 h-4" /> Submit
              </button>
            </div>
          </div>
        )}
                {tab === 'reports' && (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2 no-print">
              <select
                className="border rounded-lg px-3 py-2 text-sm bg-white"
                value={reportStudentId}
                onChange={(e) => setReportStudentId(e.target.value)}
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.grade})
                  </option>
                ))}
              </select>
              <button
                onClick={() => window.print()}
                className="bg-blue-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1"
              >
                <Printer className="w-4 h-4" /> Print A4
              </button>
              <button
                onClick={handleExportCsv}
                className="bg-emerald-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-1"
              >
                <FileSpreadsheet className="w-4 h-4" /> CSV
              </button>
            </div>

            <div className="bg-white border rounded-xl p-6 space-y-3">
              <div className="text-center border-b pb-3">
                <h2 className="font-bold text-lg text-blue-900">KISEUNI COMPREHENSIVE SCHOOL</h2>
                <div className="text-xs text-slate-600">
                  {reportStudent.name} • {reportStudent.adm} • {reportStudent.grade} • {term}
                </div>
              </div>
              <table className="w-full text-sm">
                <tbody>
                  {reportMarks.map((m) => (
                    <tr key={m.id} className="border-t">
                      <td className="py-1.5">{m.subject}</td>
                      <td className="py-1.5 text-right font-semibold">
                        {m.score}/100 ({getCBCGrade(m.score)})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="text-right font-bold text-sm">
                Total: {totalScore} | Avg: {reportMarks.length ? (totalScore / reportMarks.length).toFixed(1) : '0.0'}
              </div>
            </div>
          </div>
        )}
      </main>

      {showDbModal && user.role === 'admin' && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 no-print">
          <div className="bg-white rounded-xl p-5 w-full max-w-sm space-y-2">
            <div className="flex justify-between font-bold text-sm">
              <span>Supabase Anon Config</span>
              <button onClick={() => setShowDbModal(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              className="w-full border rounded-lg p-2 text-sm"
              placeholder="Supabase URL"
              value={sbUrl}
              onChange={(e) => setSbUrl(e.target.value)}
            />
            <input
              className="w-full border rounded-lg p-2 text-sm"
              placeholder="Anon Key"
              value={sbKey}
              onChange={(e) => setSbKey(e.target.value)}
            />
            <button
              onClick={() => {
                localStorage.setItem('kcs_sb_url', sbUrl);
                localStorage.setItem('kcs_sb_key', sbKey);
                setShowDbModal(false);
              }}
              className="w-full bg-blue-700 text-white py-2 rounded-lg text-sm font-semibold"
            >
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
const COLORS = {
  primary: '#0B1F3A',
  secondary: '#123B65',
  blue: '#1565C0',
  button: '#1976D2',
  lightBlue: '#E3F2FD',
  background: '#F4F8FC',
  white: '#FFFFFF',
  text: '#17212F',
  muted: '#737B82',
  border: '#DCE5EF',
};

