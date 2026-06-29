import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useState } from 'react'

const s = {
  shell: { display:'flex', minHeight:'100vh' },
  sidebar: { width:'220px', minHeight:'100vh', background:'var(--surface)', borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column', position:'fixed', top:0, left:0, bottom:0, zIndex:100 },
  logo: { display:'flex', alignItems:'center', gap:'10px', padding:'24px 20px', borderBottom:'1px solid var(--border)' },
  logoMark: { width:'32px', height:'32px', background:'linear-gradient(135deg, var(--accent), #0066FF)', borderRadius:'8px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'15px', fontWeight:'800', color:'white', flexShrink:0 },
  logoText: { fontSize:'1rem', fontWeight:'700', color:'var(--text)' },
  logoEm: { color:'var(--accent)', fontStyle:'normal' },
  nav: { flex:1, padding:'12px 10px', display:'flex', flexDirection:'column', gap:'3px' },
  main: { marginLeft:'220px', flex:1, minHeight:'100vh' },
  content: { maxWidth:'860px', margin:'0 auto', padding:'44px 28px' },
  disclaimer: { padding:'16px 14px 20px', borderTop:'1px solid var(--border)' },
  disclaimerText: { fontSize:'0.7rem', color:'var(--text3)', lineHeight:1.5 }
}

const linkStyle = (active) => ({
  display:'flex', alignItems:'center', gap:'11px', padding:'9px 12px',
  borderRadius:'9px', color: active ? 'var(--accent)' : 'var(--text2)',
  fontSize:'0.875rem', fontWeight:'500', background: active ? 'rgba(0,194,255,0.08)' : 'transparent',
  transition:'all 0.15s', textDecoration:'none'
})

const IconGrid = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>
const IconScan = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><line x1="7" y1="12" x2="17" y2="12" strokeWidth="2"/></svg>
const IconClock = () => <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/></svg>

function NavItem({ to, icon, label, exact }) {
  const loc = useLocation()
  const active = exact ? loc.pathname === to : loc.pathname.startsWith(to)
  return <NavLink to={to} style={linkStyle(active)}>{icon}<span>{label}</span></NavLink>
}

export default function Layout() {
  return (
    <div style={s.shell}>
      <aside style={s.sidebar}>
        <div style={s.logo}>
          <span style={s.logoMark}>M</span>
          <span style={s.logoText}>MedRepo<em style={s.logoEm}>AI</em></span>
        </div>
        <nav style={s.nav}>
          <NavItem to="/" exact icon={<IconGrid />} label="Dashboard" />
          <NavItem to="/analyze" icon={<IconScan />} label="Analyze Report" />
          <NavItem to="/history" icon={<IconClock />} label="History" />
        </nav>
        <div style={s.disclaimer}>
          <p style={s.disclaimerText}>Educational use only. Not a diagnostic tool.</p>
        </div>
      </aside>
      <main style={s.main}>
        <div style={s.content}><Outlet /></div>
      </main>
    </div>
  )
}
