import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getReports, deleteReport } from '../utils/api.js'
import { format } from 'date-fns'

const urgencyMap = {
  routine: { label:'Routine', color:'var(--green)', bg:'rgba(0,214,143,0.08)', border:'rgba(0,214,143,0.2)' },
  soon:    { label:'See Doctor Soon', color:'var(--yellow)', bg:'rgba(255,184,48,0.08)', border:'rgba(255,184,48,0.2)' },
  urgent:  { label:'Urgent', color:'var(--red)', bg:'rgba(255,77,109,0.08)', border:'rgba(255,77,109,0.25)' },
}

export default function History() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [deleteId, setDeleteId] = useState(null)

  const load = () => getReports().then(r=>{setReports(r);setLoading(false)}).catch(()=>setLoading(false))
  useEffect(()=>{load()},[])

  const handleDelete = async (id) => { await deleteReport(id); setDeleteId(null); load() }
  const filtered = filter==='all' ? reports : reports.filter(r=>r.urgency===filter)

  if (loading) return <div style={{color:'var(--text2)',padding:'60px 0',display:'flex',alignItems:'center',gap:'12px'}}><Spinner/>Loading…</div>

  return (
    <div style={{display:'flex',flexDirection:'column',gap:'22px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',flexWrap:'wrap',gap:'16px'}}>
        <div>
          <p style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--accent)',marginBottom:'4px'}}>All Reports</p>
          <h1 style={{fontSize:'2rem',fontWeight:'800',color:'var(--text)',letterSpacing:'-0.5px'}}>History</h1>
        </div>
        <Link to="/analyze" style={btnStyle}>+ New Analysis</Link>
      </div>

      <div style={{display:'flex',gap:'6px',flexWrap:'wrap'}}>
        {['all','routine','soon','urgent'].map(f=>(
          <button key={f} onClick={()=>setFilter(f)} style={{background:filter===f?'rgba(0,194,255,0.08)':'var(--surface)',border:filter===f?'1px solid rgba(0,194,255,0.3)':'1px solid var(--border)',borderRadius:'8px',padding:'6px 14px',fontSize:'0.78rem',color:filter===f?'var(--accent)':'var(--text2)',fontWeight:'500',cursor:'pointer'}}>
            {f==='all'?`All (${reports.length})`:f==='routine'?`Routine (${reports.filter(r=>r.urgency==='routine').length})`:f==='soon'?`See Doctor (${reports.filter(r=>r.urgency==='soon').length})`:`Urgent (${reports.filter(r=>r.urgency==='urgent').length})`}
          </button>
        ))}
      </div>

      {filtered.length===0 ? (
        <div style={{background:'var(--surface)',border:'1px dashed var(--border2)',borderRadius:'var(--radius-lg)',padding:'48px',textAlign:'center',color:'var(--text2)',display:'flex',flexDirection:'column',alignItems:'center',gap:'14px'}}>
          <p>{reports.length===0?'No reports yet.':'No reports match this filter.'}</p>
          {reports.length===0 && <Link to="/analyze" style={btnStyle}>+ Analyze First Report</Link>}
        </div>
      ) : (
        <div style={{display:'flex',flexDirection:'column',gap:'7px'}}>
          {filtered.map(r=>{
            const u = urgencyMap[r.urgency]||urgencyMap.routine
            return (
              <div key={r.id} style={{display:'flex',background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',overflow:'hidden'}}>
                <Link to={`/report/${r.id}`} style={{flex:1,padding:'16px 20px',display:'flex',flexDirection:'column',gap:'7px',textDecoration:'none'}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'12px'}}>
                    <span style={{fontSize:'0.9rem',fontWeight:'600',color:'var(--text)'}}>{r.report_name}</span>
                    <span style={{fontSize:'0.65rem',fontWeight:'700',letterSpacing:'0.8px',textTransform:'uppercase',padding:'3px 10px',borderRadius:'20px',background:u.bg,color:u.color,border:`1px solid ${u.border}`,whiteSpace:'nowrap'}}>{u.label}</span>
                  </div>
                  <p style={{fontSize:'0.82rem',color:'var(--text2)',lineHeight:'1.6'}}>{r.summary?.slice(0,130)}…</p>
                  <div style={{display:'flex',gap:'16px',fontSize:'0.72rem',color:'var(--text3)',fontFamily:'var(--mono)'}}>
                    <span>{r.findings_count} findings</span>
                    <span>{format(new Date(r.created_at),'MMM d, yyyy · HH:mm')}</span>
                  </div>
                </Link>
                <button onClick={()=>setDeleteId(r.id)} style={{padding:'0 16px',border:'none',borderLeft:'1px solid var(--border)',background:'transparent',color:'var(--text3)',cursor:'pointer',fontSize:'1rem'}} title="Delete">🗑</button>
              </div>
            )
          })}
        </div>
      )}

      {deleteId && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000}}>
          <div style={{background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius-lg)',padding:'32px',maxWidth:'360px',width:'90%',display:'flex',flexDirection:'column',gap:'12px'}}>
            <h3 style={{fontSize:'1.05rem',fontWeight:'700',color:'var(--text)'}}>Delete Report</h3>
            <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.6'}}>This will permanently remove this report. This cannot be undone.</p>
            <div style={{display:'flex',gap:'10px',justifyContent:'flex-end',marginTop:'8px'}}>
              <button onClick={()=>setDeleteId(null)} style={{padding:'8px 16px',background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'8px',color:'var(--text2)',fontSize:'0.85rem',cursor:'pointer'}}>Cancel</button>
              <button onClick={()=>handleDelete(deleteId)} style={{padding:'8px 16px',background:'var(--red)',border:'none',borderRadius:'8px',color:'white',fontSize:'0.85rem',fontWeight:'600',cursor:'pointer'}}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const btnStyle = {display:'inline-flex',alignItems:'center',gap:'6px',background:'linear-gradient(135deg,var(--accent),#0066FF)',color:'white',border:'none',borderRadius:'9px',padding:'9px 18px',fontSize:'0.85rem',fontWeight:'600',textDecoration:'none'}
const Spinner = () => <span style={{width:'16px',height:'16px',borderRadius:'50%',border:'2px solid var(--border2)',borderTopColor:'var(--accent)',animation:'spin 0.8s linear infinite',display:'inline-block'}} />
