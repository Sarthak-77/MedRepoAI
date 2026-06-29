import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { useNavigate } from 'react-router-dom'
import { analyzeReport } from '../utils/api.js'

export default function Analyze() {
  const [file, setFile] = useState(null)
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const onDrop = useCallback(accepted => { if (accepted[0]) { setFile(accepted[0]); setError('') } }, [])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, accept:{'application/pdf':['.pdf'],'text/plain':['.txt']}, maxFiles:1, multiple:false })

  const handleSubmit = async () => {
    if (!file && !text.trim()) { setError('Please upload a file or paste your report text.'); return }
    setLoading(true); setError('')
    try {
      const result = await analyzeReport(file, text.trim() || null)
      navigate('/report/' + result.id)
    } catch(e) {
      setError(e.response?.data?.detail || 'Analysis failed. Please try again.')
      setLoading(false)
    }
  }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:'20px'}}>
      <div>
        <p style={{fontSize:'0.7rem',fontWeight:'600',letterSpacing:'2px',textTransform:'uppercase',color:'var(--accent)',marginBottom:'4px'}}>New Analysis</p>
        <h1 style={{fontSize:'2rem',fontWeight:'800',color:'var(--text)',letterSpacing:'-0.5px'}}>Analyze Report</h1>
        <p style={{color:'var(--text2)',fontSize:'0.875rem',marginTop:'6px',lineHeight:'1.6'}}>Upload a PDF or paste your report text. AI will explain every finding in plain language.</p>
      </div>

      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',padding:'24px',display:'flex',flexDirection:'column',gap:'10px'}}>
        <label style={labelStyle}>Upload Report (PDF or TXT)</label>
        <div {...getRootProps()} style={{border:'2px dashed ' + (isDragActive ? 'var(--accent)' : 'var(--border2)'),borderRadius:'var(--radius)',padding:file ? '18px 20px' : '36px 20px',cursor:'pointer',textAlign:'center',background:isDragActive ? 'rgba(0,194,255,0.03)' : 'transparent',transition:'all 0.2s'}}>
          <input {...getInputProps()} />
          {file ? (
            <div style={{display:'flex',alignItems:'center',gap:'12px',textAlign:'left'}}>
              <span style={{color:'var(--accent)',fontSize:'1.2rem'}}>📄</span>
              <div style={{flex:1}}>
                <div style={{fontSize:'0.875rem',fontWeight:'500',color:'var(--text)'}}>{file.name}</div>
                <div style={{fontSize:'0.75rem',color:'var(--text3)',fontFamily:'var(--mono)'}}>{(file.size/1024).toFixed(1)} KB</div>
              </div>
              <button onClick={e=>{e.stopPropagation();setFile(null)}} style={{background:'var(--surface2)',border:'1px solid var(--border)',borderRadius:'6px',padding:'4px 8px',color:'var(--text3)',fontSize:'0.75rem'}}>Remove</button>
            </div>
          ) : (
            <div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:'8px'}}>
              <div style={{fontSize:'1.5rem',color:'var(--text3)'}}>↑</div>
              <div style={{fontSize:'0.875rem',color:'var(--text2)',fontWeight:'500'}}>{isDragActive ? 'Drop your file here' : 'Drag & drop or click to browse'}</div>
              <div style={{fontSize:'0.75rem',color:'var(--text3)'}}>Supports PDF and TXT files</div>
            </div>
          )}
        </div>
      </div>

      <div style={{display:'flex',alignItems:'center',gap:'12px',color:'var(--text3)',fontSize:'0.8rem'}}>
        <div style={{flex:1,height:'1px',background:'var(--border)'}} /><span>or</span><div style={{flex:1,height:'1px',background:'var(--border)'}} />
      </div>

      <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius-lg)',padding:'24px',display:'flex',flexDirection:'column',gap:'10px'}}>
        <label style={labelStyle}>Paste Report Text</label>
        <textarea value={text} onChange={e=>setText(e.target.value)} disabled={!!file} placeholder="Paste your lab results, CBC, lipid panel, thyroid report, or any medical report text here..." rows={7}
          style={{width:'100%',background:'var(--bg)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'13px 15px',color:'var(--text)',fontSize:'0.875rem',lineHeight:'1.7',resize:'vertical',outline:'none',opacity:file ? 0.4 : 1}} />
        {file && <p style={{fontSize:'0.75rem',color:'var(--text3)'}}>Clear the uploaded file to paste text instead.</p>}
      </div>

      {error && <div style={{display:'flex',alignItems:'center',gap:'8px',background:'rgba(255,77,109,0.08)',border:'1px solid rgba(255,77,109,0.2)',borderRadius:'var(--radius)',padding:'12px 16px',fontSize:'0.85rem',color:'var(--red)'}}><span>⚠</span>{error}</div>}

      <button onClick={handleSubmit} disabled={loading} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:'9px',width:'100%',padding:'14px',background:'linear-gradient(135deg,var(--accent),#0066FF)',color:'white',border:'none',borderRadius:'var(--radius)',fontSize:'0.95rem',fontWeight:'700',opacity:loading ? 0.7 : 1,cursor:loading ? 'not-allowed' : 'pointer'}}>
        {loading ? 'Analyzing your report…' : 'Analyze Report'}
      </button>

      {loading && (
        <div style={{background:'var(--surface)',border:'1px solid var(--border)',borderRadius:'var(--radius)',padding:'18px 22px',display:'flex',flexDirection:'column',gap:'10px'}}>
          {['Extracting report content','Identifying test findings','Generating plain-language explanations','Assessing consultation urgency'].map((step,i)=>(
            <div key={step} style={{display:'flex',alignItems:'center',gap:'10px',fontSize:'0.83rem',color:i===1 ? 'var(--accent)' : i===0 ? 'var(--green)' : 'var(--text3)'}}>
              <span style={{width:'7px',height:'7px',borderRadius:'50%',background:i===0 ? 'var(--green)' : i===1 ? 'var(--accent)' : 'var(--border2)',display:'inline-block',flexShrink:0}} />
              {step}
            </div>
          ))}
        </div>
      )}

      <p style={{fontSize:'0.76rem',color:'var(--text3)',lineHeight:'1.65',display:'flex',alignItems:'flex-start',gap:'8px'}}>
        <span>🔒</span>Your report is analyzed securely and stored locally. MedRepoAI is educational only and does not provide medical diagnoses.
      </p>
    </div>
  )
}

const labelStyle = {fontSize:'0.7rem',fontWeight:'600',letterSpacing:'1.5px',textTransform:'uppercase',color:'var(--text3)'}
