import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ProtectedRoute } from './components/ProtectedRoute';
import { LoginPage } from './pages/LoginPage';
import { SectionPlaceholderPage } from './pages/SectionPlaceholderPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route
            path="/"
            element={
              <SectionPlaceholderPage
                title="Dashboard"
                description="Overview of your 60-day progress, consistency, DSA count, and applications."
              />
            }
          />
          <Route
            path="/daily"
            element={
              <SectionPlaceholderPage
                title="Daily Execution Tracker"
                description="Choose Minimum, Normal, or High energy mode and track today's tasks."
              />
            }
          />
          <Route
            path="/roadmap"
            element={
              <SectionPlaceholderPage
                title="60-Day Roadmap"
                description="Track your progress across Fundamentals, Full Stack, Engineering Interviews, and Execution."
              />
            }
          />
          <Route
            path="/weekly"
            element={
              <SectionPlaceholderPage
                title="Weekly Review"
                description="Log weekly DSA, applications, mocks, SprintIQ sessions, and reflections."
              />
            }
          />
          <Route
            path="/pipeline"
            element={
              <SectionPlaceholderPage
                title="Job Search Pipeline"
                description="Monitor applications, recruiter calls, technical rounds, and final offers."
              />
            }
          />
          <Route
            path="/calendar"
            element={
              <SectionPlaceholderPage
                title="60-Day Calendar"
                description="Review and update daily check-ins across your 60-day plan."
              />
            }
          />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
