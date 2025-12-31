import { useState, useEffect } from 'react';
import axios from 'axios';

const Approvals = () => {
    const [transactions, setTransactions] = useState([]);
    const [msg, setMsg] = useState('');

    const fetchPending = async () => {
        try {
            const res = await axios.get('http://localhost:5050/api/payments/pending');
            setTransactions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    const handleReview = async (id, status) => {
        try {
            await axios.put(`http://localhost:5050/api/payments/${id}/review`, { status, note: 'Reviewed by staff' });
            setMsg(`Transaction ${status} Successfully`);
            fetchPending();
            setTimeout(() => setMsg(''), 3000);
        } catch (err) {
            alert('Error processing transaction');
        }
    };

    return (
        <div className="container">
            <h1>Payment Approvals</h1>
            {msg && <div className="text-success text-center mb-4">{msg}</div>}

            <div className="card glass">
                {transactions.length === 0 ? <p>No pending transactions found.</p> : (
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Sender</th>
                                <th>Receiver</th>
                                <th>Amount</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.map(tx => (
                                <tr key={tx._id}>
                                    <td>{new Date(tx.createdAt).toLocaleString()}</td>
                                    <td>{tx.sender?.username}</td>
                                    <td>{tx.receiver?.username}</td>
                                    <td>ETB {tx.amount}</td>
                                    <td className="flex gap-2">
                                        <button
                                            className="btn btn-primary"
                                            style={{ backgroundColor: 'var(--secondary)', fontSize: '0.8rem', padding: '0.5rem' }}
                                            onClick={() => handleReview(tx._id, 'Approved')}
                                        >
                                            Approve
                                        </button>
                                        <button
                                            className="btn btn-danger"
                                            style={{ fontSize: '0.8rem', padding: '0.5rem' }}
                                            onClick={() => handleReview(tx._id, 'Rejected')}
                                        >
                                            Reject
                                        </button>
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

export default Approvals;
