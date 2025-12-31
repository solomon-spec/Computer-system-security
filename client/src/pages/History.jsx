import { useState, useEffect } from 'react';
import axios from 'axios';

const History = () => {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchHistory();
    }, []);

    const fetchHistory = async () => {
        try {
            const res = await axios.get('http://localhost:5050/api/payments/history');
            setTransactions(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleShare = async (txId, userId) => {
        try {
            await axios.post(`http://localhost:5050/api/payments/${txId}/share`, { userId });
            alert('Transaction shared successfully!');
        } catch (err) {
            alert(err.response?.data?.message || 'Error sharing transaction');
        }
    };

    return (
        <div className="container">
            <h1>Transaction History</h1>

            <div className="card glass">
                {loading ? <p>Loading...</p> : (
                    <table>
                        <thead>
                            <tr>
                                <th>Date</th>
                                <th>Sender</th>
                                <th>Receiver</th>
                                <th>Amount (ETB)</th>
                                <th>Status</th>
                                <th>Type</th>
                            </tr>
                        </thead>
                        <tbody>
                            {transactions.length === 0 ? (
                                <tr><td colSpan="7" className="text-center">No transactions found</td></tr>
                            ) : (
                                transactions.map(tx => (
                                    <tr key={tx._id}>
                                        <td>{new Date(tx.createdAt).toLocaleString()}</td>
                                        <td>{tx.sender?.username || 'Unknown'}</td>
                                        <td>{tx.receiver?.username || 'Unknown'}</td>
                                        <td style={{ fontWeight: 'bold' }}>{tx.amount}</td>
                                        <td>
                                            <span style={{
                                                color: tx.status === 'Completed' ? 'var(--secondary)' :
                                                    tx.status === 'Pending' ? 'orange' : 'var(--danger)'
                                            }}>
                                                {tx.status}
                                            </span>
                                        </td>
                                        <td>{tx.type}</td>
                                        <td>
                                            <button
                                                className="btn"
                                                style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem', border: '1px solid var(--border)' }}
                                                onClick={() => {
                                                    const userId = prompt("Enter User ID to share this transaction with:");
                                                    if (userId) handleShare(tx._id, userId);
                                                }}
                                            >
                                                Share
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
};

export default History;
