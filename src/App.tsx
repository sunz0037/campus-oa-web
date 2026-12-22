import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { AttendancePage } from './pages/AttendancePage'
import { DirectoryPage } from './pages/DirectoryPage'
import { DocumentsPage } from './pages/DocumentsPage'
import { ExamsPage } from './pages/ExamsPage'
import { LifecyclePage } from './pages/LifecyclePage'
import { NoticesPage } from './pages/NoticesPage'
import { ReportPage } from './pages/ReportPage'
import { SharePage } from './pages/SharePage'
import { StudentProfilePage } from './pages/StudentProfilePage'
import { SubjectsPage } from './pages/SubjectsPage'
import { SystemPage } from './pages/SystemPage'
import { TimetablePage } from './pages/TimetablePage'
import { WorkspacePage } from './pages/WorkspacePage'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path="/" element={<Navigate to="/workspace" replace />} />
        <Route path="/workspace" element={<WorkspacePage />} />
        <Route path="/attendance" element={<AttendancePage />} />
        <Route path="/timetable" element={<TimetablePage />} />
        <Route path="/exams" element={<ExamsPage />} />
        <Route path="/subjects" element={<SubjectsPage />} />
        <Route path="/lifecycle" element={<LifecyclePage />} />
        <Route path="/directory" element={<DirectoryPage />} />
        <Route path="/students/:id" element={<StudentProfilePage />} />
        <Route path="/reports/:studentId" element={<ReportPage />} />
        <Route path="/documents" element={<DocumentsPage />} />
        <Route path="/notices" element={<NoticesPage />} />
        <Route path="/share" element={<SharePage />} />
        <Route path="/system" element={<SystemPage />} />
        <Route path="*" element={<Navigate to="/workspace" replace />} />
      </Route>
    </Routes>
  )
}
