import { Navigate, Route, Routes } from 'react-router'
import { BrandPage } from './pages/brand/BrandPage'

export default function App() {
  return (
    <Routes>
      <Route path="/brand" element={<BrandPage />} />
      <Route path="*" element={<Navigate to="/brand" replace />} />
    </Routes>
  )
}
