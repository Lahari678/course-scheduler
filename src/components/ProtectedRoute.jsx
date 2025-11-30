import React from 'react'
import { Navigate } from 'react-router-dom'
import { auth } from '../auth'

export default function ProtectedRoute({ children, role }){
  const user = auth.getUser()
  if(!user) return <Navigate to="/login" replace />
  if(role && user.role !== role) return <Navigate to="/login" replace />
  return children
}
