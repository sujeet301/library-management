import { useState, useEffect, useCallback } from 'react';
import { getBooks, borrowBook, getMyBooks } from '../api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const TABS = ['Browse Books', 'My Borrowed Books'];

export default function StudentDashboard() {
  const [tab, setTab]         = useState(0);
  const [books, setBooks]     = useState([]);
  const [myBooks, setMyBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [borrowing, setBorrowing] = useState(null);
  const [search, setSearch]   = useState('');
  const { showToast } = useToast();
  const { user } = useAuth();

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getBooks();
      setBooks(data);
    } catch { showToast('Failed to load books', 'error'); }
    finally { setLoading(false); }
  }, [showToast]);

  const loadMyBooks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getMyBooks();
      setMyBooks(data);
    } catch { showToast('Failed to load your books', 'error'); }
    finally { setLoading(false); }
  }, [showToast]);

  useEffect(() => { tab === 0 ? loadBooks() : loadMyBooks(); }, [tab, loadBooks, loadMyBooks]);

  const handleBorrow = async (bookId, title) => {
    setBorrowing(bookId);
    try {
      await borrowBook(bookId);
      showToast(`"${title}" borrowed successfully!`);
      loadBooks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to borrow', 'error');
    } finally { setBorrowing(null); }
  };

  const filtered = books.filter(b =>
    b.title.toLowerCase().includes(search.toLowerCase()) ||
    b.author.toLowerCase().includes(search.toLowerCase())
  );

  const active   = myBooks.filter(b => !b.returned);
  const returned = myBooks.filter(b => b.returned);

  return (
    <div style={page}>
      {/* Header */}
      <div style={header}>
        <div>
          <h1 style={pageTitle}>Welcome back, {user?.name} 👋</h1>
          <p style={pageSub}>Discover and borrow from our collection</p>
        </div>
        <div style={statsRow}>
          <StatCard icon="📚" label="Available" value={books.length} color="#1a6b72" />
          <StatCard icon="📖" label="Borrowed" value={active.length} color="#c9a84c" />
          <StatCard icon="✅" label="Returned" value={returned.length} color="#1a7c5c" />
        </div>
      </div>

      {/* Tabs */}
      <div style={tabRow}>
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} style={{ ...tabBtn, ...(tab===i ? tabActive : {}) }}>
            {i===0 ? '🔍 ' : '📋 '}{t}
          </button>
        ))}
      </div>

      {/* Search (Browse tab only) */}
      {tab === 0 && (
        <div style={searchWrap}>
          <span style={searchIcon}>🔍</span>
          <input
            placeholder="Search by title or author…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={searchInput}
          />
        </div>
      )}

      {/* Content */}
      {loading ? (
        <div style={grid}>
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : tab === 0 ? (
        filtered.length === 0
          ? <Empty text="No books match your search" />
          : <div style={grid}>
              {filtered.map((b, i) => (
                <BookCard key={b._id} book={b} index={i}
                  onBorrow={() => handleBorrow(b._id, b.title)}
                  loading={borrowing === b._id} />
              ))}
            </div>
      ) : (
        <div>
          {active.length > 0 && (
            <>
              <SectionLabel text="Currently Borrowed" />
              <div style={grid}>
                {active.map((b, i) => <MyBookCard key={b._id} borrow={b} index={i} />)}
              </div>
            </>
          )}
          {returned.length > 0 && (
            <>
              <SectionLabel text="Returned Books" />
              <div style={grid}>
                {returned.map((b, i) => <MyBookCard key={b._id} borrow={b} index={i} />)}
              </div>
            </>
          )}
          {myBooks.length === 0 && <Empty text="You haven't borrowed any books yet" />}
        </div>
      )}
    </div>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ ...statCard, borderTop: `3px solid ${color}` }}>
      <span style={{ fontSize:22 }}>{icon}</span>
      <div>
        <div style={{ fontSize:22, fontWeight:700, color, lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:12, color:'#888', marginTop:2 }}>{label}</div>
      </div>
    </div>
  );
}

function BookCard({ book, onBorrow, loading, index }) {
  const [hover, setHover] = useState(false);
  const colors = ['#1a6b72','#c9a84c','#1a7c5c','#6b4c1a','#4c1a6b','#1a4c6b'];
  const bg = colors[index % colors.length];

  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        ...bookCard,
        transform: hover ? 'translateY(-6px)' : 'translateY(0)',
        boxShadow: hover ? '0 16px 40px rgba(26,26,46,.18)' : '0 2px 12px rgba(26,26,46,.08)',
        animation: `fadeUp .4s ease ${index * 0.05}s both`,
      }}
    >
      <div style={{ ...bookCover, background: `linear-gradient(135deg,${bg}dd,${bg}88)` }}>
        <span style={{ fontSize:36 }}>📗</span>
      </div>
      <div style={bookBody}>
        <h3 style={bookTitle}>{book.title}</h3>
        <p style={bookAuthor}>by {book.author}</p>
        <div style={{ ...badge, background:'#e0f7ef', color:'#1a7c5c' }}>● Available</div>
        <button
          onClick={onBorrow}
          disabled={loading}
          style={{ ...borrowBtn, opacity: loading ? .7 : 1 }}
        >
          {loading ? 'Borrowing…' : 'Borrow Book'}
        </button>
      </div>
    </div>
  );
}

