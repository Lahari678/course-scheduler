import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './pages/Login'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard from './pages/AdminDashboard'
import ProtectedRoute from './components/ProtectedRoute'

export default function App(){
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login/>} />

      <Route path="/student/*" element={
        <ProtectedRoute role="student">
          <StudentDashboard/>
        </ProtectedRoute>
      } />

      <Route path="/admin/*" element={
        <ProtectedRoute role="admin">
          <AdminDashboard/>
        </ProtectedRoute>
      } />

      <Route path="*" element={<div style={{padding:20}}>Page not found. <a href="/">Go home</a></div>} />
    </Routes>
  )
}
