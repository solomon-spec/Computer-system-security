import { useState } from 'react';
import axios from 'axios';

const RoleRequest = () => {
    const [requestedRole, setRequestedRole] = useState('Bank Staff');
    const [reason, setReason] = useState('');
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMsg('');
        setError('');

        try {
            await axios.post('http://localhost:5050/api/admin/request-role', { requestedRole, reason });
            setMsg('Request submitted successfully!');
            setReason('');
        } catch (err) {
            setError(err.response?.data?.message || 'Error submitting request');
        }
    };

    return (
        <div className="container">
            <div className="card glass" style={{ maxWidth: '500px', margin: '2rem auto' }}>
                <h2 className="text-center">Request Role Upgrade</h2>
                {msg && <div className="text-success text-center">{msg}</div>}
                {error && <div className="text-danger text-center">{error}</div>}

                <form onSubmit={handleSubmit} className="mt-4">
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Role Requested</label>
                    <select
                        className="input-field"
                        value={requestedRole}
                        onChange={e => setRequestedRole(e.target.value)}
                        style={{ color: 'white' }}
                    >
                        <option value="Bank Staff">Bank Staff</option>
                        <option value="Auditor">Auditor</option>
                        <option value="Admin">Admin</option>
                    </select>

                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Reason</label>
                    <textarea
                        className="input-field"
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                        placeholder="Why do you need this role?"
                        rows="4"
                        required
                    />

                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Submit Request</button>
                </form>
            </div>
        </div>
    );
};

export default RoleRequest;
