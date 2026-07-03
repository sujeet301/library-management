import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup as signupApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Signup() {
  const [form, setForm] = useState({ name:'', email:'', password:'', role:'student' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return showToast('Fill in all fields', 'error');
    setLoading(true);
    try {
      const { data } = await signupApi(form);
      login(data.user);
      showToast(`Welcome, ${data.user.name}!`);
      navigate(data.user.role === 'librarian' ? '/librarian' : '/student');
    } catch (err) {
      showToast(err.response?.data?.message || 'Signup failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  const set = (k) => (v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <div style={pageStyle}>
      <div style={leftPanel}>
        <div style={{ animation:'fadeUp .6s ease', maxWidth:380 }}>
          <div style={{ fontSize:64, marginBottom:24 }}>📖</div>
          <h1 style={leftTitle}>Join the Library</h1>
          <p style={leftSub}>Create your account and start exploring thousands of books available for borrowing.</p>
          <div style={{ display:'flex', gap:16, marginTop:40 }}>
            {['Student', 'Librarian'].map(r => (
              <div key={r} style={roleCard}>
                <span style={{ fontSize:24 }}>{r === 'Student' ? '🎓' : '🏛️'}</span>
                <span style={{ color:'rgba(255,255,255,.8)', fontSize:13, marginTop:4 }}>{r}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={rightPanel}>
        <div style={card}>
          <h2 style={cardTitle}>Create Account</h2>
          <p style={cardSub}>Fill in the details below to get started</p>

          <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <Field label="Full Name" type="text" value={form.name} onChange={set('name')} placeholder="John Doe" />
            <Field label="Email" type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
            <Field label="Password" type="password" value={form.password} onChange={set('password')} placeholder="••••••••" />

            <div>
              <label style={labelStyle}>Role</label>
              <div style={{ display:'flex', gap:10 }}>
                {['student','librarian'].map(r => (
                  <button
                    key={r} type="button"
                    onClick={() => setForm(p => ({ ...p, role: r }))}
                    style={{
                      ...roleBtn,
                      background: form.role === r ? '#1a6b72' : '#f0f0f0',
                      color:      form.role === r ? '#fff' : '#555',
                      border:     form.role === r ? '2px solid #1a6b72' : '2px solid transparent',
                    }}
                  >
                    {r === 'student' ? '🎓' : '🏛️'} {r.charAt(0).toUpperCase() + r.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" style={{ ...submitBtn, opacity: loading ? .7 : 1 }} disabled={loading}>
              {loading ? <span style={spinStyle} /> : 'Create Account'}
            </button>
          </form>

          <p style={switchText}>
            Already have an account?{' '}
            <Link to="/login" style={linkStyle}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

function Field({ label, type, value, onChange, placeholder }) {
  const [focused, setFocused] = useState(false);
  return (
    <div>
      <label style={labelStyle}>{label}</label>
      <input type={type} value={value} placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={{ ...inputStyle, borderColor: focused ? '#1a6b72' : '#ddd', boxShadow: focused ? '0 0 0 3px rgba(26,107,114,.12)' : 'none' }} />
    </div>
  );
}

const pageStyle  = { display:'flex', minHeight:'100vh', fontFamily:'Inter,sans-serif' };
const leftPanel  = { flex:1, background:'linear-gradient(135deg,#1a1a2e 0%,#1a6b72 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:48 };
const leftTitle  = { fontFamily:'Playfair Display,serif', color:'#c9a84c', fontSize:32, fontWeight:700, lineHeight:1.3, marginBottom:16 };
const leftSub    = { color:'rgba(255,255,255,.7)', fontSize:15, lineHeight:1.7 };
const roleCard   = { display:'flex', flexDirection:'column', alignItems:'center', padding:'12px 20px', background:'rgba(255,255,255,.1)', borderRadius:10, gap:4 };
const rightPanel = { flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:40, background:'#f8f7f4' };
const card       = { background:'#fff', padding:'40px 36px', borderRadius:20, boxShadow:'0 20px 60px rgba(26,26,46,.12)', width:'100%', maxWidth:420, animation:'fadeUp .5s ease' };
const cardTitle  = { fontFamily:'Playfair Display,serif', fontSize:26, fontWeight:700, color:'#1a1a2e', marginBottom:6 };
const cardSub    = { color:'#888', fontSize:14, marginBottom:24 };
const labelStyle = { display:'block', fontSize:13, fontWeight:600, color:'#4a4a6a', marginBottom:6 };
const inputStyle = { width:'100%', padding:'11px 14px', border:'1.5px solid #ddd', borderRadius:10, fontSize:15, outline:'none', transition:'all .2s', color:'#1a1a2e', background:'#fafafa' };
const roleBtn    = { flex:1, padding:'10px', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .2s' };
const submitBtn  = { padding:'13px', background:'linear-gradient(135deg,#1a1a2e,#1a6b72)', color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:600, cursor:'pointer', marginTop:4 };
const switchText = { textAlign:'center', marginTop:20, fontSize:14, color:'#888' };
const linkStyle  = { color:'#1a6b72', fontWeight:600, textDecoration:'none' };
const spinStyle  = { width:18, height:18, border:'2px solid rgba(255,255,255,.4)', borderTopColor:'#fff', borderRadius:'50%', display:'inline-block', animation:'spin .7s linear infinite' };
