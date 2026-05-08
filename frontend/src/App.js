/**
 * App.js — Main React application with routing
 */
import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';

import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Navbar, ProtectedRoute } from './components/common';

import { HomePage }                  from './pages/HomePage';
import { LoginPage, RegisterPage }   from './pages/AuthPages';
import { DashboardPage }             from './pages/DashboardPage';
import { SearchPage }                from './pages/SearchPage';
import { PracticePage }              from './pages/PracticePage';
import { TestPage }                  from './pages/TestPage';
import { ResultPage }                from './pages/ResultPage';
import { HistoryPage }               from './pages/HistoryPage';
import { LeaderboardPage }           from './pages/LeaderboardPage';
import { DailyChallengePage }        from './pages/DailyChallengePage';

import './styles/globals.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <div className="app-shell">
            <Navbar />
            <Routes>
              {/* Public */}
              <Route path="/"         element={<HomePage />} />
              <Route path="/login"    element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Protected */}
              <Route path="/dashboard"      element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/search"         element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
              <Route path="/practice"       element={<ProtectedRoute><PracticePage /></ProtectedRoute>} />
              <Route path="/test"           element={<ProtectedRoute><TestPage /></ProtectedRoute>} />
              <Route path="/result/:testId" element={<ProtectedRoute><ResultPage /></ProtectedRoute>} />
              <Route path="/history"        element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
              <Route path="/leaderboard"    element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
              <Route path="/daily"          element={<ProtectedRoute><DailyChallengePage /></ProtectedRoute>} />

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </div>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
