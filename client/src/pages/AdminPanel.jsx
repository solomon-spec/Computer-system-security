import { useState, useEffect } from 'react';
import axios from 'axios';

const AdminPanel = () => {
    const [users, setUsers] = useState([]);
    const [editingUser, setEditingUser] = useState(null);
    const [formData, setFormData] = useState({});

    const [requests, setRequests] = useState([]);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('http://localhost:5050/api/admin/users');
            setUsers(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await axios.get('http://localhost:5050/api/admin/role-requests');
            setRequests(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchUsers();
        fetchRequests();
    }, []);

    const handleEdit = (user) => {
        setEditingUser(user._id);
        setFormData({
            role: user.role,
            accountStatus: user.accountStatus,
            securityLabel: user.securityLabel,
            department: user.department || 'General' // Default
        });
    };

    const handleSave = async (id) => {
        try {
            await axios.put(`http://localhost:5050/api/admin/users/${id}`, formData);
            setEditingUser(null);
            fetchUsers();
        } catch (err) {
            alert('Error updating user');
        }
    };

    const processRequest = async (id, status) => {
        try {
            await axios.put(`http://localhost:5050/api/admin/role-requests/${id}`, { status });
            fetchRequests();
            fetchUsers(); // Role might have changed
        } catch (err) {
            alert('Error processing request');
        }
    };

    return (
        <div className="container">
            <h1>Admin Management</h1>
            <div className="card glass">
                <h2>Users</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Username</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Security (MAC)</th>
                            <th>Dept (ABAC)</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map(user => (
                            <tr key={user._id}>
                                <td>{user.username} <br /><small>{user.email}</small></td>

                                <td>
                                    {editingUser === user._id ? (
                                        <select value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })} style={{ color: 'black' }}>
                                            <option value="User">User</option>
                                            <option value="Bank Staff">Bank Staff</option>
                                            <option value="Auditor">Auditor</option>
                                            <option value="Admin">Admin</option>
                                        </select>
                                    ) : user.role}
                                </td>

                                <td>
                                    {editingUser === user._id ? (
                                        <select value={formData.accountStatus} onChange={e => setFormData({ ...formData, accountStatus: e.target.value })} style={{ color: 'black' }}>
                                            <option value="Active">Active</option>
                                            <option value="Locked">Locked</option>
                                        </select>
                                    ) : (
                                        <span className={user.accountStatus === 'Active' ? 'text-success' : 'text-danger'}>{user.accountStatus}</span>
                                    )}
                                </td>

                                <td>
                                    {editingUser === user._id ? (
                                        <select value={formData.securityLabel} onChange={e => setFormData({ ...formData, securityLabel: e.target.value })} style={{ color: 'black' }}>
                                            <option value="Public">Public</option>
                                            <option value="Internal">Internal</option>
                                            <option value="Confidential">Confidential</option>
                                        </select>
                                    ) : user.securityLabel}
                                </td>

                                <td>
                                    {editingUser === user._id ? (
                                        <select value={formData.department} onChange={e => setFormData({ ...formData, department: e.target.value })} style={{ color: 'black' }}>
                                            <option value="General">General</option>
                                            <option value="Finance">Finance</option>
                                            <option value="IT">IT</option>
                                            <option value="HR">HR</option>
                                        </select>
                                    ) : (user.department || 'General')}
                                </td>

                                <td>
                                    {editingUser === user._id ? (
                                        <button className="btn btn-primary" onClick={() => handleSave(user._id)} style={{ fontSize: '0.8rem', padding: '0.5rem' }}>Save</button>
                                    ) : (
                                        <button className="btn" style={{ border: '1px solid var(--border)' }} onClick={() => handleEdit(user)}>Edit</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="card glass" style={{ marginTop: '2rem' }}>
                <h2>Role Requests</h2>
                {requests.length === 0 ? <p>No pending requests.</p> : (
                    <table>
                        <thead>
                            <tr>
                                <th>User</th>
                                <th>Requested Role</th>
                                <th>Reason</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {requests.map(req => (
                                <tr key={req._id}>
                                    <td>{req.user?.username}</td>
                                    <td>{req.requestedRole}</td>
                                    <td>{req.reason}</td>
                                    <td>
                                        <button className="btn text-success" style={{ marginRight: '1rem', border: '1px solid green' }} onClick={() => processRequest(req._id, 'Approved')}>Approve</button>
                                        <button className="btn text-danger" style={{ border: '1px solid red' }} onClick={() => processRequest(req._id, 'Rejected')}>Reject</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default AdminPanel;
