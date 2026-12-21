import { useEffect, useState, type FormEvent } from 'react';
import {
  ClipboardList,
  Download,
  FileText,
  LogOut,
  Printer,
  Save,
  School,
  Users,
} from 'lucide-react';

type Role = 'admin' | 'teacher';
type Tab = 'admin' | 'marks' | 'reports';

interface PortalUser {
  id: string;
  full_name: string;
  email: string;
  role: Role;
}

interface Student {
  id: string;
  name: string;
  adm: string;
  grade: string;
}

interface Mark {
  id: string;
  studentId: string;
  subject: string;
  score: number;
}

const DEMO_USERS: PortalUser[] = [
  { id: 'demo-admin', full_name: 'Dr. Grace Mwangi', email: 'admin@kiseuni.ac.ke', role: 'admin' },
  { id: 'demo-teacher', full_name: 'Mr. Brian Otieno', email: 'b.otieno@kiseuni.ac.ke', role: 'teacher' },
];

const DEMO_STUDENTS: Student[] = [
  { id: 'student-1', name: 'Amina Hassan', adm: 'KCS/2026/041', grade: 'Grade 5A' },
  { id: 'student-2', name: 'Daniel Mwangi', adm: 'KCS/2026/042', grade: 'Grade 5A' },
  { id: 'student-3', name: 'Faith Njeri', adm: 'KCS/2026/043', grade: 'Grade 5A' },
  { id: 'student-4', name: 'Kevin Kiptoo', adm: 'KCS/2026/044', grade: 'Grade 5A' },
  { id: 'student-5', name: 'Linet Achieng', adm: 'KCS/2026/045', grade: 'Grade 5A' },
  { id: 'student-6', name: 'Samuel Maina', adm: 'KCS/2026/046', grade: 'Grade 5B' },
  { id: 'student-7', name: 'Zawadi Kamau', adm: 'KCS/2026/047', grade: 'Grade 5B' },
  { id: 'student-8', name: 'Peter Omondi', adm: 'KCS/2026/048', grade: 'Grade 5B' },
];

const DEMO_MARKS: Mark[] = [
  ['m1', 'student-1', 'English', 86], ['m2', 'student-1', 'Mathematics', 78],
  ['m3', 'student-1', 'Science', 82], ['m4', 'student-1', 'Social Studies', 74],
  ['m5', 'student-1', 'Creative Arts', 88], ['m6', 'student-2', 'English', 72],
  ['m7', 'student-2', 'Mathematics', 68], ['m8', 'student-2', 'Science', 76],
  ['m9', 'student-2', 'Social Studies', 62], ['m10', 'student-2', 'Creative Arts', 81],
  ['m11', 'student-3', 'English', 91], ['m12', 'student-3', 'Mathematics', 84],
  ['m13', 'student-3', 'Science', 89], ['m14', 'student-3', 'Social Studies', 86],
  ['m15', 'student-3', 'Creative Arts', 92], ['m16', 'student-4', 'English', 58],
  ['m17', 'student-4', 'Mathematics', 46], ['m18', 'student-4', 'Science', 63],
  ['m19', 'student-4', 'Social Studies', 54], ['m20', 'student-4', 'Creative Arts', 70],
  ['m21', 'student-5', 'English', 66], ['m22', 'student-5', 'Mathematics', 71],
  ['m23', 'student-5', 'Science', 69], ['m24', 'student-5', 'Social Studies', 73],
  ['m25', 'student-5', 'Creative Arts', 78], ['m26', 'student-6', 'English', 80],
  ['m27', 'student-6', 'Mathematics', 75], ['m28', 'student-6', 'Science', 79],
  ['m29', 'student-6', 'Social Studies', 71], ['m30', 'student-6', 'Creative Arts', 84],
  ['m31', 'student-7', 'English', 88], ['m32', 'student-7', 'Mathematics', 90],
  ['m33', 'student-7', 'Science', 85], ['m34', 'student-7', 'Social Studies', 82],
  ['m35', 'student-7', 'Creative Arts', 87], ['m36', 'student-8', 'English', 52],
  ['m37', 'student-8', 'Mathematics', 44], ['m38', 'student-8', 'Science', 49],
  ['m39', 'student-8', 'Social Studies', 58], ['m40', 'student-8', 'Creative Arts', 61],
].map(([id, studentId, subject, score]) => ({
  id: String(id),
  studentId: String(studentId),
  subject: String(subject),
  score: Number(score),
}));

const getCbcGrade = (score: number) => {
  if (score >= 80) return 'EE';
  if (score >= 50) return 'ME';
  if (score >= 25) return 'AE';
  return 'BE';
};

const getInitialMarks = () => {
  try {
    const saved = localStorage.getItem('kiseuni-marks');
    return saved ? (JSON.parse(saved) as Mark[]) : DEMO_MARKS;
  } catch {
    return DEMO_MARKS;
  }
};

