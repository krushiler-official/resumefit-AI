import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import App from "./App";
import Login from "./pages/Login";
import AnalysisHistory from "./pages/AnalysisHistory";
import AnalysisDetail from "./pages/AnalysisDetail";

function ProtectedRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function AppRouter() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <App />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history"
            element={
              <ProtectedRoute>
                <AnalysisHistory />
              </ProtectedRoute>
            }
          />
          <Route
            path="/history/:id"
            element={
              <ProtectedRoute>
                <AnalysisDetail />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <main className="min-h-screen grid place-items-center bg-slate-50 p-6">
                <div className="text-center">
                  <h1 className="text-3xl font-bold">404 — Page not found</h1>
                  <a href="/" className="mt-4 inline-block text-blue-600 underline">
                    Return to dashboard
                  </a>
                </div>
              </main>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
