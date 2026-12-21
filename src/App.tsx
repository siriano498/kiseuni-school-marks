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
DEMO_USERS, types, and helpers here if they aren't in another file.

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

  return (
    <div className="kcs-report-sheet">
      {/* Your existing Marks / Reports / Exit UI goes here */}
    </div>
  );
}
