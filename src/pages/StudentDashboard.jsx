import React, { useState } from 'react'
import { auth, getMockStudents, saveMockStudents, getMockCourses } from '../auth'

function Nav({onLogout, onSelect, active, sidebarOpen}){
  const tabs = ['Overview','Schedule','Registration','Courses','CGPA','Attendance','Timetable','Attendance Calculator','Marks','Exams']
  return (
    <div className={"sidebar" + (sidebarOpen? ' open':'')}>
      <div className="brand"><div className="logo">CS</div><div>
        <div style={{fontWeight:700}}>Student Portal</div>
        <div style={{fontSize:12,color:'var(--muted)'}}>Course Registration</div>
      </div></div>
      <div className="user">{auth.getUser()?.name}</div>
      <div className="nav-list">
      {tabs.map(t=> (
        <button key={t} className={t===active? 'active':''} onClick={()=>onSelect(t)}>{t}</button>
      ))}
      </div>
      <div className="spacer" />
      <div className="footer">
        <div className="avatar">{(auth.getUser()?.name||'U').split(' ').map(s=>s[0]).slice(0,2).join('')}</div>
        <div className="foot-info">
          <div style={{fontWeight:700}}>{auth.getUser()?.name}</div>
          <div style={{fontSize:12,color:'var(--muted)'}}>{auth.getUser()?.username}</div>
        </div>
        <div style={{flex:1}} />
        <button onClick={onLogout} className="danger">Sign Out</button>
      </div>
    </div>
  )
}

