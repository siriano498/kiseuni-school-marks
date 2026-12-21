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
import { isSupabaseConfigured, supabase } from './lib/supabase';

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
  score: number | null;
  subjectId?: string;
}

interface Subject {
  id: string;
  name: string;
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

const DEMO_SUBJECTS = ['English', 'Mathematics', 'Science', 'Social Studies', 'Creative Arts'];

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
  const [academicYear, setAcademicYear] = useState(new Date().getFullYear());
  const [gradeFilter, setGradeFilter] = useState('Grade 5A');
  const [students, setStudents] = useState<Student[]>(isSupabaseConfigured ? [] : DEMO_STUDENTS);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [marks, setMarks] = useState<Mark[]>(isSupabaseConfigured ? [] : getInitialMarks);
  const [approvals, setApprovals] = useState<Record<string, string>>(
    isSupabaseConfigured ? {} : getInitialApprovals
  );
  const [selectedStudentId, setSelectedStudentId] = useState(DEMO_STUDENTS[0].id);
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  const [authenticating, setAuthenticating] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(isSupabaseConfigured);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [staffCount, setStaffCount] = useState(0);
  const [newStudentName, setNewStudentName] = useState('');
  const [newAdmissionNo, setNewAdmissionNo] = useState('');
  const [newClassName, setNewClassName] = useState('');

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const restoreUser = async (userId: string, userEmail: string) => {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_active')
        .eq('id', userId)
        .maybeSingle();

      if (!active) return;
      if (profileError || !profile?.is_active) {
        setError(profileError?.message ?? 'This account has not been activated by the school administrator.');
        await supabase.auth.signOut();
        setSessionLoading(false);
        return;
      }

      setUser({
        id: profile.id,
        full_name: profile.full_name,
        email: userEmail,
        role: profile.role,
      });
      setTab(profile.role === 'admin' ? 'admin' : 'marks');
      setSessionLoading(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setSessionLoading(false);
        return;
      }
      setSessionLoading(true);
      window.setTimeout(() => {
        void restoreUser(session.user.id, session.user.email ?? '');
      }, 0);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!supabase || !user) return;
    let active = true;
    const termNumber = Number(term.slice(-1));

    const loadSchoolData = async () => {
      const [studentsResult, subjectsResult, marksResult, approvalsResult] = await Promise.all([
        supabase.from('students').select('id, full_name, admission_no, class_name').order('class_name').order('full_name'),
        supabase.from('subjects').select('id, name').order('name'),
        supabase.from('marks').select('id, student_id, subject_id, academic_year, term, score')
          .eq('academic_year', academicYear).eq('term', termNumber),
        supabase.from('mark_approvals').select('class_name, academic_year, term')
          .eq('academic_year', academicYear).eq('term', termNumber),
      ]);

      const loadError = studentsResult.error ?? subjectsResult.error ?? marksResult.error ?? approvalsResult.error;
      if (loadError) {
        if (active) setError(`Could not load school data: ${loadError.message}`);
        return;
      }

      const loadedSubjects = subjectsResult.data.map((subject) => ({ id: subject.id, name: subject.name }));
      const subjectNames = new Map(loadedSubjects.map((subject) => [subject.id, subject.name]));
      if (!active) return;
      const loadedStudents = studentsResult.data.map((student) => ({
        id: student.id,
        name: student.full_name,
        adm: student.admission_no,
        grade: student.class_name,
      }));
      setStudents(loadedStudents);
      setSubjects(loadedSubjects);
      const savedMarks = marksResult.data.map((mark) => ({
        id: mark.id,
        studentId: mark.student_id,
        subjectId: mark.subject_id,
        subject: subjectNames.get(mark.subject_id) ?? 'Unknown subject',
        score: mark.score,
      }));
      const savedMarkByKey = new Map(
        savedMarks.map((mark) => [`${mark.studentId}:${mark.subjectId}`, mark])
      );
      setMarks(loadedStudents.flatMap((student) => loadedSubjects.map((subject) =>
        savedMarkByKey.get(`${student.id}:${subject.id}`) ?? {
          id: `draft-${student.id}-${subject.id}`,
          studentId: student.id,
          subjectId: subject.id,
          subject: subject.name,
          score: null,
        }
      )));
      setApprovals(Object.fromEntries(
        approvalsResult.data.map((approval) => [
          `${approval.class_name}:${approval.academic_year}:Term ${approval.term}`,
          'approved',
        ])
      ));
      setHasUnsavedChanges(false);
      setError('');

      if (user.role === 'admin') {
        const { data: staff, error: staffError } = await supabase
          .from('profiles')
          .select('id')
          .eq('role', 'teacher')
          .eq('is_active', true);
        if (!active) return;
        if (staffError) setError(`Could not load staff summary: ${staffError.message}`);
        else setStaffCount(staff.length);
      }
    };

