import React, { useState, useMemo, useEffect } from 'react';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { School, Users, BookOpen, ClipboardCheck, Printer, LogOut, Plus, FileSpreadsheet, Search, Database, Save, Send, ShieldCheck, Menu, X, Upload } from 'lucide-react';

type Role = 'admin' | 'teacher';
type MarkStatus = 'draft' | 'submitted' | 'approved';
interface Profile { id: string; full_name: string; email: string; role: Role; }
interface SchoolClass { id: string; name: string; grade: number; level: string; }
interface Subject { id: string; name: string; code: string; }
interface Student { id: string; admission_number: string; full_name: string; class_id: string; gender: string; }
interface TeacherAssignment { id: string; teacher_id: string; class_id: string; subject_id: string; }
interface MarkRecord { id: string; student_id: string; class_id: string; subject_id: string; term: string; academic_year: string; exam_name: string; score: number; status: MarkStatus; }

const CLASSES: SchoolClass[] = [
  { id: 'c1', name: 'Grade 1', grade: 1, level: 'Lower Primary' }, { id: 'c2', name: 'Grade 2', grade: 2, level: 'Lower Primary' }, { id: 'c3', name: 'Grade 3', grade: 3, level: 'Lower Primary' },
  { id: 'c4', name: 'Grade 4', grade: 4, level: 'Upper Primary' }, { id: 'c5', name: 'Grade 5', grade: 5, level: 'Upper Primary' }, { id: 'c6', name: 'Grade 6', grade: 6, level: 'Upper Primary' },
  { id: 'c7', name: 'Grade 7', grade: 7, level: 'JSS' }, { id: 'c8', name: 'Grade 8', grade: 8, level: 'JSS' }, { id: 'c9', name: 'Grade 9', grade: 9, level: 'JSS' },
];
const SUBJECTS: Subject[] = [
  { id: 's_eng', name: 'English', code: 'ENG' }, { id: 's_math', name: 'Mathematics', code: 'MAT' }, { id: 's_kis', name: 'Kiswahili', code: 'KIS' },
  { id: 's_env', name: 'Environmental Science', code: 'ENV' }, { id: 's_cre', name: 'CRE', code: 'CRE' }, { id: 's_sci_tech', name: 'Science and Technology', code: 'SCI' },
  { id: 's_art', name: 'Creative Arts', code: 'ART' }, { id: 's_sst', name: 'Social Studies', code: 'SST' }, { id: 's_agri', name: 'Agriculture', code: 'AGR' },
  { id: 's_int_sci', name: 'Integrated Science', code: 'ISC' }, { id: 's_pre_tech', name: 'Pre-Technical Studies', code: 'PTS' },
];
const CLASS_SUBJECTS: Record<string, string[]> = {
  c1: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'], c2: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'], c3: ['s_eng', 's_math', 's_kis', 's_env', 's_cre'],
  c4: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'], c5: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'], c6: ['s_math', 's_eng', 's_kis', 's_sci_tech', 's_art', 's_sst', 's_agri', 's_cre'],
  c7: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'], c8: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'], c9: ['s_math', 's_kis', 's_eng', 's_int_sci', 's_agri', 's_art', 's_pre_tech', 's_cre'],
};
const USERS: Profile[] = [
  { id: 'admin1', full_name: 'Dr. Grace Mwangi (Headteacher)', email: 'admin@kiseuni.ac.ke', role: 'admin' },
  { id: 't1', full_name: 'Mr. Brian Otieno', email: 'b.otieno@kiseuni.ac.ke', role: 'teacher' },
];
const INIT_STUDENTS: Student[] = [
  { id: 'st1', admission_number: 'KCS/2026/001', full_name: 'Amina Hassan', class_id: 'c7', gender: 'Female' },
  { id: 'st2', admission_number: 'KCS/2026/002', full_name: 'Kelvin Kamau', class_id: 'c7', gender: 'Male' },
  { id: 'st3', admission_number: 'KCS/2026/003', full_name: 'Mercy Chebet', class_id: 'c7', gender: 'Female' },
];
const INIT_ASSIGN: TeacherAssignment[] = [{ id: 'a1', teacher_id: 't1', class_id: 'c7', subject_id: 's_math' }, { id: 'a2', teacher_id: 't1', class_id: 'c7', subject_id: 's_int_sci' }];
const INIT_MARKS: MarkRecord[] = [{ id: 'm1', student_id: 'st1', class_id: 'c7', subject_id: 's_math', term: 'Term 1', academic_year: '2026', exam_name: 'Mid-Term', score: 86, status: 'approved' }];
const gradeOf = (n: number) => n >= 80 ? 'EE' : n >= 65 ? 'ME' : n >= 50 ? 'AE' : 'BE';
export default function App() {
  const [sbUrl, setSbUrl] = useState(() => (import.meta as any).env?.VITE_SUPABASE_URL || localStorage.getItem('kcs_sb_url') || '');
  const [sbKey, setSbKey] = useState(() => (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || localStorage.getItem('kcs_sb_key') || '');
  const [showSb, setShowSb] = useState(false);
  const supabase: SupabaseClient | null = useMemo(() => { if (!sbUrl || !sbKey) return null; try { return createClient(sbUrl, sbKey); } catch { return null; } }, [sbUrl, sbKey]);
  const [user, setUser] = useState<Profile | null>(null);
  const [email, setEmail] = useState(''); const [password, setPassword] = useState(''); const [err, setErr] = useState('');
  const [tab, setTab] = useState('dashboard'); const [menu, setMenu] = useState(false);
  const [teachers, setTeachers] = useState(USERS); const [students, setStudents] = useState(INIT_STUDENTS);
  const [assigns, setAssigns] = useState(INIT_ASSIGN); const [marks, setMarks] = useState(INIT_MARKS);
  const [classId, setClassId] = useState('c7'); const [subId, setSubId] = useState('s_math'); const [term, setTerm] = useState('Term 1');
  const [q, setQ] = useState(''); const [drafts, setDrafts] = useState<Record<string, string>>({}); const [toast, setToast] = useState<string | null>(null);
  const [ns, setNs] = useState({ full_name: '', admission_number: '', class_id: 'c7', gender: 'Female' });
  const [nt, setNt] = useState({ full_name: '', email: '' }); const [na, setNa] = useState({ teacher_id: 't1', class_id: 'c7', subject_id: 's_eng' });
  const [repId, setRepId] = useState('st1');
  useEffect(() => { document.title = 'KISEUNI COMPREHENSIVE SCHOOL - Marks Management System'; }, []);
  const notify = (m: string) => { setToast(m); setTimeout(() => setToast(null), 2500); };

  const login = async (e: React.FormEvent) => {
    e.preventDefault(); setErr('');
    if (supabase && email && password) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) { setErr(error.message); return; }
      if (data.user) { const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user.id).single(); if (p) { setUser(p as Profile); setTab(p.role === 'admin' ? 'dashboard' : 'enter'); return; } }
    }
    const f = teachers.find((t) => t.email.toLowerCase() === email.trim().toLowerCase());
    if (f) { setUser(f); setTab(f.role === 'admin' ? 'dashboard' : 'enter'); } else setErr('Use Demo Admin/Teacher or connect Supabase.');
  };

  const saveMarks = (status: MarkStatus) => {
    const next = [...marks]; let count = 0;
    for (const s of students.filter((x) => x.class_id === classId)) {
      const raw = drafts[s.id]; if (raw === undefined || raw === '') continue;
      const num = Number(raw); if (Number.isNaN(num) || num < 0 || num > 100) { notify(`Invalid score for ${s.full_name}`); return; }
      const i = next.findIndex((m) => m.student_id === s.id && m.subject_id === subId && m.term === term && m.exam_name === 'Mid-Term');
      if (i >= 0) { if (next[i].status !== 'approved' || user?.role === 'admin') next[i] = { ...next[i], score: num, status }; }
      else next.push({ id: `m_${Date.now()}_${s.id}`, student_id: s.id, class_id: classId, subject_id: subId, term, academic_year: '2026', exam_name: 'Mid-Term', score: num, status });
      count++;
    }
    setMarks(next); notify(status === 'submitted' ? `Submitted ${count}` : `Saved ${count} drafts`);
  };

  const exportCSV = () => {
    const rows = [['Adm', 'Name', 'Class', 'Subject', 'Score', 'Grade', 'Status']];
    marks.forEach((m) => rows.push([students.find((s) => s.id === m.student_id)?.admission_number || '', students.find((s) => s.id === m.student_id)?.full_name || '', CLASSES.find((c) => c.id === m.class_id)?.name || '', SUBJECTS.find((s) => s.id === m.subject_id)?.name || '', String(m.score), gradeOf(m.score), m.status]));
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([rows.map((r) => r.map((v) => `"${v}"`).join(',')).join('\n')], { type: 'text/csv' })); a.download = 'KISEUNI_COMPREHENSIVE_SCHOOL_Marks_2026.csv'; a.click();
  };

  if (!user) return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 to-sky-700 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden">
        <div className="bg-blue-900 p-6 text-white text-center"><School className="w-9 h-9 mx-auto mb-2" /><h1 className="font-bold text-lg">KISEUNI COMPREHENSIVE SCHOOL</h1><p className="text-xs text-blue-200">Primary & JSS Marks Portal</p></div>
        <form onSubmit={login} className="p-6 space-y-3">
          {err && <div className="p-2 bg-rose-50 text-rose-700 text-xs rounded">{err}</div>}
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="admin@kiseuni.ac.ke" className="w-full p-2.5 border rounded-lg text-sm" />
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full p-2.5 border rounded-lg text-sm" />
          <button className="w-full py-2.5 bg-blue-700 text-white rounded-lg font-semibold text-sm">Sign In</button>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <button type="button" onClick={() => { setUser(teachers[0]); setTab('dashboard'); }} className="py-2 bg-blue-50 text-blue-900 rounded-lg text-xs font-semibold">Demo Admin</button>
            <button type="button" onClick={() => { setUser(teachers[1]); setTab('enter'); }} className="py-2 bg-sky-50 text-sky-900 rounded-lg text-xs font-semibold">Demo Teacher</button>
          </div>
        </form>
      </div>
    </div>
  );
    const isAdmin = user.role === 'admin';
  const visClasses = isAdmin ? CLASSES : CLASSES.filter((c) => assigns.some((a) => a.teacher_id === user.id && a.class_id === c.id));
  const pending = marks.filter((m) => m.status === 'submitted').length;
  const mean = marks.length ? (marks.reduce((a, b) => a + b.score, 0) / marks.length).toFixed(1) : '0.0';
  const repStudent = students.find((s) => s.id === repId) || students[0];
  const repRows = (CLASS_SUBJECTS[repStudent?.class_id || ''] || []).map((id) => ({ id, name: SUBJECTS.find((s) => s.id === id)?.name || id, score: marks.find((m) => m.student_id === repStudent?.id && m.subject_id === id && m.term === term)?.score ?? null }));
  const repTotal = repRows.reduce((a, b) => a + (b.score ?? 0), 0);
  const repCount = repRows.filter((r) => r.score !== null).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row">
      {toast && <div className="fixed bottom-4 right-4 z-50 bg-blue-900 text-white px-4 py-2 rounded-xl text-sm no-print">{toast}</div>}
      <div className="md:hidden bg-blue-900 text-white p-4 flex justify-between no-print"><span className="font-bold text-sm">KISEUNI COMPREHENSIVE SCHOOL</span><button onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button></div>
      <aside className={`${menu ? 'block' : 'hidden'} md:flex md:flex-col w-64 bg-blue-900 text-white shrink-0 no-print`}>
        <div className="p-5 font-bold text-sm border-b border-blue-800">KISEUNI COMPREHENSIVE</div>
        <nav className="p-3 space-y-1 flex-1">
          {(isAdmin ? [['dashboard', 'Dashboard', School], ['students', 'Students', Users], ['teachers', 'Teachers', BookOpen], ['approvals', `Approve (${pending})`, ClipboardCheck], ['reports', 'Reports', Printer]] : [['enter', 'Enter Marks', ClipboardCheck], ['reports', 'Reports', FileSpreadsheet]]).map(([id, label, Icon]: any) => (
            <button key={id} onClick={() => { setTab(id); setMenu(false); }} className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm ${tab === id ? 'bg-blue-700' : 'hover:bg-blue-800'}`}><Icon className="w-4 h-4" />{label}</button>
          ))}
          {isAdmin && <button onClick={() => setShowSb(true)} className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-blue-200 hover:bg-blue-800 mt-3"><Database className="w-4 h-4" />Supabase</button>}
        </nav>
        <div className="p-4 border-t border-blue-800 text-xs"><div className="truncate">{user.full_name}</div><button onClick={() => setUser(null)} className="mt-2 w-full py-2 bg-blue-800 rounded-lg flex items-center justify-center gap-1"><LogOut className="w-4 h-4" />Sign Out</button></div>
      </aside>
      <main className="flex-1 p-4 md:p-6 overflow-x-hidden space-y-4">
        {tab === 'dashboard' && isAdmin && <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">{[['Students', students.length], ['Teachers', teachers.filter((t) => t.role === 'teacher').length], ['Pending', pending], ['Mean', `${mean}%`]].map(([k, v]) => <div key={k as string} className="bg-white p-4 rounded-xl border"><div className="text-xs text-slate-500">{k}</div><div className="text-2xl font-bold text-blue-900">{v}</div></div>)}</div>}
        {tab === 'students' && isAdmin && <div className="space-y-4"><div className="grid md:grid-cols-2 gap-3"><form onSubmit={(e) => { e.preventDefault(); if (!ns.full_name || !ns.admission_number) return; setStudents((p) => [{ id: `st_${Date.now()}`, ...ns }, ...p]); setNs({ full_name: '', admission_number: '', class_id: ns.class_id, gender: 'Female' }); notify('Added'); }} className="bg-white p-4 rounded-xl border space-y-2"><div className="font-bold flex items-center gap-1"><Plus className="w-4 h-4" />Student</div><input required placeholder="Name" value={ns.full_name} onChange={(e) => setNs({ ...ns, full_name: e.target.value })} className="w-full p-2 border rounded text-sm" /><input required placeholder="Adm No" value={ns.admission_number} onChange={(e) => setNs({ ...ns, admission_number: e.target.value })} className="w-full p-2 border rounded text-sm" /><select value={ns.class_id} onChange={(e) => setNs({ ...ns, class_id: e.target.value })} className="w-full p-2 border rounded text-sm">{CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><button className="w-full py-2 bg-blue-700 text-white rounded text-sm font-semibold">Add</button></form><div className="bg-white p-4 rounded-xl border space-y-2"><div className="font-bold flex items-center gap-1"><Upload className="w-4 h-4" />CSV</div><input type="file" accept=".csv" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = () => { const add = String(r.result || '').split(/\r?\n/).slice(1).map((l, i) => { const [a, n, g] = l.split(',').map((x) => x?.trim()); return a && n ? { id: `c_${Date.now()}_${i}`, admission_number: a, full_name: n, class_id: classId, gender: g || 'Female' } : null; }).filter(Boolean) as Student[]; setStudents((p) => [...add, ...p]); notify(`Imported ${add.length}`); }; r.readAsText(f); }} className="text-sm" /></div></div><div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm"><tbody>{students.map((s) => <tr key={s.id} className="border-t"><td className="p-2.5">{s.admission_number}</td><td className="p-2.5">{s.full_name}</td><td className="p-2.5">{CLASSES.find((c) => c.id === s.class_id)?.name}</td></tr>)}</tbody></table></div></div>}
        {tab === 'teachers' && isAdmin && <div className="grid md:grid-cols-2 gap-3"><form onSubmit={(e) => { e.preventDefault(); setTeachers((p) => [...p, { id: `t_${Date.now()}`, ...nt, role: 'teacher' }]); setNt({ full_name: '', email: '' }); notify('Added'); }} className="bg-white p-4 rounded-xl border space-y-2"><div className="font-bold">Teacher</div><input required placeholder="Name" value={nt.full_name} onChange={(e) => setNt({ ...nt, full_name: e.target.value })} className="w-full p-2 border rounded text-sm" /><input required type="email" placeholder="Email" value={nt.email} onChange={(e) => setNt({ ...nt, email: e.target.value })} className="w-full p-2 border rounded text-sm" /><button className="w-full py-2 bg-blue-700 text-white rounded text-sm font-semibold">Add</button></form><form onSubmit={(e) => { e.preventDefault(); setAssigns((p) => [...p, { id: `a_${Date.now()}`, ...na }]); notify('Assigned'); }} className="bg-white p-4 rounded-xl border space-y-2"><div className="font-bold">Assign</div><select value={na.teacher_id} onChange={(e) => setNa({ ...na, teacher_id: e.target.value })} className="w-full p-2 border rounded text-sm">{teachers.filter((t) => t.role === 'teacher').map((t) => <option key={t.id} value={t.id}>{t.full_name}</option>)}</select><select value={na.class_id} onChange={(e) => setNa({ ...na, class_id: e.target.value })} className="w-full p-2 border rounded text-sm">{CLASSES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><select value={na.subject_id} onChange={(e) => setNa({ ...na, subject_id: e.target.value })} className="w-full p-2 border rounded text-sm">{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><button className="w-full py-2 bg-emerald-700 text-white rounded text-sm font-semibold">Assign</button></form></div>}
        {tab === 'approvals' && isAdmin && <div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm"><tbody>{marks.map((m) => <tr key={m.id} className="border-t"><td className="p-2.5">{students.find((s) => s.id === m.student_id)?.full_name}</td><td className="p-2.5">{SUBJECTS.find((s) => s.id === m.subject_id)?.name}</td><td className="p-2.5 font-bold">{m.score}%</td><td className="p-2.5 capitalize">{m.status}</td><td className="p-2.5">{m.status !== 'approved' && <button onClick={() => setMarks((p) => p.map((x) => x.id === m.id ? { ...x, status: 'approved' } : x))} className="px-2 py-1 bg-blue-700 text-white rounded text-xs">Approve</button>}</td></tr>)}</tbody></table></div>}
        {tab === 'enter' && !isAdmin && <div className="space-y-3"><div className="bg-white p-3 rounded-xl border grid grid-cols-2 md:grid-cols-4 gap-2"><select value={classId} onChange={(e) => setClassId(e.target.value)} className="p-2 border rounded text-sm">{visClasses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select><select value={subId} onChange={(e) => setSubId(e.target.value)} className="p-2 border rounded text-sm">{SUBJECTS.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select><select value={term} onChange={(e) => setTerm(e.target.value)} className="p-2 border rounded text-sm"><option>Term 1</option><option>Term 2</option><option>Term 3</option></select><div className="relative"><Search className="w-4 h-4 absolute left-2 top-2.5 text-slate-400" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" className="w-full pl-7 p-2 border rounded text-sm" /></div></div><div className="bg-white rounded-xl border overflow-x-auto"><table className="w-full text-sm"><tbody>{students.filter((s) => s.class_id === classId && s.full_name.toLowerCase().includes(q.toLowerCase())).map((s) => { const ex = marks.find((m) => m.student_id === s.id && m.subject_id === subId && m.term === term); const v = drafts[s.id] ?? (ex ? String(ex.score) : ''); return <tr key={s.id} className="border-t"><td className="p-2.5">{s.full_name}</td><td className="p-2.5"><input type="number" min={0} max={100} disabled={ex?.status === 'approved'} value={v} onChange={(e) => setDrafts({ ...drafts, [s.id]: e.target.value })} className="w-20 p-1 border rounded text-center" /></td><td className="p-2.5">{v !== '' ? gradeOf(Number(v)) : '-'}</td></tr>; })}</tbody></table></div><div className="flex gap-2"><button onClick={() => saveMarks('draft')} className="px-4 py-2 bg-slate-700 text-white rounded-lg text-sm flex items-center gap-1"><Save className="w-4 h-4" />Draft</button><button onClick={() => saveMarks('submitted')} className="px-4 py-2 bg-blue-700 text-white rounded-lg text-sm flex items-center gap-1"><Send className="w-4 h-4" />Submit</button></div></div>}
        {tab === 'reports' && <div className="space-y-3"><div className="flex flex-wrap gap-2 no-print"><select value={repId} onChange={(e) => setRepId(e.target.value)} className="p-2 border rounded bg-white text-sm">{students.map((s) => <option key={s.id} value={s.id}>{s.full_name}</option>)}</select><button onClick={() => window.print()} className="px-4 py-2 bg-blue-700 text-white rounded text-sm flex items-center gap-1"><Printer className="w-4 h-4" />Print A4</button><button onClick={exportCSV} className="px-4 py-2 bg-emerald-700 text-white rounded text-sm flex items-center gap-1"><FileSpreadsheet className="w-4 h-4" />CSV</button></div><div className="bg-white border rounded-xl p-6 max-w-3xl mx-auto"><h2 className="text-center font-bold text-lg text-blue-900 border-b-2 border-blue-900 pb-2 mb-3">KISEUNI COMPREHENSIVE SCHOOL</h2><div className="text-xs mb-3">{repStudent?.full_name} • {repStudent?.admission_number} • {term} 2026</div><table className="w-full text-sm border mb-3"><tbody>{repRows.map((r) => <tr key={r.id} className="border-t"><td className="p-2">{r.name}</td><td className="p-2 text-center">{r.score ?? '-'}</td><td className="p-2 text-center">{r.score !== null ? gradeOf(r.score) : '-'}</td></tr>)}</tbody></table><div className="flex justify-between text-sm font-bold"><span>Total: {repTotal}</span><span>Mean: {repCount ? (repTotal / repCount).toFixed(1) : '0.0'}%</span></div></div></div>}
      </main>
      {showSb && <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 no-print"><div className="bg-white rounded-2xl max-w-md w-full p-5 space-y-2"><div className="flex justify-between font-bold"><span className="flex items-center gap-1"><ShieldCheck className="w-4 h-4 text-blue-700" />Supabase</span><button onClick={() => setShowSb(false)}><X /></button></div><input value={sbUrl} onChange={(e) => setSbUrl(e.target.value)} placeholder="Supabase URL" className="w-full p-2 border rounded text-sm" /><input value={sbKey} onChange={(e) => setSbKey(e.target.value)} placeholder="Anon Key" className="w-full p-2 border rounded text-sm" /><button onClick={() => { localStorage.setItem('kcs_sb_url', sbUrl); localStorage.setItem('kcs_sb_key', sbKey); setShowSb(false); notify('Saved'); }} className="w-full py-2 bg-blue-700 text-white rounded text-sm font-semibold">Save</button></div></div>}
    </div>
  );
}
