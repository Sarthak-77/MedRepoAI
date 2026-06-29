import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getReport, deleteReport } from '../utils/api.js'
import { format } from 'date-fns'

const urgencyConfig = {
  routine: { label:'Routine Follow-up', bg:'rgba(0,214,143,0.08)', border:'rgba(0,214,143,0.2)', color:'var(--green)' },
  soon:    { label:'See Doctor Soon',   bg:'rgba(255,184,48,0.08)', border:'rgba(255,184,48,0.2)', color:'var(--yellow)' },
  urgent:  { label:'Urgent — See Doctor Now', bg:'rgba(255,77,109,0.08)', border:'rgba(255,77,109,0.25)', color:'var(--red)' },
}

const statusStyle = {
  normal:    { label:'NORMAL',    color:'var(--green)',  bg:'rgba(0,214,143,0.1)',  border:'rgba(0,214,143,0.25)' },
  abnormal:  { label:'ABNORMAL',  color:'var(--red)',    bg:'rgba(255,77,109,0.1)', border:'rgba(255,77,109,0.25)' },
  borderline:{ label:'BORDERLINE',color:'var(--yellow)', bg:'rgba(255,184,48,0.1)', border:'rgba(255,184,48,0.25)' },
}

function FindingCard({ f }) {
  const [open, setOpen] = useState(false)
  const st = statusStyle[f.status] || statusStyle.normal

  return (
    <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',overflow:'hidden',marginBottom:'8px'}}>
      {/* Header row */}
      <button onClick={() => setOpen(o => !o)} style={{width:'100%',padding:'16px 20px',display:'flex',justifyContent:'space-between',alignItems:'center',background:'transparent',border:'none',cursor:'pointer',gap:'12px',textAlign:'left'}}>
        <div style={{display:'flex',alignItems:'center',gap:'12px',flex:1,minWidth:0}}>
          <span style={{width:'9px',height:'9px',borderRadius:'50%',background:st.color,flexShrink:0}} />
          <div style={{flex:1,minWidth:0}}>
            <div style={{fontSize:'0.95rem',fontWeight:'700',color:'var(--text)'}}>{f.test_name}</div>
            {f.category && <div style={{fontSize:'0.72rem',color:'var(--text3)',marginTop:'1px'}}>{f.category}</div>}
          </div>
          <div style={{display:'flex',alignItems:'center',gap:'10px',flexShrink:0}}>
            {f.value && <span style={{fontSize:'0.85rem',fontWeight:'600',color:'var(--text)',fontFamily:'var(--mono)'}}>{f.value}</span>}
            <span style={{fontSize:'0.62rem',fontWeight:'700',letterSpacing:'1px',textTransform:'uppercase',padding:'3px 9px',borderRadius:'20px',background:st.bg,color:st.color,border:`1px solid ${st.border}`}}>{st.label}</span>
          </div>
        </div>
        <span style={{color:'var(--text3)',fontSize:'0.75rem',marginLeft:'8px',flexShrink:0}}>{open ? '▲' : '▼'}</span>
      </button>

      {open && (
        <div style={{borderTop:'1px solid var(--border)',padding:'20px',display:'flex',flexDirection:'column',gap:'16px'}}>
          {/* Value vs Normal Range bar */}
          <div style={{background:'var(--surface2)',borderRadius:'10px',padding:'14px 16px',display:'flex',gap:'24px',flexWrap:'wrap'}}>
            <div>
              <div style={{fontSize:'0.65rem',fontWeight:'600',letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--text3)',marginBottom:'4px'}}>Your Result</div>
              <div style={{fontSize:'1.3rem',fontWeight:'800',color:st.color,fontFamily:'var(--mono)'}}>{f.value}</div>
            </div>
            {f.normal_range && (
              <div>
                <div style={{fontSize:'0.65rem',fontWeight:'600',letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--text3)',marginBottom:'4px'}}>Normal Range</div>
                <div style={{fontSize:'1.3rem',fontWeight:'800',color:'var(--text2)',fontFamily:'var(--mono)'}}>{f.normal_range}</div>
              </div>
            )}
          </div>

          {/* Sections */}
          {[
            { label:'What This Measures', content: f.what_it_measures, icon:'🔬' },
            { label:'What Your Result Means', content: f.what_your_result_means, icon:'📋' },
            { label:'Effect on Your Body', content: f.body_impact, icon:'🫀' },
            { label:'Lifestyle Tip', content: f.lifestyle_tip, icon:'💡' },
            { label:'Action Needed', content: f.action_needed, icon:'✅' },
          ].filter(s => s.content).map(section => (
            <div key={section.label} style={{display:'flex',flexDirection:'column',gap:'5px'}}>
              <div style={{fontSize:'0.7rem',fontWeight:'700',letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--text3)',display:'flex',alignItems:'center',gap:'6px'}}>
                <span>{section.icon}</span>{section.label}
              </div>
              <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.75',margin:0}}>{section.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default function ReportDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    getReport(id)
      .then(r => { setReport(r); setLoading(false) })
      .catch(() => { setError('Report not found.'); setLoading(false) })
  }, [id])

  const handleDelete = async () => { await deleteReport(id); navigate('/history') }

  if (loading) return <div style={{color:'var(--text2)',padding:'60px 0'}}>Loading…</div>
  if (error) return <div style={{color:'var(--red)',padding:'40px 0'}}>{error} <Link to="/history" style={{color:'var(--accent)'}}>← Back</Link></div>

  const u = urgencyConfig[report.urgency] || urgencyConfig.routine
  const findings = report.findings || []
  const categories = ['All', ...new Set(findings.map(f => f.category).filter(Boolean))]
  const filtered = activeCategory === 'All' ? findings : findings.filter(f => f.category === activeCategory)
  const abnormalCount = findings.filter(f => f.status === 'abnormal').length
  const normalCount = findings.filter(f => f.status === 'normal').length

  return (
    <div style={{display:'flex',flexDirection:'column',gap:'22px'}}>
      {/* Top bar */}
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',flexWrap:'wrap',gap:'12px'}}>
        <div>
          <Link to="/history" style={{fontSize:'0.8rem',color:'var(--text3)',display:'inline-flex',alignItems:'center',gap:'5px',marginBottom:'8px',textDecoration:'none'}}>← History</Link>
          <h1 style={{fontSize:'1.6rem',fontWeight:'800',color:'var(--text)',letterSpacing:'-0.5px'}}>{report.report_name}</h1>
          {report.created_at && <p style={{fontSize:'0.78rem',color:'var(--text3)',fontFamily:'var(--mono)',marginTop:'4px'}}>{format(new Date(report.created_at),'MMMM d, yyyy · HH:mm')}</p>}
        </div>
        <button onClick={() => setConfirmDelete(true)} style={{padding:'7px 14px',background:'transparent',border:'1px solid rgba(255,77,109,0.3)',borderRadius:'8px',color:'var(--red)',fontSize:'0.8rem',cursor:'pointer'}}>Delete Report</button>
      </div>

      {/* Urgency banner */}
      <div style={{background:u.bg,border:'1px solid '+u.border,borderRadius:'var(--radius-lg)',padding:'20px 24px'}}>
        <div style={{fontSize:'0.65rem',fontWeight:'700',letterSpacing:'2px',textTransform:'uppercase',color:u.color,marginBottom:'4px'}}>Urgency Assessment</div>
        <div style={{fontSize:'1.15rem',fontWeight:'700',color:u.color,marginBottom:'8px'}}>{u.label}</div>
        {report.urgency_reason && <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.7',margin:0}}>{report.urgency_reason}</p>}
      </div>

      {/* Stats row */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:'10px'}}>
        {[
          { label:'Total Tests', value: findings.length, color:'var(--accent)' },
          { label:'Abnormal', value: abnormalCount, color:'var(--red)' },
          { label:'Normal', value: normalCount, color:'var(--green)' },
        ].map(c => (
          <div key={c.label} style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'16px 18px'}}>
            <div style={{fontSize:'1.6rem',fontWeight:'800',color:c.color,letterSpacing:'-1px'}}>{c.value}</div>
            <div style={{fontSize:'0.75rem',color:'var(--text2)',marginTop:'3px'}}>{c.label}</div>
          </div>
        ))}
      </div>

      {/* Overview */}
      {(report.summary || report.overall_health_message) && (
        <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'20px 24px',display:'flex',flexDirection:'column',gap:'12px'}}>
          <div style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--text3)'}}>Overview</div>
          {report.summary && <p style={{fontSize:'0.9rem',color:'var(--text)',lineHeight:'1.8',margin:0}}>{report.summary}</p>}
          {report.overall_health_message && <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.75',margin:0}}>{report.overall_health_message}</p>}
        </div>
      )}

      {/* Key Concerns */}
      {report.key_concerns?.length > 0 && (
        <div style={{background:'rgba(255,77,109,0.05)',border:'1px solid rgba(255,77,109,0.15)',borderRadius:'var(--radius)',padding:'18px 22px',display:'flex',flexDirection:'column',gap:'10px'}}>
          <div style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--red)'}}>Key Concerns</div>
          <div style={{display:'flex',flexWrap:'wrap',gap:'8px'}}>
            {report.key_concerns.map((c,i) => (
              <span key={i} style={{padding:'5px 12px',background:'rgba(255,77,109,0.1)',border:'1px solid rgba(255,77,109,0.2)',borderRadius:'20px',fontSize:'0.82rem',color:'var(--red)',fontWeight:'500'}}>{c}</span>
            ))}
          </div>
        </div>
      )}

      {/* Test Results */}
      {findings.length > 0 && (
        <div style={{display:'flex',flexDirection:'column',gap:'12px'}}>
          <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',flexWrap:'wrap',gap:'10px'}}>
            <div style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--text3)'}}>Test Results ({findings.length})</div>
            <div style={{display:'flex',gap:'5px',flexWrap:'wrap'}}>
              {categories.map(cat => (
                <button key={cat} onClick={() => setActiveCategory(cat)} style={{padding:'4px 12px',borderRadius:'20px',fontSize:'0.75rem',fontWeight:'500',cursor:'pointer',border: activeCategory===cat ? '1px solid rgba(0,194,255,0.4)' : '1px solid var(--border)',background: activeCategory===cat ? 'rgba(0,194,255,0.08)' : 'var(--surface)',color: activeCategory===cat ? 'var(--accent)' : 'var(--text2)'}}>
                  {cat}
                </button>
              ))}
            </div>
          </div>
          {filtered.map((f, i) => <FindingCard key={i} f={f} />)}
        </div>
      )}

      {/* Nutrition */}
      {report.nutrition_summary && (
        <div style={{background:'rgba(0,214,143,0.05)',border:'1px solid rgba(0,214,143,0.15)',borderRadius:'var(--radius)',padding:'20px 24px',display:'flex',flexDirection:'column',gap:'8px'}}>
          <div style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--green)'}}>🥗 Nutrition & Lifestyle</div>
          <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.75',margin:0}}>{report.nutrition_summary}</p>
        </div>
      )}

      {/* Doctor Advice */}
      {report.doctor_advice && (
        <div style={{background:'rgba(0,194,255,0.05)',border:'1px solid rgba(0,194,255,0.15)',borderRadius:'var(--radius)',padding:'20px 24px',display:'flex',flexDirection:'column',gap:'8px'}}>
          <div style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--accent)'}}>🩺 Consultation Advice</div>
          <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.75',margin:0}}>{report.doctor_advice}</p>
        </div>
      )}

      {/* Disclaimer */}
      <div style={{display:'flex',alignItems:'flex-start',gap:'10px',background:'rgba(255,184,48,0.05)',border:'1px solid rgba(255,184,48,0.15)',borderRadius:'var(--radius)',padding:'13px 16px',fontSize:'0.8rem',color:'var(--text2)',lineHeight:'1.6'}}>
        <span style={{color:'var(--yellow)',flexShrink:0}}>⚠</span>
        <span><strong style={{color:'var(--yellow)'}}>Disclaimer:</strong> {report.disclaimer || 'This is an AI-generated explanation for educational purposes only. Always consult a qualified healthcare professional for medical advice.'}</span>
      </div>

      {/* Delete modal */}
      {confirmDelete && (
        <div style={{position:'fixed',inset:0,background:'rgba(0,0,0,0.75)',display:'flex',alignItems:'center',justifyContent:'center',zIndex:1000}}>
          <div style={{background:'var(--surface2)',border:'1px solid var(--border2)',borderRadius:'var(--radius-lg)',padding:'32px',maxWidth:'360px',width:'90%',display:'flex',flexDirection:'column',gap:'12px'}}>
            <h3 style={{fontSize:'1.05rem',fontWeight:'700',color:'var(--text)'}}>Delete Report</h3>
            <p style={{fontSize:'0.875rem',color:'var(--text2)',lineHeight:'1.6'}}>This will permanently remove this report. This cannot be undone.</p>
            <div style={{display:'flex',gap:'10px',justifyContent:'flex-end',marginTop:'8px'}}>
              <button onClick={() => setConfirmDelete(false)} style={{padding:'8px 16px',background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'8px',color:'var(--text2)',fontSize:'0.85rem',cursor:'pointer'}}>Cancel</button>
              <button onClick={handleDelete} style={{padding:'8px 16px',background:'var(--red)',border:'none',borderRadius:'8px',color:'white',fontSize:'0.85rem',fontWeight:'600',cursor:'pointer'}}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