    void loadSchoolData();
    return () => {
      active = false;
    };
  }, [user, term, academicYear]);

  useEffect(() => {
    if (students.length > 0 && !students.some((student) => student.grade === gradeFilter)) {
      setGradeFilter(students[0].grade);
      setSelectedStudentId(students[0].id);
    }
  }, [students, gradeFilter]);

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (supabase) {
      setAuthenticating(true);
      const { data, error: loginError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (loginError) {
        setError(loginError.message);
        setAuthenticating(false);
        return;
      }
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('id, full_name, role, is_active')
        .eq('id', data.user.id)
        .maybeSingle();
      if (profileError || !profile?.is_active) {
        await supabase.auth.signOut();
        setError(profileError?.message ?? 'This account is awaiting activation by the school administrator.');
        setAuthenticating(false);
        return;
      }
      setUser({
        id: profile.id,
        full_name: profile.full_name,
        email: data.user.email ?? email.trim(),
        role: profile.role,
      });
      setTab(profile.role === 'admin' ? 'admin' : 'marks');
      setAuthenticating(false);
      return;
    }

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
    try {
      const classMarkRows = marks.filter((mark) =>
        filteredStudents.some((student) => student.id === mark.studentId)
      );
      if (classMarkRows.length === 0) {
        setError('There are no marks to save for this class.');
        return;
      }
      if (classMarkRows.some((mark) => mark.score === null)) {
        setError('Fill in every subject score for this class before saving.');
        return;
      }
      if (supabase) {
        const rows = classMarkRows.map((mark) => {
          const subjectId = mark.subjectId ?? subjects.find((subject) => subject.name === mark.subject)?.id;
          if (!subjectId) throw new Error(`Subject "${mark.subject}" is not configured in Supabase.`);
          return {
            student_id: mark.studentId,
            subject_id: subjectId,
            academic_year: academicYear,
            term: Number(term.slice(-1)),
            score: mark.score,
          };
        });
        const { error: saveError } = await supabase
          .from('marks')
          .upsert(rows, { onConflict: 'student_id,subject_id,academic_year,term' });
        if (saveError) throw saveError;
        setHasUnsavedChanges(false);
        setApprovals((current) => {
          const next = { ...current };
          delete next[approvalKey];
          return next;
        });
      } else {
        await new Promise((resolve) => window.setTimeout(resolve, 250));
        localStorage.setItem('kiseuni-marks', JSON.stringify(marks));
      }
      setNotice(`Marks saved${selectedStudent ? ` for ${selectedStudent.name}` : ''}.`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'The marks could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const resetDemo = () => {
    if (isSupabaseConfigured) return;
    setMarks(DEMO_MARKS);
    localStorage.removeItem('kiseuni-marks');
    localStorage.removeItem('kiseuni-mark-approvals');
    setApprovals({});
    setNotice('Demo marks restored.');
  };

  const getStudentAverage = (studentId: string) => {
    const studentMarks = marks.filter((mark) => mark.studentId === studentId && mark.score !== null);
    return studentMarks.length
      ? studentMarks.reduce((sum, mark) => sum + (mark.score ?? 0), 0) / studentMarks.length
      : 0;
  };

  const filteredStudents = students.filter((student) => student.grade === gradeFilter);
  const classStudents = filteredStudents
    .map((student) => ({
      ...student,
      average: getStudentAverage(student.id),
      scoredCount: marks.filter((mark) => mark.studentId === student.id && mark.score !== null).length,
    }))
    .sort((a, b) => b.average - a.average || a.adm.localeCompare(b.adm));
  const selectedStudent =
    students.find((student) => student.id === selectedStudentId) ?? filteredStudents[0];
  const studentMarks = marks.filter((mark) => mark.studentId === selectedStudent?.id);
  const scoredStudentMarks = studentMarks.filter((mark) => mark.score !== null);
  const totalScore = scoredStudentMarks.reduce((sum, mark) => sum + (mark.score ?? 0), 0);
  const avgScore = scoredStudentMarks.length
    ? (totalScore / scoredStudentMarks.length).toFixed(1)
    : '0.0';
  const approvalKey = `${gradeFilter}:${academicYear}:${term}`;
  const classMarksSignature = JSON.stringify(
    marks
      .filter((mark) => filteredStudents.some((student) => student.id === mark.studentId))
      .map(({ studentId, subject, score }) => ({ studentId, subject, score }))
      .sort((a, b) => a.studentId.localeCompare(b.studentId) || a.subject.localeCompare(b.subject))
  );
  const isClassApproved = isSupabaseConfigured
    ? approvals[approvalKey] === 'approved' && !hasUnsavedChanges
    : approvals[approvalKey] === classMarksSignature;
  const areMarksSaved = (() => {
    if (isSupabaseConfigured) {
      const classMarks = marks.filter((mark) =>
        filteredStudents.some((student) => student.id === mark.studentId)
      );
      return !hasUnsavedChanges && classMarks.length > 0 && classMarks.every((mark) => mark.score !== null);
    }
    try {
      return localStorage.getItem('kiseuni-marks') === JSON.stringify(marks);
    } catch {
      return false;
    }
  })();
  const classOptions = Array.from(new Set(students.map((student) => student.grade))).sort();
  const academicYearOptions = [
    new Date().getFullYear() - 1,
    new Date().getFullYear(),
    new Date().getFullYear() + 1,
  ];

  const addStudent = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const fullName = newStudentName.trim();
    const admissionNo = newAdmissionNo.trim();
    const className = newClassName.trim();
    if (!fullName || !admissionNo || !className) {
      setError('Enter the student name, admission number, and class.');
      return;
    }

    try {
      let student: Student;
      if (supabase) {
        const { data, error: insertError } = await supabase
          .from('students')
          .insert({ full_name: fullName, admission_no: admissionNo, class_name: className })
          .select('id, full_name, admission_no, class_name')
          .single();
        if (insertError) throw insertError;
        student = { id: data.id, name: data.full_name, adm: data.admission_no, grade: data.class_name };
      } else {
        student = {
          id: `student-${Date.now()}`,
          name: fullName,
          adm: admissionNo,
          grade: className,
        };
      }
      const subjectList = subjects.length > 0
        ? subjects
        : DEMO_SUBJECTS.map((name) => ({ id: name, name }));
      setStudents((current) => [...current, student]);
      setMarks((current) => [
        ...current,
        ...subjectList.map((subject) => ({
          id: `draft-${student.id}-${subject.id}`,
          studentId: student.id,
          subjectId: supabase ? subject.id : undefined,
          subject: subject.name,
          score: null,
        })),
      ]);
      if (supabase) setHasUnsavedChanges(true);
      setGradeFilter(student.grade);
      setSelectedStudentId(student.id);
      setNewStudentName('');
      setNewAdmissionNo('');
      setNewClassName('');
      setNotice(`${student.name} added to ${student.grade}.`);
    } catch (insertError) {
      setError(insertError instanceof Error ? insertError.message : 'The student could not be added.');
    }
  };

  const toggleClassApproval = async () => {
    setError('');
    if (supabase) {
      if (!isClassApproved && (!areMarksSaved || classStudents.length === 0)) {
        setError('Save the class marks before approving.');
        return;
      }
      const approvalQuery = supabase
        .from('mark_approvals')
        .delete()
        .eq('class_name', gradeFilter)
        .eq('academic_year', academicYear)
        .eq('term', Number(term.slice(-1)));
      const { error: approvalError } = isClassApproved
        ? await approvalQuery
        : await supabase.from('mark_approvals').insert({
            class_name: gradeFilter,
            academic_year: academicYear,
            term: Number(term.slice(-1)),
            approved_by: user?.id ?? '',
          });
      if (approvalError) {
        setError(`Could not ${isClassApproved ? 'revoke' : 'approve'} marks: ${approvalError.message}`);
        return;
      }
      setApprovals((current) => {
        const next = { ...current };
        if (isClassApproved) delete next[approvalKey];
        else next[approvalKey] = 'approved';
        return next;
      });
      setNotice(isClassApproved
        ? `${gradeFilter} approval revoked.`
        : `${gradeFilter} marks approved for ${academicYear}, ${term}.`);
      return;
    }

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
      setNotice(isClassApproved
        ? `${gradeFilter} approval revoked.`
        : `${gradeFilter} marks approved for ${academicYear}, ${term}.`);
    } catch {
      setError('The browser could not save the approval status.');
    }
  };

  const exportCsv = () => {
    const rows = [
      ['Student', 'Adm No', 'Grade', 'Subject', 'Score', 'CBC', 'Academic Year', 'Term'],
      ...studentMarks.map((mark) => [
        selectedStudent?.name ?? '', selectedStudent?.adm ?? '', selectedStudent?.grade ?? '',
        mark.subject, String(mark.score), mark.score === null ? '' : getCbcGrade(mark.score),
        String(academicYear), term,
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

  const handleLogout = async () => {
    if (supabase) {
      const { error: logoutError } = await supabase.auth.signOut();
      if (logoutError) {
        setError(`Could not sign out: ${logoutError.message}`);
        return;
      }
    }
    setUser(null);
    setPassword('');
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
            {!isSupabaseConfigured && (
              <div className="kcs-setup-notice">
                Supabase is not configured. This is demo mode; sign-in does not verify a password.
              </div>
            )}
            {error && <div className="kcs-error">{error}</div>}
            <label className="kcs-label" htmlFor="kcs-email">Email Address</label>
            <input id="kcs-email" className="kcs-input" placeholder="teacher@kiseuni.ac.ke"
              value={email} onChange={(event) => setEmail(event.target.value)} required />
            <label className="kcs-label" htmlFor="kcs-pass">Password</label>
            <input id="kcs-pass" className="kcs-input" type="password"
              placeholder={isSupabaseConfigured ? 'Your account password' : 'Optional in demo mode'}
              required={isSupabaseConfigured}
              value={password} onChange={(event) => setPassword(event.target.value)} />
            <button type="submit" className="kcs-btn" disabled={authenticating || sessionLoading}>
              {sessionLoading ? 'Checking session...' : authenticating ? 'Signing in...' : 'Sign In'}
            </button>
            {!isSupabaseConfigured && (
              <div className="kcs-demo-row">
                <button type="button" className="kcs-demo-btn" onClick={() => { setUser(DEMO_USERS[0]); setTab('admin'); }}>
                  Demo Admin
                </button>
                <button type="button" className="kcs-demo-btn" onClick={() => { setUser(DEMO_USERS[1]); setTab('marks'); }}>
                  Demo Teacher
                </button>
              </div>
            )}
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
          <button className="exit" onClick={() => void handleLogout()}><LogOut />Exit</button>
        </nav>
      </header>

      {tab === 'admin' && user.role === 'admin' && (
        <section className="kcs-page">
          <div className="kcs-section-heading no-print">
            <div><p>Administration</p><h1>Mark Approval</h1></div>
            {!isSupabaseConfigured && (
              <button className="kcs-action secondary" onClick={resetDemo}>Reset demo marks</button>
            )}
          </div>
          <form className="kcs-add-student no-print" onSubmit={addStudent}>
            <label>
              Student name
              <input value={newStudentName} onChange={(event) => setNewStudentName(event.target.value)}
                placeholder="Full name" autoComplete="off" required />
            </label>
            <label>
              Admission number
              <input value={newAdmissionNo} onChange={(event) => setNewAdmissionNo(event.target.value)}
                placeholder="e.g. KCS/2026/049" autoComplete="off" required />
            </label>
            <label>
              Class
              <input value={newClassName} onChange={(event) => setNewClassName(event.target.value)}
                placeholder="e.g. Grade 5A" list="school-classes" required />
              <datalist id="school-classes">
                {classOptions.map((className) => <option key={className} value={className} />)}
              </datalist>
            </label>
            <button type="submit" className="kcs-action">Add student</button>
          </form>
          <div className="kcs-stats no-print">
            <article><span>Students</span><strong>{students.length}</strong></article>
            <article><span>Classes</span><strong>{classOptions.length}</strong></article>
            <article><span>Teachers</span><strong>{isSupabaseConfigured ? staffCount : 1}</strong></article>
            <article><span>Subjects</span><strong>{subjects.length || (isSupabaseConfigured ? 0 : 5)}</strong></article>
          </div>
          <div className="kcs-admin-toolbar no-print">
            <label>
              Class
              <select aria-label="Approval class" value={gradeFilter} disabled={hasUnsavedChanges} onChange={(event) => {
                const nextGrade = event.target.value;
                setGradeFilter(nextGrade);
                const first = students.find((student) => student.grade === nextGrade);
                if (first) setSelectedStudentId(first.id);
              }}>
                {classOptions.length === 0 && <option value="" disabled>No classes found</option>}
                {classOptions.map((className) => <option key={className}>{className}</option>)}
              </select>
            </label>
            <label>
              Academic year
              <select aria-label="Approval academic year" value={academicYear}
                disabled={hasUnsavedChanges}
                onChange={(event) => setAcademicYear(Number(event.target.value))}>
                {academicYearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </label>
            <label>
              Term
              <select aria-label="Approval term" value={term} disabled={hasUnsavedChanges} onChange={(event) => setTerm(event.target.value)}>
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
                <p>{gradeFilter} Class Merit List · {academicYear} · {term}</p>
              </div>
            </div>
            <div className="kcs-table-wrap">
              <table className="kcs-table">
                <thead>
                  <tr><th>Rank</th><th>Student</th><th>Admission No.</th><th>Total</th><th>Average</th><th>CBC Level</th></tr>
                </thead>
                <tbody>
                  {classStudents.map((student, index) => {
                    const enteredMarks = marks
                      .filter((mark) => mark.studentId === student.id && mark.score !== null);
                    const studentTotal = enteredMarks
                      .reduce((sum, mark) => sum + (mark.score ?? 0), 0);
                    return (
                      <tr key={student.id}>
                        <td><strong>{index + 1}</strong></td>
                        <td>{student.name}</td>
                        <td>{student.adm}</td>
                        <td>{enteredMarks.length ? studentTotal : '—'}</td>
                        <td><strong>{student.scoredCount ? `${student.average.toFixed(1)}%` : '—'}</strong></td>
                        <td><span className="kcs-grade">{student.scoredCount ? getCbcGrade(Math.round(student.average)) : '—'}</span></td>
                      </tr>
                    );
                  })}
                  {classStudents.length === 0 && (
                    <tr><td colSpan={6}>No students are enrolled in this class yet.</td></tr>
                  )}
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
            <select aria-label="Class" value={gradeFilter} disabled={isSupabaseConfigured && hasUnsavedChanges} onChange={(event) => {
              const nextGrade = event.target.value;
              setGradeFilter(nextGrade);
              const first = students.find((student) => student.grade === nextGrade);
              if (first) setSelectedStudentId(first.id);
            }}>
              {classOptions.length === 0 && <option value="" disabled>No classes found</option>}
              {classOptions.map((className) => <option key={className}>{className}</option>)}
            </select>
            <select aria-label="Term" value={term} disabled={isSupabaseConfigured && hasUnsavedChanges} onChange={(event) => setTerm(event.target.value)}>
              <option>Term 1</option><option>Term 2</option><option>Term 3</option>
            </select>
            <select aria-label="Academic year" value={academicYear}
              disabled={isSupabaseConfigured && hasUnsavedChanges}
              onChange={(event) => setAcademicYear(Number(event.target.value))}>
              {academicYearOptions.map((year) => <option key={year} value={year}>{year}</option>)}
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

          {isSupabaseConfigured && students.length === 0 ? (
            <div className="kcs-empty-state">
              No students have been added yet. Ask a school administrator to add the class roster.
            </div>
          ) : (
          <div className="kcs-report-sheet">
            <div className="kcs-report-header">
              <div className="kcs-report-seal"><School size={28} /></div>
              <div><h2>KISEUNI COMPREHENSIVE SCHOOL</h2><p>Competency-Based Curriculum Report</p></div>
            </div>
            <div className="kcs-report-meta">
              <span><small>Student</small><strong>{selectedStudent?.name}</strong></span>
              <span><small>Admission</small><strong>{selectedStudent?.adm}</strong></span>
              <span><small>Class</small><strong>{selectedStudent?.grade}</strong></span>
              <span><small>Academic year</small><strong>{academicYear}</strong></span>
              <span><small>Term</small><strong>{term}</strong></span>
            </div>

            {tab === 'marks' ? (
              <div className="kcs-marks-list">
                {studentMarks.map((mark) => (
                  <label className="kcs-mark-row" key={mark.id}>
                    <span><strong>{mark.subject}</strong><small>{mark.score === null ? 'Not entered' : `${getCbcGrade(mark.score)} - CBC Level`}</small></span>
                    <input aria-label={`${mark.subject} score`} type="number" min={0} max={100}
                      value={mark.score ?? ''}
                      onChange={(event) => {
                        const rawScore = event.target.value;
                        const score = rawScore === ''
                          ? null
                          : Math.max(0, Math.min(100, Number(rawScore) || 0));
                        setNotice('');
                        setHasUnsavedChanges(true);
                        setMarks((current) => current.map((row) => row.id === mark.id ? { ...row, score } : row));
                      }} />
                  </label>
                ))}
              </div>
            ) : (
              <div className="kcs-marks-list report-view">
                {studentMarks.map((mark) => (
                  <div className="kcs-mark-row" key={mark.id}>
                    <span><strong>{mark.subject}</strong><small>{mark.score === null ? 'Not entered' : `${getCbcGrade(mark.score)} - CBC Level`}</small></span>
                    <span className="kcs-score">{mark.score === null ? '—' : `${mark.score}/100`}</span>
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
          )}
        </section>
      )}
    </main>
  );
}