const getInitialApprovals = (): Record<string, string> => {
  try {
    const saved = localStorage.getItem('kiseuni-mark-approvals');
    return saved ? (JSON.parse(saved) as Record<string, string>) : {};
  } catch {
    return {};
  }
};

export default function App() {
  const [user, setUser] = useState<PortalUser | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<Tab>('marks');
  const [term, setTerm] = useState('Term 1');
  const [gradeFilter, setGradeFilter] = useState('Grade 5A');
  const [marks, setMarks] = useState<Mark[]>(getInitialMarks);
  const [approvals, setApprovals] = useState<Record<string, string>>(getInitialApprovals);
  const [selectedStudentId, setSelectedStudentId] = useState(DEMO_STUDENTS[0].id);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const handleLogin = (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const demoUser = DEMO_USERS.find(
      (demo) => demo.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (demoUser) {
      setUser(demoUser);
      setTab(demoUser.role === 'admin' ? 'admin' : 'marks');
    } else {
      setError('Use admin@kiseuni.ac.ke or b.otieno@kiseuni.ac.ke.');
    }
  };

  const saveMarks = async () => {
    setSaving(true);
    setError('');
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    try {
      localStorage.setItem('kiseuni-marks', JSON.stringify(marks));
      setNotice(`Marks saved for ${selectedStudent?.name}`);
    } catch {
      setError('The browser could not save these marks.');
    } finally {
      setSaving(false);
    }
  };

  const resetDemo = () => {
    setMarks(DEMO_MARKS);
    localStorage.removeItem('kiseuni-marks');
    localStorage.removeItem('kiseuni-mark-approvals');
    setApprovals({});
    setNotice('Demo marks restored.');
  };

  const getStudentAverage = (studentId: string) => {
    const studentMarks = marks.filter((mark) => mark.studentId === studentId);
    return studentMarks.length
      ? studentMarks.reduce((sum, mark) => sum + mark.score, 0) / studentMarks.length
      : 0;
  };

  const filteredStudents = DEMO_STUDENTS.filter((student) => student.grade === gradeFilter);
  const classStudents = filteredStudents
    .map((student) => ({ ...student, average: getStudentAverage(student.id) }))
    .sort((a, b) => b.average - a.average || a.adm.localeCompare(b.adm));
  const selectedStudent =
    DEMO_STUDENTS.find((student) => student.id === selectedStudentId) ?? filteredStudents[0];
  const studentMarks = marks.filter((mark) => mark.studentId === selectedStudent?.id);
  const totalScore = studentMarks.reduce((sum, mark) => sum + mark.score, 0);
  const avgScore = studentMarks.length ? (totalScore / studentMarks.length).toFixed(1) : '0.0';
  const approvalKey = `${gradeFilter}:${term}`;
  const classMarksSignature = JSON.stringify(
    marks
      .filter((mark) => filteredStudents.some((student) => student.id === mark.studentId))
      .map(({ studentId, subject, score }) => ({ studentId, subject, score }))
      .sort((a, b) => a.studentId.localeCompare(b.studentId) || a.subject.localeCompare(b.subject))
  );
  const isClassApproved = approvals[approvalKey] === classMarksSignature;
  const areMarksSaved = (() => {
    try {
      return localStorage.getItem('kiseuni-marks') === JSON.stringify(marks);
    } catch {
      return false;
    }
  })();

  const toggleClassApproval = () => {
    setError('');
    const nextApprovals = { ...approvals };
    if (isClassApproved) {
      delete nextApprovals[approvalKey];
    } else {
      if (!areMarksSaved) {
        setError('Save the marks before approving this class.');
        return;
      }
      nextApprovals[approvalKey] = classMarksSignature;
    }
    try {
      localStorage.setItem('kiseuni-mark-approvals', JSON.stringify(nextApprovals));
      setApprovals(nextApprovals);
      setNotice(isClassApproved ? `${gradeFilter} approval revoked.` : `${gradeFilter} marks approved for ${term}.`);
    } catch {
      setError('The browser could not save the approval status.');
    }
  };

  const exportCsv = () => {
    const rows = [
      ['Student', 'Adm No', 'Grade', 'Subject', 'Score', 'CBC', 'Term'],
      ...studentMarks.map((mark) => [
        selectedStudent?.name ?? '', selectedStudent?.adm ?? '', selectedStudent?.grade ?? '',
        mark.subject, String(mark.score), getCbcGrade(mark.score), term,
      ]),
    ];
    const csv = rows.map((row) => row.map((value) => `"${value}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedStudent?.adm ?? 'report'}-${term.replace(' ', '-').toLowerCase()}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  if (!user) {
    return (
      <div className="kcs-shell">
        <div className="kcs-card">
          <div className="kcs-hero">
            <div className="kcs-orb-a" /><div className="kcs-orb-b" />
            <div className="kcs-crest"><School size={34} /><span style={{ fontSize: 13 }}>KCS</span></div>
            <h1 className="kcs-title">Kiseuni Comprehensive</h1>
            <p className="kcs-subtitle">CBC Marks &amp; Staff Portal</p>
          </div>
          <form onSubmit={handleLogin} className="kcs-body">
            <h2 className="kcs-heading">Welcome Back</h2>
            {error && <div className="kcs-error">{error}</div>}
            <label className="kcs-label" htmlFor="kcs-email">Email Address</label>
            <input id="kcs-email" className="kcs-input" placeholder="teacher@kiseuni.ac.ke"
              value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label className="kcs-label" htmlFor="kcs-pass">Password</label>
            <input id="kcs-pass" className="kcs-input" type="password" placeholder="Optional for demo"
              value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="submit" className="kcs-btn">Sign In</button>
            <div className="kcs-demo-row">
              <button type="button" className="kcs-demo-btn" onClick={() => { setUser(DEMO_USERS[0]); setTab('admin'); }}>
                Demo Admin
              </button>
              <button type="button" className="kcs-demo-btn" onClick={() => { setUser(DEMO_USERS[1]); setTab('marks'); }}>
                Demo Teacher
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <main className="kcs-app">
      <header className="kcs-topbar no-print">
        <div className="kcs-brand">
          <School size={24} />
          <div><strong>Kiseuni Comprehensive School</strong><span>{user.full_name} ({user.role})</span></div>
        </div>
        <nav className="kcs-nav">
          {user.role === 'admin' && (
            <button className={tab === 'admin' ? 'active' : ''} onClick={() => setTab('admin')}><Users />Admin</button>
          )}
          <button className={tab === 'marks' ? 'active' : ''} onClick={() => setTab('marks')}><ClipboardList />Marks</button>
          <button className={tab === 'reports' ? 'active' : ''} onClick={() => setTab('reports')}><FileText />Reports</button>
          <button className="exit" onClick={() => { setUser(null); setPassword(''); }}><LogOut />Exit</button>
        </nav>
      </header>

      {tab === 'admin' && user.role === 'admin' && (
        <section className="kcs-page">
          <div className="kcs-section-heading no-print">
            <div><p>Administration</p><h1>Mark Approval</h1></div>
            <button className="kcs-action secondary" onClick={resetDemo}>Reset demo marks</button>
          </div>
          <div className="kcs-stats no-print">
            <article><span>Students</span><strong>{DEMO_STUDENTS.length}</strong></article>
            <article><span>Classes</span><strong>2</strong></article>
            <article><span>Teachers</span><strong>1</strong></article>
            <article><span>Subjects</span><strong>5</strong></article>
          </div>
          <div className="kcs-admin-toolbar no-print">
            <label>
              Class
              <select aria-label="Approval class" value={gradeFilter} onChange={(event) => {
                const nextGrade = event.target.value;
                setGradeFilter(nextGrade);
                const first = DEMO_STUDENTS.find((student) => student.grade === nextGrade);
                if (first) setSelectedStudentId(first.id);
              }}>
                <option>Grade 5A</option><option>Grade 5B</option>
              </select>
            </label>
            <label>
              Term
              <select aria-label="Approval term" value={term} onChange={(event) => setTerm(event.target.value)}>
                <option>Term 1</option><option>Term 2</option><option>Term 3</option>
              </select>
            </label>
            <div className={`kcs-approval-status ${isClassApproved ? 'approved' : 'pending'}`} role="status">
              {isClassApproved ? 'Approved' : 'Pending approval'}
            </div>
            <button className="kcs-action" onClick={toggleClassApproval} disabled={!isClassApproved && !areMarksSaved}>
              {isClassApproved ? 'Revoke approval' : 'Approve marks'}
            </button>
            <button className="kcs-action secondary" onClick={() => window.print()}><Printer />Print merit list</button>
          </div>
          {!areMarksSaved && !isClassApproved && (
            <p className="kcs-admin-hint no-print">Save marks before approving this class and term.</p>
          )}
          {error && <div className="kcs-error no-print">{error}</div>}
          {notice && <div className="kcs-notice no-print" role="status">{notice}</div>}

          <div className="kcs-panel kcs-merit-print">
            <div className="kcs-merit-heading">
              <div className="kcs-report-seal"><School size={28} /></div>
              <div>
                <h2>KISEUNI COMPREHENSIVE SCHOOL</h2>
                <p>{gradeFilter} Class Merit List · {term}</p>
              </div>
            </div>
            <div className="kcs-table-wrap">
              <table className="kcs-table">
                <thead>
                  <tr><th>Rank</th><th>Student</th><th>Admission No.</th><th>Total</th><th>Average</th><th>CBC Level</th></tr>
                </thead>
                <tbody>
                  {classStudents.map((student, index) => {
                    const studentTotal = marks
                      .filter((mark) => mark.studentId === student.id)
                      .reduce((sum, mark) => sum + mark.score, 0);
                    return (
                      <tr key={student.id}>
                        <td><strong>{index + 1}</strong></td>
                        <td>{student.name}</td>
                        <td>{student.adm}</td>
                        <td>{studentTotal}</td>
                        <td><strong>{student.average.toFixed(1)}%</strong></td>
                        <td><span className="kcs-grade">{getCbcGrade(Math.round(student.average))}</span></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="kcs-merit-footer">
              <span>{classStudents.length} students</span>
              <span>{isClassApproved ? 'Approved by School Admin' : 'Not approved'}</span>
            </div>
            <div className="kcs-signatures"><span>Class Teacher</span><span>School Admin</span></div>
          </div>
        </section>
      )}

      {tab !== 'admin' && (
        <section className="kcs-page">
          <div className="kcs-toolbar no-print">
            <select aria-label="Class" value={gradeFilter} onChange={(event) => {
              const nextGrade = event.target.value;
              setGradeFilter(nextGrade);
              const first = DEMO_STUDENTS.find((student) => student.grade === nextGrade);
              if (first) setSelectedStudentId(first.id);
            }}>
              <option>Grade 5A</option><option>Grade 5B</option>
            </select>
            <select aria-label="Term" value={term} onChange={(event) => setTerm(event.target.value)}>
              <option>Term 1</option><option>Term 2</option><option>Term 3</option>
            </select>
            <select aria-label="Student" value={selectedStudent?.id ?? ''} onChange={(event) => setSelectedStudentId(event.target.value)}>
              {filteredStudents.map((student) => <option key={student.id} value={student.id}>{student.name} ({student.adm})</option>)}
            </select>
            <button className="kcs-action" onClick={() => window.print()}><Printer />Print A4</button>
            <button className="kcs-action secondary" onClick={exportCsv}><Download />CSV</button>
            {tab === 'marks' && (
              <button className="kcs-action success" onClick={saveMarks} disabled={saving}>
                <Save />{saving ? 'Saving...' : 'Save Marks'}
              </button>
            )}
          </div>

          {error && <div className="kcs-error no-print">{error}</div>}
          {notice && <div className="kcs-notice no-print" role="status">{notice}</div>}

          <div className="kcs-report-sheet">
            <div className="kcs-report-header">
              <div className="kcs-report-seal"><School size={28} /></div>
              <div><h2>KISEUNI COMPREHENSIVE SCHOOL</h2><p>Competency-Based Curriculum Report</p></div>
            </div>
            <div className="kcs-report-meta">
              <span><small>Student</small><strong>{selectedStudent?.name}</strong></span>
              <span><small>Admission</small><strong>{selectedStudent?.adm}</strong></span>
              <span><small>Class</small><strong>{selectedStudent?.grade}</strong></span>
              <span><small>Period</small><strong>{term}</strong></span>
            </div>

            {tab === 'marks' ? (
              <div className="kcs-marks-list">
                {studentMarks.map((mark) => (
                  <label className="kcs-mark-row" key={mark.id}>
                    <span><strong>{mark.subject}</strong><small>{getCbcGrade(mark.score)} - CBC Level</small></span>
                    <input aria-label={`${mark.subject} score`} type="number" min={0} max={100}
                      value={mark.score}
                      onChange={(event) => {
                        const score = Math.max(0, Math.min(100, Number(event.target.value) || 0));
                        setNotice('');
                        setMarks((current) => current.map((row) => row.id === mark.id ? { ...row, score } : row));
                      }} />
                  </label>
                ))}
              </div>
            ) : (
              <div className="kcs-marks-list report-view">
                {studentMarks.map((mark) => (
                  <div className="kcs-mark-row" key={mark.id}>
                    <span><strong>{mark.subject}</strong><small>{getCbcGrade(mark.score)} - CBC Level</small></span>
                    <span className="kcs-score">{mark.score}/100</span>
                  </div>
                ))}
              </div>
            )}

            <div className="kcs-summary">
              <span><small>Total</small><strong>{totalScore}</strong></span>
              <span><small>Average</small><strong>{avgScore}%</strong></span>
              <span><small>Overall Grade</small><strong>{getCbcGrade(Math.round(Number(avgScore)))}</strong></span>
            </div>
            <div className="kcs-signatures"><span>Class Teacher</span><span>Head Teacher</span></div>
          </div>
        </section>
      )}
    </main>
  );
}