export default function StudentDashboard(){
  const user = auth.getUser()
  const [active, setActive] = useState('Overview')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [students, setStudents] = useState(getMockStudents())
  const me = students.find(s=>s.username===user.username) || {}
  const courses = getMockCourses()

  const logout = () => { auth.logout(); window.location.href = '/login' }

  const requestCourse = (courseId) => {
    const list = students.map(s => {
      if(s.username !== user.username) return s
      const existing = s.requestedCourses || []
      if(existing.includes(courseId)) return s
      return {...s, registrationRequested:true, requestedCourses:[...existing, courseId]}
    })
    saveMockStudents(list)
    setStudents(list)
    alert('Registration requested — admin will approve.')
  }

  const cancelRequest = (courseId) => {
    const list = students.map(s => {
      if(s.username !== user.username) return s
      const remaining = (s.requestedCourses || []).filter(id=>id!==courseId)
      return {...s, requestedCourses: remaining, registrationRequested: remaining.length>0}
    })
    saveMockStudents(list)
    setStudents(list)
  }

  const calcAttendance = () => {
    const attended = prompt('Days attended')
    const total = prompt('Total days')
    const a = Number(attended), t = Number(total)
    if(!t) return alert('Invalid')
    alert('Attendance: ' + ((a/t*100).toFixed(2)) + '%')
  }

  return (
    <div className="layout">
      <Nav onLogout={logout} onSelect={(t)=>{ setActive(t); setSidebarOpen(false) }} active={active} sidebarOpen={sidebarOpen} />
      <main className="content">
        <div className="topbar">
          <button className="hamburger" onClick={()=>setSidebarOpen(s=>!s)}>☰</button>
          <div className="title">Good evening, {me.name?.split(' ')[0] || 'Student'}!</div>
        </div>
        <h2>{active}</h2>
        {active==='Overview' && (
          <div>
            {/* compute values from mock data when available */}
            <div className="stats-grid">
              <div className="stat">
                <div className="label">Enrolled Courses</div>
                <div className="value">{(me.courses||[]).length}</div>
              </div>
              <div className="stat">
                <div className="label">Total Credits</div>
                <div className="value">{(me.courses||[]).reduce((s,c)=>s+(c.credits||0),0)}</div>
              </div>
              <div className="stat">
                <div className="label">Pending Requests</div>
                <div className="value">{me.registrationRequested? 1:0}</div>
              </div>
              <div className="stat">
                <div className="label">Registration Status</div>
                <div className="value">{me.approved? 'Approved':(me.registrationRequested? 'Pending':'Not requested')}</div>
              </div>
            </div>

            <div className="row">
              <div className="col panel">
                <h4 style={{marginTop:0}}>Credit Progress</h4>
                <p style={{color:'var(--muted)',marginTop:6}}>Your current credit load for this semester</p>
                <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:10}}>
                  <div style={{flex:1,marginRight:12}} className="progress"><i style={{width: '0%'}}></i></div>
                  <div style={{minWidth:80,textAlign:'right',fontWeight:700}}>0 / 18</div>
                </div>
              </div>

              <div className="col panel">
                <h4 style={{marginTop:0}}>Registration Summary</h4>
                <div style={{marginTop:8}}>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center'}}><div><span className="badge approved">Approved</span></div><div>0</div></div>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}><div><span className="badge pending">Pending</span></div><div>{me.registrationRequested?1:0}</div></div>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:8}}><div><span className="badge rejected">Rejected</span></div><div>0</div></div>
                </div>
              </div>
            </div>

            <div style={{marginTop:16}}>
              <p><strong>Name:</strong> {me.name}</p>
              <p><strong>Approved:</strong> {me.approved ? 'Yes' : 'No'}</p>
              <p><strong>CGPA:</strong> {me.cgpa ?? '-'}</p>
              <p><strong>Attendance:</strong> {me.attendance ?? '-'}%</p>
            </div>
          </div>
        )}

        {active==='Registration' && (
          <div className="section">
            <div className="section-title">
              <h3>Registration</h3>
              <div className="actions">
                <button className="btn small" disabled>Request Registration</button>
              </div>
            </div>
            <div className="registration-list">
              { (me.requestedCourses||[]).length === 0 && (
                <div className="empty-state">You have no pending course requests.</div>
              )}
              {(me.requestedCourses||[]).map(id=>{
                const course = courses.find(c=>c.id===id) || {title:'Unknown'}
                return (
                  <div className="registration-item" key={id}>
                    <div className="left">
                      <div style={{fontWeight:700}}>{course.title}</div>
                      <div className="small">{course.code}</div>
                    </div>
                    <div style={{display:'flex',gap:8}}>
                      <button className="btn small ghost" onClick={()=>cancelRequest(id)}>Cancel</button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {active==='CGPA' && (
          <div className="section">
            <div className="panel cgpa-card">
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
                <div>
                  <div className="big">{me.cgpa ?? 'N/A'}</div>
                  <div className="meta small">Cumulative Grade Point Average</div>
                </div>
                <div style={{minWidth:140,textAlign:'right'}}>
                  <div className="small">Credits Earned</div>
                  <div style={{fontWeight:700}}>12</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {active==='Attendance' && (
          <div className="section">
            <div className="panel attendance-card">
              <div className="attendance-ring">{me.attendance ?? '--'}%</div>
              <div>
                <div style={{fontWeight:700}}>Attendance</div>
                <div className="attendance-details small">{me.attendance ?? 'N/A'}% overall</div>
                <div style={{marginTop:8}}><button className="btn small" onClick={calcAttendance}>Attendance Calculator</button></div>
              </div>
            </div>
          </div>
        )}

        {active==='Attendance Calculator' && (
          <div className="section panel">
            <h3>Attendance Calculator</h3>
            <p className="small">Enter attended and total days to compute percentage</p>
            <div style={{marginTop:10}}>
              <button className="btn" onClick={calcAttendance}>Calculate</button>
            </div>
          </div>
        )}

        {active==='Marks' && (
          <div className="section panel">
            <h3>Marks & Exams</h3>
            <table className="marks-list">
              <thead>
                <tr><th>Course</th><th>Mark</th><th>Exam Date</th></tr>
              </thead>
              <tbody>
                {(me.courses || []).map((c,i)=> (
                  <tr key={i}><td>{c.code}</td><td>{me.marks?.[i] ?? '-'}</td><td>{(courses.find(x=>x.code===c.code)?.examDate) || '-'}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {active==='Courses' && (
          <div className="section">
            <div className="section-title"><h3>Course Catalog</h3><div className="actions"><button className="btn small">Filter</button></div></div>
            <div className="course-list">
              {courses.map(c=> (
                <div key={c.id} className="course-card">
                  <div className="meta"><div>
                    <div className="title">{c.title}</div>
                    <div className="code">{c.code}</div>
                  </div><div className="credits">{c.credits} cr</div></div>
                  <div className="small">Enrolled: {c.enrolled}/{c.capacity}</div>
                  <div className="enroll">
                    <button className="btn small" onClick={()=>requestCourse(c.id)} disabled={(me.requestedCourses||[]).includes(c.id) || (me.courses||[]).some(sc=>sc.code===c.code)}>
                      {(me.courses||[]).some(sc=>sc.code===c.code) ? 'Enrolled' : ( (me.requestedCourses||[]).includes(c.id) ? 'Requested' : 'Request' )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {active==='Schedule' && (
          <div className="section">
            <div className="section-title"><h3>Your Schedule</h3></div>
            <div className="panel">
              { (me.schedule||[]).length === 0 ? (
                <div className="empty-state">No scheduled classes found.</div>
              ) : (
                <ul className="small">
                  {me.schedule.map((s,i)=> (
                    <li key={i}>{s.day} {s.time} — {s.code}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}

        {active==='Timetable' && (
          <div className="section">
            <div className="section-title"><h3>Timetable</h3></div>
            <div className="timetable-grid">
              <div className="time-col">Time</div>
              <div className="time-col">Mon</div>
              <div className="time-col">Tue</div>
              <div className="time-col">Wed</div>
              <div className="time-col">Thu</div>
              <div className="time-col">Fri</div>

              <div className="time-col">09:00</div>
              <div className="cell"><div className="course-block">CS101</div></div>
              <div className="cell">-</div>
              <div className="cell">-</div>
              <div className="cell">-</div>
              <div className="cell">-</div>

              <div className="time-col">11:00</div>
              <div className="cell">-</div>
              <div className="cell"><div className="course-block">MATH201</div></div>
              <div className="cell">-</div>
              <div className="cell">-</div>
              <div className="cell">-</div>
            </div>
          </div>
        )}

        {active==='Exams' && (
          <div className="section panel">
            <h3>Upcoming Exams</h3>
            {(me.courses||[]).length===0 && <div className="empty-state">No enrolled courses with exams.</div>}
            <ul>
              {(me.courses||[]).map((c,i)=> (
                <li key={i}>{c.code} — {courses.find(x=>x.code===c.code)?.examDate || 'TBD'}</li>
              ))}
            </ul>
          </div>
        )}

      </main>
    </div>
  )
}
