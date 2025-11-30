import React, { useState } from 'react'
import { auth, getMockStudents, saveMockStudents, getMockCourses, saveMockCourses } from '../auth'

export default function AdminDashboard(){
  const [students, setStudents] = useState(getMockStudents())
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [section, setSection] = useState('dashboard')
  const [courses, setCourses] = useState(getMockCourses())

  const logout = () => { auth.logout(); window.location.href = '/login' }

  const approve = (id) => {
    const student = students.find(s=>s.id===id)
    if(!student) return
    const req = student.requestedCourses || []
    if(req.length === 0){
      // simple approve flag
      const list = students.map(s=> s.id===id? {...s, approved:true, registrationRequested:false}:s)
      saveMockStudents(list)
      setStudents(list)
      return
    }

    // try to enroll requested courses where capacity allows
    const failed = []
    const updatedCourses = courses.map(c => {
      if(req.includes(c.id)){
        if(c.enrolled < c.capacity){
          return {...c, enrolled: c.enrolled + 1}
        } else {
          failed.push(c)
          return c
        }
      }
      return c
    })

    // update student courses with successfully enrolled ones
    const enrolledList = req
      .map(id => courses.find(c=>c.id===id))
      .filter(Boolean)
      .filter(c => !failed.includes(c))
      .map(c => ({ code: c.code, title: c.title, credits: c.credits }))

    const list = students.map(s => {
      if(s.id !== id) return s
      const prev = s.courses || []
      return { ...s, approved: true, registrationRequested: false, requestedCourses: [], courses: [...prev, ...enrolledList] }
    })

    saveMockStudents(list)
    saveMockCourses(updatedCourses)
    setStudents(list)
    setCourses(updatedCourses)

    if(failed.length) alert('Some courses were full and could not be enrolled: ' + failed.map(f=>f.code).join(', '))
    else alert('Student approved and enrolled in requested courses')
  }

  const toggleAccess = (id) => {
    const list = students.map(s=> s.id===id? {...s, approved:!s.approved}:s)
    saveMockStudents(list)
    setStudents(list)
  }

  const rejectRegistration = (id) => {
    const list = students.map(s=> s.id===id? {...s, registrationRequested:false, requestedCourses: []}:s)
    saveMockStudents(list)
    setStudents(list)
  }

  const updateCourseField = (id, field, value) => {
    const list = courses.map(c => c.id===id? {...c, [field]: value}: c)
    setCourses(list)
  }

  const saveCourses = () => {
    saveMockCourses(courses)
    alert('Courses saved')
  }

  return (
    <div className="layout">
      <div className={"sidebar" + (sidebarOpen? ' open':'')}>
        <div className="brand"><div className="logo">CM</div><div>
          <div style={{fontWeight:700}}>Admin Portal</div>
          <div style={{fontSize:12,color:'var(--muted)'}}>Course Management</div>
        </div></div>
        <div className="user">{auth.getUser()?.name}</div>
        <div style={{display:'flex',flexDirection:'column',gap:6}}>
          <button className={section==='dashboard'? 'active':''} onClick={()=>setSection('dashboard')}>Dashboard</button>
          <button className={section==='courses'? 'active':''} onClick={()=>setSection('courses')}>Course Management</button>
          <button className={section==='registrations'? 'active':''} onClick={()=>setSection('registrations')}>Registrations</button>
          <button className={section==='conflicts'? 'active':''} onClick={()=>setSection('conflicts')}>Conflicts</button>
        </div>
        <div className="spacer" />
        <div className="footer">
          <div className="avatar">{(auth.getUser()?.name||'A').split(' ').map(s=>s[0]).slice(0,2).join('')}</div>
          <div className="foot-info">
            <div style={{fontWeight:700}}>{auth.getUser()?.name}</div>
            <div style={{fontSize:12,color:'var(--muted)'}}>{auth.getUser()?.username}</div>
          </div>
          <div style={{flex:1}} />
          <button onClick={logout} className="danger">Sign Out</button>
        </div>
      </div>
      <main className="content">
        <div className="topbar">
          <button className="hamburger" onClick={()=>setSidebarOpen(s=>!s)}>☰</button>
          <div className="title">Admin Dashboard</div>
        </div>
        {section==='dashboard' && (
          <>
            <h2>Admin Dashboard</h2>
            <div className="stats-grid">
              <div className="stat"><div className="label">Total Courses</div><div className="value">{(courses||[]).length}</div></div>
              <div className="stat"><div className="label">Total Students</div><div className="value">{students.length}</div></div>
              <div className="stat"><div className="label">Pending Approvals</div><div className="value">{students.filter(s=>s.registrationRequested).length}</div></div>
              <div className="stat"><div className="label">Conflicts</div><div className="value">0</div></div>
            </div>

            <div className="row">
              <div className="col panel">
                <h4 style={{marginTop:0}}>Course Utilization</h4>
                <p style={{color:'var(--muted)'}}>Overall enrollment vs capacity across all courses</p>
                <div style={{marginTop:12}} className="progress"><i style={{width: `${Math.round((courses.reduce((s,c)=>s+c.enrolled,0)/Math.max(1,courses.reduce((s,c)=>s+c.capacity,0)))*100)}%`}}></i></div>
                <div style={{display:'flex',justifyContent:'space-between',marginTop:10}}><div>Enrolled<br/><strong>{courses.reduce((s,c)=>s+c.enrolled,0)}</strong></div><div>Capacity<br/><strong>{courses.reduce((s,c)=>s+c.capacity,0)}</strong></div></div>
              </div>

              <div className="col panel">
                <h4 style={{marginTop:0}}>Registration Status</h4>
                <div style={{marginTop:8}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><span className="badge pending">Pending</span></div><div>{students.filter(s=>s.registrationRequested).length}</div></div>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}><div><span className="badge approved">Approved</span></div><div>{students.filter(s=>s.approved).length}</div></div>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}><div><span className="badge rejected">Rejected</span></div><div>0</div></div>
                </div>
              </div>
            </div>
          </>
        )}

        {section==='registrations' && (
          <>
            <h3 style={{marginTop:18}}>Pending Registrations</h3>
            <div className="panel">
              {students.filter(s=>s.registrationRequested).length===0 && <div className="empty-state">No pending registrations</div>}
              {students.filter(s=>s.registrationRequested).map(s=> (
                <div key={s.id} className="registration-item" style={{marginBottom:8}}>
                  <div>
                    <div style={{fontWeight:700}}>{s.name}</div>
                    <div className="small">{s.username}</div>
                  </div>
                  <div style={{display:'flex',gap:8}}>
                    <button className="btn small" onClick={()=>approve(s.id)}>Approve</button>
                    <button className="btn small ghost" onClick={()=>rejectRegistration(s.id)}>Reject</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {section==='courses' && (
          <>
            <div className="section">
              <div className="section-title"><h3>Course Management</h3><div className="actions"><button className="btn small" onClick={saveCourses}>Save Courses</button></div></div>
              <div className="panel">
                <table className="simple">
                  <thead><tr><th>Code</th><th>Title</th><th>Enrolled</th><th>Capacity</th><th>Actions</th></tr></thead>
                  <tbody>
                    {courses.map(c=> (
                      <tr key={c.id}>
                        <td>{c.code}</td>
                        <td>{c.title}</td>
                        <td><input type="number" value={c.enrolled} onChange={e=>updateCourseField(c.id,'enrolled', Number(e.target.value))} style={{width:80}}/></td>
                        <td><input type="number" value={c.capacity} onChange={e=>updateCourseField(c.id,'capacity', Number(e.target.value))} style={{width:80}}/></td>
                        <td><button className="btn small" onClick={()=>{ saveMockCourses(courses); alert('Saved') }}>Save</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {section==='conflicts' && (
          <div className="section">
            <h3>Schedule Conflicts</h3>
            <div className="panel">
              <div className="empty-state">No schedule conflicts detected in mock data.</div>
            </div>
          </div>
        )}

        {section==='dashboard' && (
          <>
            <h3 style={{marginTop:18}}>Students</h3>
            <table className="simple">
              <thead><tr><th>Name</th><th>Username</th><th>Requested</th><th>Approved</th><th>Actions</th></tr></thead>
              <tbody>
                {students.map(s=> (
                  <tr key={s.id}>
                    <td>{s.name}</td>
                    <td>{s.username}</td>
                    <td>{s.registrationRequested? 'Yes':'No'}</td>
                    <td>{s.approved? 'Yes':'No'}</td>
                    <td>
                      {s.registrationRequested && <button onClick={()=>approve(s.id)}>Approve</button>}
                      <button onClick={()=>toggleAccess(s.id)}>{s.approved? 'Revoke Access':'Grant Access'}</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3 style={{marginTop:18}}>View Marks</h3>
            {students.map(s=> (
              <div key={s.id} style={{borderTop:'1px solid #eee', paddingTop:8, marginTop:8}}>
                <strong>{s.name}</strong> — Marks: {(s.marks||[]).join(', ')} — CGPA: {s.cgpa}
              </div>
            ))}
          </>
        )}

      </main>
    </div>
  )
}
