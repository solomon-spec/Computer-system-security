import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import AuditLogs from './pages/AuditLogs'; // To be created
import Approvals from './pages/Approvals'; // To be created
import AdminPanel from './pages/AdminPanel'; // To be created
import RoleRequest from './pages/RoleRequest';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Navbar />
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/history" element={<History />} />
            <Route path="/request-role" element={<RoleRequest />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Auditor']} />}>
            <Route path="/audit" element={<AuditLogs />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Bank Staff']} />}>
            <Route path="/approvals" element={<Approvals />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin" element={<AdminPanel />} />
          </Route>

        </Routes>
      </AuthProvider>
    </Router>
  );
}

export default App;
