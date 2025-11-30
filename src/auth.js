const STORAGE_KEY = 'course_scheduler_user'

const mockStudents = [
  {
    id: 's1',
    username: 'alice',
    name: 'Alice Johnson',
    password: 'pass',
    role: 'student',
    registrationRequested: true,
    approved: false,
    cgpa: 3.4,
    attendance: 92,
    marks: [75,82,88],
    courses: [
      { code: 'CS101', title: 'Intro to Programming', credits: 3 },
      { code: 'MATH201', title: 'Calculus II', credits: 4 }
    ]
    ,
    // pending requested course for demo
    requestedCourses: ['c3'],
    schedule: [
      { code: 'CS101', day: 'Mon', time: '09:00' },
      { code: 'MATH201', day: 'Tue', time: '11:00' }
    ]
  },
  {
    id: 's2',
    username: 'bob',
    name: 'Bob Chen',
    password: 'pass',
    role: 'student',
    registrationRequested: false,
    approved: true,
    cgpa: 3.1,
    attendance: 85,
    marks: [68,74,79],
    courses: [
      { code: 'CS101', title: 'Intro to Programming', credits: 3 }
    ]
    ,
    requestedCourses: [],
    schedule: [
      { code: 'CS101', day: 'Mon', time: '09:00' }
    ]
  }
]

const adminUser = { id: 'admin', username: 'admin', password: 'admin', name: 'Administrator', role: 'admin' }

export function getMockStudents(){
  return JSON.parse(localStorage.getItem('mock_students') || JSON.stringify(mockStudents))
}

export function saveMockStudents(list){
  localStorage.setItem('mock_students', JSON.stringify(list))
}

const mockCourses = [
  { id: 'c1', code: 'CS101', title: 'Intro to Programming', credits: 3, enrolled: 30, capacity: 40, examDate: '2025-12-10' },
  { id: 'c2', code: 'MATH201', title: 'Calculus II', credits: 4, enrolled: 25, capacity: 30, examDate: '2025-12-15' },
  { id: 'c3', code: 'ENG150', title: 'Technical Writing', credits: 2, enrolled: 20, capacity: 30, examDate: '2025-12-18' }
]

export function getMockCourses(){
  return JSON.parse(localStorage.getItem('mock_courses') || JSON.stringify(mockCourses))
}

export function saveMockCourses(list){
  localStorage.setItem('mock_courses', JSON.stringify(list))
}

export const auth = {
  login: ({username, password, role}) => {
    if(role === 'admin'){
      if(username === adminUser.username && password === adminUser.password){
        const payload = { id: adminUser.id, username: adminUser.username, name: adminUser.name, role: 'admin' }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
        return { ok: true, user: payload }
      }
      return { ok: false, message: 'Invalid admin credentials' }
    }

    // student login
    const students = getMockStudents()
    const u = students.find(s => s.username === username && s.password === password)
    if(u){
      const payload = { id: u.id, username: u.username, name: u.name, role: 'student', approved: !!u.approved }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
      return { ok: true, user: payload }
    }
    return { ok: false, message: 'Invalid student credentials' }
  },
  logout: () => {
    localStorage.removeItem(STORAGE_KEY)
  },
  getUser: () => {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  }
}

// Persist initial mock data into localStorage on first run so demo state is editable
if(!localStorage.getItem('mock_students')){
  saveMockStudents(mockStudents)
}

if(!localStorage.getItem('mock_courses')){
  saveMockCourses(mockCourses)
}
