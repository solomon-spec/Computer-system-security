import { useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (!user) return null;

    return (
        <nav className="glass" style={{ padding: '1rem 2rem', borderBottom: '1px solid var(--border)', position: 'sticky', top: 0, zIndex: 100 }}>
            <div className="container flex justify-between items-center" style={{ padding: 0 }}>
                <Link to="/" style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'white' }}>
                    SecurePay
                </Link>

                <div className="flex items-center gap-4">
                    <Link to="/">Dashboard</Link>
                    <Link to="/history">History</Link>
                    <Link to="/request-role">Request Role</Link>
                    {(user.role === 'Admin' || user.role === 'Auditor') && (
                        <Link to="/audit">Audit Logs</Link>
                    )}
                    {(user.role === 'Admin' || user.role === 'Bank Staff') && (
                        <Link to="/approvals">Approvals</Link>
                    )}
                    {user.role === 'Admin' && (
                        <Link to="/admin">Admin</Link>
                    )}

                    <div style={{ marginLeft: '1rem', paddingLeft: '1rem', borderLeft: '1px solid var(--border)' }}>
                        <span style={{ marginRight: '1rem', color: 'var(--primary)' }}>{user.username} ({user.role})</span>
                        <button onClick={handleLogout} className="btn btn-danger" style={{ padding: '0.5rem 1rem', fontSize: '0.9rem' }}>
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
