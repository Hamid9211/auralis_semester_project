import { Navigate, Route, Routes } from 'react-router'
import { Layout } from './components/Layout'
import { GlucosePage } from './pages/GlucosePage'
import { MealsPage } from './pages/MealsPage'
import { ReportsPage } from './pages/ReportsPage'
import { TrendsPage } from './pages/TrendsPage'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Navigate to="/glucose" replace />} />
        <Route path="glucose" element={<GlucosePage />} />
        <Route path="trends" element={<TrendsPage />} />
        <Route path="meals" element={<MealsPage />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="*" element={<Navigate to="/glucose" replace />} />
      </Route>
    </Routes>
  )
}

export default App
