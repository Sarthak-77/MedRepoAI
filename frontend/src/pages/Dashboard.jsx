import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getStats, getReports } from '../utils/api.js'
import { formatDistanceToNow } from 'date-fns'

const urgencyMap = {
  routine: { label:'Routine', color:'var(--green)', bg:'rgba(0,214,143,0.08)', border:'rgba(0,214,143,0.2)' },
  soon:    { label:'See Doctor Soon', color:'var(--yellow)', bg:'rgba(255,184,48,0.08)', border:'rgba(255,184,48,0.2)' },
  urgent:  { label:'Urgent', color:'var(--red)', bg:'rgba(255,77,109,0.08)', border:'rgba(255,77,109,0.25)' },
}

export default function Dashboard() {
  const [stats, setStats] = useState(null)
  const [recent, setRecent] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([getStats(), getReports()]).then(([s,r]) => { setStats(s); setRecent(r.slice(0,3)); setLoading(false) }).catch(()=>setLoading(false))
  }, [])

  if (loading) return <div style={{color:'var(--text2)',padding:'60px 0',display:'flex',alignItems:'center',gap:'12px'}}><Spinner />Loading…</div>

  return (
    <div style={{display:'flex',flexDirection:'column',gap:'28px'}}>
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-end',flexWrap:'wrap',gap:'16px'}}>
        <div>
          <p style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--accent)',marginBottom:'4px'}}>Overview</p>
          <h1 style={{fontSize:'2rem',fontWeight:'800',color:'var(--text)',letterSpacing:'-0.5px'}}>Dashboard</h1>
        </div>
        <Link to="/analyze" style={btnStyle}>+ Analyze New Report</Link>
      </div>

      {stats && (
        <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'10px'}}>
          {[
            {label:'Total Reports',value:stats.total,color:'var(--accent)'},
            {label:'Routine',value:stats.routine,color:'var(--green)'},
            {label:'See Doctor Soon',value:stats.soon,color:'var(--yellow)'},
            {label:'Urgent',value:stats.urgent,color:'var(--red)'},
          ].map(c=>(
            <div key={c.label} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'18px 20px'}}>
              <div style={{fontSize:'1.7rem',fontWeight:'800',color:c.color,letterSpacing:'-1px'}}>{c.value}</div>
              <div style={{fontSize:'0.78rem',color:'var(--text2)',marginTop:'4px'}}>{c.label}</div>
            </div>
          ))}
        </div>
      )}

      {stats?.total === 0 && (
        <div style={{background:'var(--surface)',border:'1px dashed var(--border2)',borderRadius:'var(--radius-lg)',padding:'52px 40px',textAlign:'center',display:'flex',flexDirection:'column',alignItems:'center',gap:'12px'}}>
          <h2 style={{fontSize:'1.2rem',fontWeight:'700',color:'var(--text)'}}>No reports yet</h2>
          <p style={{color:'var(--text2)',fontSize:'0.875rem',maxWidth:'360px',lineHeight:'1.7'}}>Upload your first medical report to get a clear, plain-language explanation of your results.</p>
          <Link to="/analyze" style={{...btnStyle,marginTop:'8px'}}>+ Analyze First Report</Link>
        </div>
      )}

      {recent.length > 0 && (
        <div style={{display:'flex',flexDirection:'column',gap:'10px'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}>
            <h2 style={{fontSize:'1rem',fontWeight:'700',color:'var(--text)'}}>Recent Reports</h2>
            <Link to="/history" style={{fontSize:'0.82rem',color:'var(--accent)'}}>View all →</Link>
          </div>
          {recent.map(r => {
            const u = urgencyMap[r.urgency] || urgencyMap.routine
            return (
              <Link to={`/report/${r.id}`} key={r.id} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'16px 20px',display:'flex',flexDirection:'column',gap:'7px',textDecoration:'none'}}>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:'12px'}}>
                  <span style={{fontSize:'0.9rem',fontWeight:'600',color:'var(--text)'}}>{r.report_name}</span>
                  <span style={{fontSize:'0.65rem',fontWeight:'700',letterSpacing:'0.8px',textTransform:'uppercase',padding:'3px 10px',borderRadius:'20px',background:u.bg,color:u.color,border:`1px solid ${u.border}`,whiteSpace:'nowrap'}}>{u.label}</span>
                </div>
                <p style={{fontSize:'0.82rem',color:'var(--text2)',lineHeight:'1.6'}}>{r.summary?.slice(0,130)}…</p>
                <div style={{display:'flex',justifyContent:'space-between',fontSize:'0.73rem',color:'var(--text3)',fontFamily:'var(--mono)'}}>
                  <span>{r.findings_count} findings</span>
                  <span>{formatDistanceToNow(new Date(r.created_at),{addSuffix:true})}</span>
                </div>
              </Link>
            )
          })}
        </div>
      )}

      <div style={{display:'flex',alignItems:'flex-start',gap:'10px',background:'rgba(255,184,48,0.05)',border:'1px solid rgba(255,184,48,0.15)',borderRadius:'var(--radius)',padding:'13px 16px',fontSize:'0.8rem',color:'var(--text2)',lineHeight:'1.6'}}>
        <span style={{color:'var(--yellow)',flexShrink:0}}>⚠</span>
        <span><strong style={{color:'var(--yellow)'}}>Educational tool only.</strong> MedRepoAI explains medical reports in simple language. It does not provide diagnoses. Always consult a qualified healthcare professional.</span>
      </div>
    </div>
  )
}

const btnStyle = {display:'inline-flex',alignItems:'center',gap:'6px',background:'linear-gradient(135deg,var(--accent),#0066FF)',color:'white',border:'none',borderRadius:'9px',padding:'9px 18px',fontSize:'0.85rem',fontWeight:'600',textDecoration:'none'}
const Spinner = () => <span style={{width:'16px',height:'16px',borderRadius:'50%',border:'2px solid var(--border2)',borderTopColor:'var(--accent)',animation:'spin 0.8s linear infinite',display:'inline-block'}} />