function MyBookCard({ borrow, index }) {
  const returned = borrow.returned;
  return (
    <div style={{ ...bookCard, animation:`fadeUp .4s ease ${index * 0.05}s both` }}>
      <div style={{ ...bookCover, background: returned ? 'linear-gradient(135deg,#1a7c5c,#0f4d38)' : 'linear-gradient(135deg,#c9a84c,#8a6d22)' }}>
        <span style={{ fontSize:36 }}>{returned ? '✅' : '📖'}</span>
      </div>
      <div style={bookBody}>
        <h3 style={bookTitle}>{borrow.book?.title}</h3>
        <p style={bookAuthor}>by {borrow.book?.author}</p>
        <div style={{ ...badge, background: returned ? '#e0f7ef' : '#fff8e0', color: returned ? '#1a7c5c' : '#8a6d22' }}>
          {returned ? '✓ Returned' : '⏳ Not Returned'}
        </div>
        <p style={{ fontSize:12, color:'#aaa', marginTop:8 }}>
          Borrowed {new Date(borrow.borrowedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
        </p>
        {returned && borrow.returnedAt && (
          <p style={{ fontSize:12, color:'#aaa' }}>
            Returned {new Date(borrow.returnedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
          </p>
        )}
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div style={{ ...bookCard, overflow:'hidden' }}>
      <div style={{ height:110, background:'linear-gradient(90deg,#e8e5de 25%,#f0ede6 50%,#e8e5de 75%)', backgroundSize:'400px 100%', animation:'shimmer 1.4s ease infinite' }} />
      <div style={{ padding:16, display:'flex', flexDirection:'column', gap:8 }}>
        {[80, 60, 40, 100].map((w, i) => (
          <div key={i} style={{ height:12, width:`${w}%`, borderRadius:6, background:'linear-gradient(90deg,#e8e5de 25%,#f0ede6 50%,#e8e5de 75%)', backgroundSize:'400px 100%', animation:'shimmer 1.4s ease infinite' }} />
        ))}
      </div>
    </div>
  );
}

function SectionLabel({ text }) {
  return <h3 style={{ fontSize:15, fontWeight:700, color:'#4a4a6a', margin:'24px 0 12px', display:'flex', alignItems:'center', gap:8 }}>
    <span style={{ width:4, height:16, background:'#1a6b72', borderRadius:2, display:'inline-block' }} />
    {text}
  </h3>;
}

function Empty({ text }) {
  return <div style={{ textAlign:'center', padding:'60px 20px', color:'#aaa' }}>
    <div style={{ fontSize:48, marginBottom:12 }}>📭</div>
    <p style={{ fontSize:15 }}>{text}</p>
  </div>;
}

const page       = { maxWidth:1100, margin:'0 auto', padding:'32px 24px', fontFamily:'Inter,sans-serif' };
const header     = { display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:20, marginBottom:28 };
const pageTitle  = { fontFamily:'Playfair Display,serif', fontSize:26, fontWeight:700, color:'#1a1a2e' };
const pageSub    = { fontSize:14, color:'#888', marginTop:4 };
const statsRow   = { display:'flex', gap:12, flexWrap:'wrap' };
const statCard   = { display:'flex', alignItems:'center', gap:12, background:'#fff', padding:'12px 18px', borderRadius:12, boxShadow:'0 2px 10px rgba(0,0,0,.07)', minWidth:110 };
const tabRow     = { display:'flex', gap:8, marginBottom:20 };
const tabBtn     = { padding:'9px 20px', border:'2px solid #e0e0e0', borderRadius:25, cursor:'pointer', fontSize:13, fontWeight:600, color:'#666', background:'#fff', transition:'all .2s' };
const tabActive  = { background:'#1a1a2e', color:'#fff', borderColor:'#1a1a2e' };
const searchWrap = { position:'relative', marginBottom:20 };
const searchIcon = { position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' };
const searchInput= { width:'100%', padding:'11px 14px 11px 40px', border:'1.5px solid #e0e0e0', borderRadius:12, fontSize:14, outline:'none', background:'#fff', color:'#1a1a2e', transition:'border .2s' };
const grid       = { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(220px,1fr))', gap:18 };
const bookCard   = { background:'#fff', borderRadius:14, overflow:'hidden', transition:'all .25s cubic-bezier(.4,0,.2,1)', cursor:'default' };
const bookCover  = { height:110, display:'flex', alignItems:'center', justifyContent:'center' };
const bookBody   = { padding:'14px 16px 16px' };
const bookTitle  = { fontSize:14, fontWeight:700, color:'#1a1a2e', lineHeight:1.4, marginBottom:4, display:'-webkit-box', WebkitLineClamp:2, WebkitBoxOrient:'vertical', overflow:'hidden' };
const bookAuthor = { fontSize:12, color:'#888', marginBottom:8 };
const badge      = { display:'inline-block', padding:'3px 10px', borderRadius:20, fontSize:11, fontWeight:600 };
const borrowBtn  = { marginTop:10, width:'100%', padding:'9px', background:'linear-gradient(135deg,#1a1a2e,#1a6b72)', color:'#fff', border:'none', borderRadius:8, fontSize:13, fontWeight:600, cursor:'pointer', transition:'all .2s' };
