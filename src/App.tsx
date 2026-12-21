import { useState } from 'react';
import { School } from 'lucide-react';

// Keep yourtype Role = 'admin' | 'teacher';

interface PortalUser {
  id: string;
  full_name: string;
  email: string;
  role: Role;
}

const DEMO_USERS: PortalUser[] = [
  {
    id: 'demo-admin',
    full_name: 'Dr. Grace Mwangi',
    email: 'admin@kiseuni.ac.ke',
    role: 'admin',
  },
  {
    id: 'demo-teacher',
    full_name: 'Mr. Brian Otieno',
    email: 'b.otieno@kiseuni.ac.ke',
    role: 'teacher',
  },
];
export default function App() {
  const [user, setUser] = useState<any>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [tab, setTab] = useState<'admin' | 'marks' | 'reports'>('marks');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    // Keep your existing Supabase / demo login logic here
  };

  if (!user) {
    return (
      <div className="kcs-shell">
        <div className="kcs-card">
          <div className="kcs-hero">
            <div className="kcs-orb-a" />
            <div className="kcs-orb-b" />
            <div className="kcs-crest">
              <School size={34} />
              <span style={{ fontSize: 13, marginTop: 2 }}>KCS</span>
            </div>
            <h1 className="kcs-title">Kiseuni Comprehensive</h1>
            <p className="kcs-subtitle">CBC Marks &amp; Staff Portal</p>
          </div>

          <form onSubmit={handleLogin} className="kcs-body">
            <h2 className="kcs-heading">Welcome Back</h2>

            {error && (
              <div
                style={{
                  marginTop: 14,
                  padding: '12px 14px',
                  borderRadius: 14,
                  background: '#ffe4e6',
                  color: '#9f1239',
                  fontSize: 15,
                  fontWeight: 700,
                }}
              >
                {error}
              </div>
            )}

            <label className="kcs-label" htmlFor="kcs-email">
              Email Address
            </label>
            <input
              id="kcs-email"
              className="kcs-input"
              placeholder="teacher@kiseuni.ac.ke"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <label className="kcs-label" htmlFor="kcs-pass">
              Password
            </label>
            <input
              id="kcs-pass"
              className="kcs-input"
              type="password"
              placeholder="Optional for demo"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button type="submit" className="kcs-btn">
              Sign In
            </button>

            <div className="kcs-demo-row">
              <button
                type="button"
                className="kcs-demo-btn"
                onClick={() => {
                  setUser(DEMO_USERS[0]);
                  setTab('admin');
                }}
              >
                Demo Admin
              </button>
              <button
                type="button"
                className="kcs-demo-btn"
                onClick={() => {
                  setUser(DEMO_USERS[1]);
                  setTab('marks');
                }}
              >
                Demo Teacher
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (  const getCbcGrade = (score: number) => {
    if (score >= 80) return 'EE';
    if (score >= 50) return 'ME';
    if (score >= 25) return 'AE';
    return 'BE';
  };

  const selectedStudent =
    students.find((s) => s.id === selectedStudentId) ?? students[0];

  const studentMarks = marks.filter((m) => m.studentId === selectedStudent?.id);
  const totalScore = studentMarks.reduce((sum, m) => sum + m.score, 0);
  const avgScore =
    studentMarks.length > 0 ? (totalScore / studentMarks.length).toFixed(1) : '0.0';

  const exportCsv = () => {
    const rows = [
      ['Student', 'Adm No', 'Grade', 'Subject', 'Score', 'CBC'],
      ...studentMarks.map((m) => [
        selectedStudent?.name ?? '',
        selectedStudent?.adm ?? '',
        selectedStudent?.grade ?? '',
        m.subject,
        String(m.score),
        getCbcGrade(m.score),
      ]),
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedStudent?.adm ?? 'report'}-marks.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ maxWidth: 920, margin: '0 auto', padding: 16 }}>
      {/* Top Blue Bar */}
      <div
        className="no-print"
        style={{
          background: '#0b2559',
          color: '#ffffff',
          borderRadius: 24,
          padding: '16px 18px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          border: '2px solid rgba(255,255,255,0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <School size={24} />
          <div>
            <div style={{ fontWeight: 900, fontSize: 18, lineHeight: 1.1 }}>
              Kiseuni Comprehensive School
            </div>
            <div style={{ fontSize: 13, color: '#bfdbfe' }}>
              {user.full_name} ({user.role})
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button
            type="button"
            onClick={() => setTab('marks')}
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              background: tab === 'marks' ? '#f59e0b' : '#1d4ed8',
              color: tab === 'marks' ? '#071b46' : '#ffffff',
            }}
          >
            Marks
          </button>
          <button
            type="button"
            onClick={() => setTab('reports')}
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              background: tab === 'reports' ? '#f59e0b' : '#1d4ed8',
              color: tab === 'reports' ? '#071b46' : '#ffffff',
            }}
          >
            Reports
          </button>
          <button
            type="button"
            onClick={() => {
              setUser(null);
              setPassword('');
            }}
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              fontWeight: 800,
              border: 'none',
              cursor: 'pointer',
              background: '#e11d48',
              color: '#ffffff',
            }}
          >
            Exit
          </button>
        </div>
      </div>

      {/* Student Selector + Actions */}
      <div
        className="no-print"
        style={{
          marginTop: 14,
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          alignItems: 'center',
        }}
      >
        <select
          value={selectedStudent?.id ?? ''}
          onChange={(e) => setSelectedStudentId(e.target.value)}
          style={{
            flex: '1 1 220px',
            padding: '12px 14px',
            borderRadius: 14,
            fontSize: 16,
            fontWeight: 700,
            background: '#ffffff',
            color: '#071b46',
            border: '2px solid #93c5fd',
          }}
        >
          {students.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name} ({s.grade})
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => window.print()}
          style={{
            padding: '12px 16px',
            borderRadius: 14,
            fontWeight: 800,
            background: '#ffffff',
            color: '#071b46',
            border: '2px solid #1d4ed8',
            cursor: 'pointer',
          }}
        >
          Print A4
        </button>

        <button
          type="button"
          onClick={exportCsv}
          style={{
            padding: '12px 16px',
            borderRadius: 14,
            fontWeight: 800,
            background: '#dbeafe',
            color: '#071b46',
            border: '2px solid #1d4ed8',
            cursor: 'pointer',
          }}
        >
          CSV
        </button>
      </div>

      {/* White Card Sheet */}
      <div className="kcs-report-sheet">
        <div style={{ fontWeight: 900, fontSize: 22, color: '#071b46' }}>
          KISEUNI COMPREHENSIVE SCHOOL
        </div>
        <div style={{ fontSize: 15, color: '#334155', marginTop: 4 }}>
          {selectedStudent?.name} • {selectedStudent?.adm} • {selectedStudent?.grade} • Term 1
        </div>

        <div style={{ marginTop: 16, display: 'grid', gap: 10 }}>
          {studentMarks.map((m) => (
            <div
              key={m.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '12px 14px',
                borderRadius: 14,
                background: '#f8fbff',
                border: '1.5px solid #bfdbfe',
              }}
            >
              <div style={{ fontWeight: 800, color: '#071b46' }}>
                {m.subject} ({getCbcGrade(m.score)})
              </div>

              {tab === 'marks' ? (
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={m.score}
                  onChange={(e) => {
                    const nextScore = Math.max(
                      0,
                      Math.min(100, Number(e.target.value) || 0)
                    );
                    setMarks((prev) =>
                      prev.map((row) =>
                        row.id === m.id ? { ...row, score: nextScore } : row
                      )
                    );
                  }}
                  style={{
                    width: 84,
                    padding: '8px 10px',
                    borderRadius: 10,
                    border: '2px solid #1d4ed8',
                    fontWeight: 800,
                    fontSize: 16,
                    textAlign: 'right',
                  }}
                />
              ) : (
                <div style={{ fontWeight: 900, color: '#1d4ed8' }}>
                  {m.score}/100
                </div>
              )}
            </div>
          ))}
        </div>

        <div
          style={{
            marginTop: 16,
            paddingTop: 12,
            borderTop: '2px solid #dbeafe',
            fontWeight: 900,
            color: '#071b46',
          }}
        >
          Total: {totalScore} | Avg: {avgScore}
        </div>
      </div>
    </div>
  );
  
    <div className="kcs-report-sheet">
      {/* Your existing Marks / Reports / Exit UI goes here */}
    </div>
  );
}
