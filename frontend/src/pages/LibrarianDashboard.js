import { useState, useEffect, useCallback } from 'react';
import { getAllBorrows, markReturned, addBook, getAllBooks } from '../api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';

const TABS = ['Borrow Records', 'Manage Books'];

export default function LibrarianDashboard() {
  const [tab, setTab]           = useState(0);
  const [borrows, setBorrows]   = useState([]);
  const [books, setBooks]       = useState([]);
  const [loading, setLoading]   = useState(true);
  const [marking, setMarking]   = useState(null);
  const [newBook, setNewBook]   = useState({ title:'', author:'' });
  const [adding, setAdding]     = useState(false);
  const [search, setSearch]     = useState('');
  const { showToast } = useToast();
  const { user } = useAuth();

  const loadBorrows = useCallback(async () => {
    setLoading(true);
    try { const { data } = await getAllBorrows(); setBorrows(data); }
    catch { showToast('Failed to load records', 'error'); }
    finally { setLoading(false); }
  }, [showToast]);

  const loadBooks = useCallback(async () => {
    setLoading(true);
    try { const { data } = await getAllBooks(); setBooks(data); }
    catch { showToast('Failed to load books', 'error'); }
    finally { setLoading(false); }
  }, [showToast]);

  useEffect(() => { tab === 0 ? loadBorrows() : loadBooks(); }, [tab, loadBorrows, loadBooks]);

  const handleReturn = async (id) => {
    setMarking(id);
    try {
      await markReturned(id);
      showToast('Book marked as returned!');
      loadBorrows();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    } finally { setMarking(null); }
  };

  const handleAddBook = async (e) => {
    e.preventDefault();
    if (!newBook.title || !newBook.author) return showToast('Fill both fields', 'error');
    setAdding(true);
    try {
      await addBook(newBook);
      showToast(`"${newBook.title}" added to library!`);
      setNewBook({ title:'', author:'' });
      loadBooks();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed', 'error');
    } finally { setAdding(false); }
  };

  const total    = borrows.length;
  const active   = borrows.filter(b => !b.returned).length;
  const returned = borrows.filter(b => b.returned).length;
  const available= books.filter(b => b.available).length;

  const filtered = borrows.filter(b =>
    b.student?.name.toLowerCase().includes(search.toLowerCase()) ||
    b.book?.title.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div style={page}>
      {/* Header */}
      <div style={header}>
        <div>
          <h1 style={pageTitle}>Librarian Panel 🏛️</h1>
          <p style={pageSub}>Manage books and borrowing records</p>
        </div>
        <div style={statsRow}>
          <StatCard icon="📋" label="Total Borrows" value={total}    color="#1a6b72" />
          <StatCard icon="📖" label="Active"         value={active}   color="#c9a84c" />
          <StatCard icon="✅" label="Returned"        value={returned} color="#1a7c5c" />
          <StatCard icon="📚" label="Available"       value={available} color="#6b4c1a" />
        </div>
      </div>

      {/* Tabs */}
      <div style={tabRow}>
        {TABS.map((t, i) => (
          <button key={i} onClick={() => setTab(i)} style={{ ...tabBtn, ...(tab===i ? tabActive : {}) }}>
            {i===0 ? '📋 ' : '📚 '}{t}
          </button>
        ))}
      </div>

      {/* Borrow Records Tab */}
      {tab === 0 && (
        <div style={{ animation:'fadeIn .3s ease' }}>
          <div style={searchWrap}>
            <span style={searchIcon}>🔍</span>
            <input placeholder="Search by student or book…" value={search}
              onChange={e => setSearch(e.target.value)} style={searchInput} />
          </div>

          {loading ? <TableSkeleton /> : (
            <div style={tableWrap}>
              <table style={table}>
                <thead>
                  <tr>
                    {['Student','Email','Book','Author','Borrowed On','Status','Action'].map(h => (
                      <th key={h} style={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0
                    ? <tr><td colSpan={7} style={{ textAlign:'center', padding:40, color:'#aaa' }}>No records found</td></tr>
                    : filtered.map((b, i) => (
                      <BorrowRow key={b._id} borrow={b} index={i}
                        onReturn={() => handleReturn(b._id)}
                        loading={marking === b._id} />
                    ))
                  }
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Manage Books Tab */}
      {tab === 1 && (
        <div style={{ animation:'fadeIn .3s ease' }}>
          {/* Add Book Form */}
          <div style={addCard}>
            <h3 style={{ fontFamily:'Playfair Display,serif', fontSize:18, color:'#1a1a2e', marginBottom:16 }}>Add New Book</h3>
            <form onSubmit={handleAddBook} style={addForm}>
              <input placeholder="Book title" value={newBook.title}
                onChange={e => setNewBook(p => ({ ...p, title: e.target.value }))}
                style={addInput} />
              <input placeholder="Author name" value={newBook.author}
                onChange={e => setNewBook(p => ({ ...p, author: e.target.value }))}
                style={addInput} />
              <button type="submit" style={{ ...addBtn, opacity: adding ? .7 : 1 }} disabled={adding}>
                {adding ? 'Adding…' : '+ Add Book'}
              </button>
            </form>
          </div>

          {/* Books Table */}
          <h3 style={sectionLabel}>All Books ({books.length})</h3>
          {loading ? <TableSkeleton /> : (
            <div style={tableWrap}>
              <table style={table}>
                <thead>
                  <tr>
                    {['#','Title','Author','Status'].map(h => <th key={h} style={th}>{h}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {books.length === 0
                    ? <tr><td colSpan={4} style={{ textAlign:'center', padding:40, color:'#aaa' }}>No books yet</td></tr>
                    : books.map((b, i) => (
                      <tr key={b._id} style={{ animation:`fadeIn .3s ease ${i * 0.03}s both` }}>
                        <td style={td}>{i+1}</td>
                        <td style={{ ...td, fontWeight:600 }}>{b.title}</td>
                        <td style={{ ...td, color:'#666' }}>{b.author}</td>
                        <td style={td}>
                          <span style={{ ...chip, background: b.available ? '#e0f7ef' : '#fff8e0', color: b.available ? '#1a7c5c' : '#8a6d22' }}>
                            {b.available ? '● Available' : '● Borrowed'}
                          </span>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function BorrowRow({ borrow, index, onReturn, loading }) {
  const [hover, setHover] = useState(false);
  return (
    <tr
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{ background: hover ? '#f8f9ff' : '#fff', transition:'background .2s', animation:`fadeIn .3s ease ${index * 0.03}s both` }}
    >
      <td style={{ ...td, fontWeight:600 }}>{borrow.student?.name}</td>
      <td style={{ ...td, color:'#666', fontSize:13 }}>{borrow.student?.email}</td>
      <td style={{ ...td, fontWeight:500 }}>{borrow.book?.title}</td>
      <td style={{ ...td, color:'#888', fontSize:13 }}>{borrow.book?.author}</td>
      <td style={{ ...td, color:'#888', fontSize:13 }}>
        {new Date(borrow.borrowedAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })}
      </td>
      <td style={td}>
        <span style={{ ...chip, background: borrow.returned ? '#e0f7ef' : '#fff8e0', color: borrow.returned ? '#1a7c5c' : '#8a6d22' }}>
          {borrow.returned ? '✓ Returned' : '⏳ Pending'}
        </span>
      </td>
      <td style={td}>
        {borrow.returned
          ? <span style={{ fontSize:13, color:'#aaa' }}>Done</span>
          : <button onClick={onReturn} disabled={loading} style={{ ...returnBtn, opacity: loading ? .7 : 1 }}>
              {loading ? 'Updating…' : 'Mark Returned'}
            </button>
        }
      </td>
    </tr>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div style={{ ...statCard, borderTop:`3px solid ${color}` }}>
      <span style={{ fontSize:20 }}>{icon}</span>
      <div>
        <div style={{ fontSize:22, fontWeight:700, color, lineHeight:1 }}>{value}</div>
        <div style={{ fontSize:12, color:'#888', marginTop:2 }}>{label}</div>
      </div>
    </div>
  );
}

function TableSkeleton() {
  return (
    <div style={{ display:'flex', flexDirection:'column', gap:8, marginTop:8 }}>
      {[...Array(5)].map((_, i) => (
        <div key={i} style={{ height:52, borderRadius:8, background:'linear-gradient(90deg,#e8e5de 25%,#f0ede6 50%,#e8e5de 75%)', backgroundSize:'400px 100%', animation:'shimmer 1.4s ease infinite' }} />
      ))}
    </div>
  );
}

const page        = { maxWidth:1200, margin:'0 auto', padding:'32px 24px', fontFamily:'Inter,sans-serif' };
const header      = { display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:20, marginBottom:28 };
const pageTitle   = { fontFamily:'Playfair Display,serif', fontSize:26, fontWeight:700, color:'#1a1a2e' };
const pageSub     = { fontSize:14, color:'#888', marginTop:4 };
const statsRow    = { display:'flex', gap:12, flexWrap:'wrap' };
const statCard    = { display:'flex', alignItems:'center', gap:12, background:'#fff', padding:'12px 16px', borderRadius:12, boxShadow:'0 2px 10px rgba(0,0,0,.07)', minWidth:110 };
const tabRow      = { display:'flex', gap:8, marginBottom:20 };
const tabBtn      = { padding:'9px 20px', border:'2px solid #e0e0e0', borderRadius:25, cursor:'pointer', fontSize:13, fontWeight:600, color:'#666', background:'#fff', transition:'all .2s' };
const tabActive   = { background:'#1a1a2e', color:'#fff', borderColor:'#1a1a2e' };
const searchWrap  = { position:'relative', marginBottom:16 };
const searchIcon  = { position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, pointerEvents:'none' };
const searchInput = { width:'100%', padding:'11px 14px 11px 40px', border:'1.5px solid #e0e0e0', borderRadius:12, fontSize:14, outline:'none', background:'#fff', color:'#1a1a2e' };
const tableWrap   = { background:'#fff', borderRadius:14, overflow:'auto', boxShadow:'0 2px 12px rgba(26,26,46,.08)' };
const table       = { width:'100%', borderCollapse:'collapse' };
const th          = { padding:'13px 16px', background:'#1a1a2e', color:'#c9a84c', fontSize:12, fontWeight:700, textTransform:'uppercase', letterSpacing:.5, textAlign:'left', whiteSpace:'nowrap' };
const td          = { padding:'13px 16px', borderBottom:'1px solid #f0f0f0', fontSize:14, color:'#1a1a2e' };
const chip        = { display:'inline-block', padding:'3px 10px', borderRadius:20, fontSize:12, fontWeight:600 };
const returnBtn   = { padding:'6px 14px', background:'linear-gradient(135deg,#1a6b72,#1a7c5c)', color:'#fff', border:'none', borderRadius:8, fontSize:12, fontWeight:600, cursor:'pointer', whiteSpace:'nowrap' };
const addCard     = { background:'#fff', borderRadius:14, padding:'20px 24px', boxShadow:'0 2px 12px rgba(26,26,46,.08)', marginBottom:24 };
const addForm     = { display:'flex', gap:12, flexWrap:'wrap' };
const addInput    = { flex:1, minWidth:180, padding:'10px 14px', border:'1.5px solid #e0e0e0', borderRadius:10, fontSize:14, outline:'none', color:'#1a1a2e' };
const addBtn      = { padding:'10px 22px', background:'linear-gradient(135deg,#1a1a2e,#1a6b72)', color:'#fff', border:'none', borderRadius:10, fontSize:14, fontWeight:600, cursor:'pointer' };
const sectionLabel= { fontSize:15, fontWeight:700, color:'#4a4a6a', margin:'0 0 12px', display:'flex', alignItems:'center', gap:8 };
