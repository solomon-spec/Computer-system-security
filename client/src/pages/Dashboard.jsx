import { useState, useContext, useEffect } from 'react';
import axios from 'axios';
import AuthContext from '../context/AuthContext';

const Dashboard = () => {
    const { user } = useContext(AuthContext);
    const [recipientId, setRecipientId] = useState('');
    const [amount, setAmount] = useState('');
    const [msg, setMsg] = useState('');
    const [error, setError] = useState('');
    const [users, setUsers] = useState([]);
    const [balance, setBalance] = useState(user.balance || 0);

    useEffect(() => {
        // Refresh user data (esp balance) ? For now we rely on login, but we should fetch it.
        // Or just assume local user state is mostly fresh.
        // Let's fetch the list of users to transfer to (for convenience) if we are User/Admin
        const fetchUsers = async () => {
            try {
                // We need an endpoint to list possible recipients. Admin /users endpoint might be restricted.
                // Maybe we can search by email or just type user ID. 
                // For "Simulated" platform, listing all users is fine for convenience.
                // But Admin /users is restricted.
                // Let's assume we copy ID from somewhere or use a new public endpoint to list users (name/id only).
            } catch (e) { }
        };
    }, []);

    const handleTransfer = async (e) => {
        e.preventDefault();
        setError('');
        setMsg('');

        try {
            await axios.post('http://localhost:5050/api/payments/send', {
                receiverId: recipientId,
                amount: Number(amount)
            });
            setMsg('Payment Initiated Successfully!');
            setRecipientId('');
            setAmount('');
            // Update balance locally or re-fetch
            setBalance(prev => prev - Number(amount));
        } catch (err) {
            setError(err.response?.data?.message || 'Transfer failed');
        }
    };

    return (
        <div className="container">
            <div className="flex justify-between items-center" style={{ marginBottom: '2rem' }}>
                <h1>Dashboard</h1>
                <div className="card" style={{ padding: '1rem 2rem', marginBottom: 0 }}>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Current Balance</span>
                    <div style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>ETB {balance}</div>
                </div>
            </div>

            <div className="text-center" style={{ marginBottom: '2rem', color: 'var(--text-muted)' }}>
                Your User ID: <span style={{ color: 'white', userSelect: 'all', cursor: 'pointer' }} title="Click to copy" onClick={() => navigator.clipboard.writeText(user._id)}>{user._id}</span>
            </div>

            <div className="card glass" style={{ maxWidth: '600px', margin: '0 auto' }}>
                <h2>Send Payment</h2>
                {msg && <div className="text-success text-center">{msg}</div>}
                {error && <div className="text-danger text-center">{error}</div>}

                <form onSubmit={handleTransfer} className="mt-4">
                    {/* In a real app we would have a user search. Here we ask for ID. */}
                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Recipient ID</label>
                    <input
                        type="text"
                        className="input-field"
                        placeholder="Enter User ID"
                        value={recipientId}
                        onChange={e => setRecipientId(e.target.value)}
                        required
                    />

                    <label style={{ display: 'block', marginBottom: '0.5rem' }}>Amount (ETB)</label>
                    <input
                        type="number"
                        className="input-field"
                        placeholder="0.00"
                        value={amount}
                        onChange={e => setAmount(e.target.value)}
                        required
                        min="1"
                    />

                    <div className="text-center">
                        <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Send Money</button>
                    </div>

                    <p style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        * Transactions over 10,000 ETB require approval.
                    </p>
                </form>
            </div>
        </div>
    );
};

export default Dashboard;
