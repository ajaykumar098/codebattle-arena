import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import SetupCheck from "./pages/SetupCheck";
import Dashboard from "./pages/Dashboard";
import Problems from "./pages/Problems";
import ProblemDetail from "./pages/ProblemDetail";
import Coding from "./pages/Coding";
import PlayWithFriend from "./pages/PlayWithFriend";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";

function AppContent() {
  const location = useLocation();
  const hideNavbar = location.pathname === "/login" || location.pathname === "/register";

  return (
    <div className="min-h-dvh bg-canvas text-fg">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      {!hideNavbar && <Navbar />}
      <div id="main-content" key={location.pathname} className="animate-fade-in">
        <Routes>
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/setup-check" element={<SetupCheck />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Problems />
              </ProtectedRoute>
            }
          />
          <Route path="/problems" element={<Navigate to="/" replace />} />
          <Route path="/problems/:slug" element={<ProblemDetail />} />
          <Route
            path="/coding"
            element={
              <ProtectedRoute>
                <Coding />
              </ProtectedRoute>
            }
          />
          <Route
            path="/play"
            element={
              <ProtectedRoute>
                <PlayWithFriend />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
