import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { auth } from '../auth'

export default function Login(){
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('student')
  const [error, setError] = useState(null)
  const nav = useNavigate()

  const submit = (e) =>{
    e.preventDefault()
    const res = auth.login({username, password, role})
    if(res.ok){
      setError(null)
      if(role === 'admin') nav('/admin')
      else nav('/student')
    } else setError(res.message)
  }

  return (
    <div className="centered">
      <form className="card" onSubmit={submit}>
        <div className="signin-tabs">
          <button type="button" className="active">Sign In</button>
          <button type="button">Sign Up</button>
        </div>
        <h2>Course Registration System</h2>
        <p className="sub">Sign in to manage your courses and schedule</p>

        <div style={{display:'flex',gap:10,marginTop:8,justifyContent:'center'}}>
          <button type="button" onClick={()=>setRole('student')} className={role==='student'? 'btn active':''} style={{borderRadius:20, padding:'8px 18px'}}>
            Student
          </button>
          <button type="button" onClick={()=>setRole('admin')} className={role==='admin'? 'btn active btn.ghost':''} style={{borderRadius:20,padding:'8px 18px',background:'#fff',border:'1px solid #eef2f6',color:'#0f172a'}}>
            Admin
          </button>
        </div>

        <label>Email</label>
        <input value={username} onChange={e=>setUsername(e.target.value)} placeholder="Enter your email" />
        <label>Password</label>
        <input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter your password" />
        <button type="submit">Sign In</button>
        {error && <div className="error">{error}</div>}
        <div className="note">
          Demo credentials: Admin: admin/admin  •  Student: alice/pass or bob/pass
        </div>
      </form>
    </div>
  )
}
