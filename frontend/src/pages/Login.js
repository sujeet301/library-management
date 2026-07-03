import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Login() {
  const [form, setForm]     = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login }  = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handle = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return showToast('Fill in all fields', 'error');
    setLoading(true);
    try {
      const { data } = await loginApi(form);
      login(data.user);
      showToast(`Welcome back, ${data.user.name}!`);
      navigate(data.user.role === 'librarian' ? '/librarian' : '/student');
    } catch (err) {
      showToast(err.response?.data?.message || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={pageStyle}>
      {/* Left decorative panel */}
      <div style={leftPanel}>
        <div style={leftInner}>
          <div style={bigIcon}>📚</div>
          <h1 style={leftTitle}>Library Management System</h1>
          <p style={leftSub}>Your gateway to knowledge — browse, borrow, and track books effortlessly.</p>
          <div style={decorDots}>
            {[...Array(5)].map((_, i) => <span key={i} style={{ ...dot, opacity: .3 + i * .14 }} />)}
          </div>
        </div>
      </div>

      {/* Right form panel */}
      <div style={rightPanel}>
        <div style={card}>
          <h2 style={cardTitle}>Sign In</h2>
          <p style={cardSub}>Enter your credentials to continue</p>

          <form onSubmit={handle} style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <Field label="Email" type="email" value={form.email}
              onChange={v => setForm(p => ({ ...p, email: v }))} placeholder="you@example.com" />
            <Field label="Password" type="password" value={form.password}
              onChange={v => setForm(p => ({ ...p, password: v }))} placeholder="••••••••" />

            <button type="submit" style={{ ...submitBtn, opacity: loading ? .7 : 1 }} disabled={loading}>
              {loading ? <span style={spinStyle} /> : 'Sign In'}
            </button>
          </form>

          <p style={switchText}>
            Don't have an account?{' '}
            <Link to="/signup" style={linkStyle}>Create one</Link>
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
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          ...inputStyle,
          borderColor: focused ? '#1a6b72' : '#ddd',
          boxShadow: focused ? '0 0 0 3px rgba(26,107,114,.12)' : 'none',
        }}
      />
    </div>
  );
}

const pageStyle   = { display:'flex', minHeight:'100vh', fontFamily:'Inter,sans-serif' };
const leftPanel   = { flex:1, background:'linear-gradient(135deg,#1a1a2e 0%,#1a6b72 100%)', display:'flex', alignItems:'center', justifyContent:'center', padding:48 };
const leftInner   = { maxWidth:380, animation:'fadeUp .6s ease' };
const bigIcon     = { fontSize:64, marginBottom:24 };
const leftTitle   = { fontFamily:'Playfair Display,serif', color:'#c9a84c', fontSize:32, fontWeight:700, lineHeight:1.3, marginBottom:16 };
const leftSub     = { color:'rgba(255,255,255,.7)', fontSize:16, lineHeight:1.7 };
const decorDots   = { display:'flex', gap:8, marginTop:40 };
const dot         = { width:10, height:10, borderRadius:'50%', background:'#c9a84c', display:'inline-block' };
const rightPanel  = { flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:40, background:'#f8f7f4' };
const card        = { background:'#fff', padding:'44px 40px', borderRadius:20, boxShadow:'0 20px 60px rgba(26,26,46,.12)', width:'100%', maxWidth:420, animation:'fadeUp .5s ease' };
const cardTitle   = { fontFamily:'Playfair Display,serif', fontSize:28, fontWeight:700, color:'#1a1a2e', marginBottom:6 };
const cardSub     = { color:'#888', fontSize:14, marginBottom:28 };
const labelStyle  = { display:'block', fontSize:13, fontWeight:600, color:'#4a4a6a', marginBottom:6 };
const inputStyle  = { width:'100%', padding:'11px 14px', border:'1.5px solid #ddd', borderRadius:10, fontSize:15, outline:'none', transition:'all .2s', color:'#1a1a2e', background:'#fafafa' };
const submitBtn   = { padding:'13px', background:'linear-gradient(135deg,#1a1a2e,#1a6b72)', color:'#fff', border:'none', borderRadius:10, fontSize:15, fontWeight:600, cursor:'pointer', transition:'all .2s', marginTop:4 };
const switchText  = { textAlign:'center', marginTop:20, fontSize:14, color:'#888' };
const linkStyle   = { color:'#1a6b72', fontWeight:600, textDecoration:'none' };
const spinStyle   = { width:18, height:18, border:'2px solid rgba(255,255,255,.4)', borderTopColor:'#fff', borderRadius:'50%', display:'inline-block', animation:'spin .7s linear infinite' };
