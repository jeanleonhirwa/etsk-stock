import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RequestsList from './pages/RequestsList';
import StockList from './pages/StockList';
import History from './pages/History';
import Users from './pages/Users';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';

// Mock auth hook - replace with real implementation
const useAuth = () => {
    // For now, let's assume the user is logged in.
    // In a real app, you'd check for a token in localStorage.
    const user = JSON.parse(localStorage.getItem('user'));
    return { isAuthenticated: !!user, user };
};

function PrivateRoute({ children }) {
  const { isAuthenticated } = useAuth();
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
    const { isAuthenticated, user } = useAuth();

    return (
        <Router>
            <div className="app-container">
                {isAuthenticated && <Sidebar />}
                <main className="main-content">
                    {isAuthenticated && <Topbar user={user} />}
                    <div className="page-content">
                        <Routes>
                            <Route path="/login" element={<Login />} />
                            <Route path="/" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
                            <Route path="/requests" element={<PrivateRoute><RequestsList /></PrivateRoute>} />
                            <Route path="/stock" element={<PrivateRoute><StockList /></PrivateRoute>} />
                            <Route path="/history" element={<PrivateRoute><History /></PrivateRoute>} />
                            <Route path="/users" element={<PrivateRoute><Users /></PrivateRoute>} />
                            {/* Redirect root to dashboard if logged in */}
                            <Route path="*" element={<Navigate to={isAuthenticated ? "/" : "/login"} />} />
                        </Routes>
                    </div>
                </main>
            </div>
        </Router>
    );
}

export default App;
