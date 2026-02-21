import React, { useState, useEffect, useContext } from 'react';
import { Container, Table, Badge, Card, Spinner } from 'react-bootstrap';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

const History = () => {
    const { user } = useContext(AuthContext);
    const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHistory = async () => {
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const res = await axios.get('http://localhost:5000/api/billing/history', config);
                setBills(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchHistory();
    }, [user]);

    if (loading) return <Container className="text-center mt-5"><Spinner animation="border" /></Container>;

    return (
        <Container className="py-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <h2 className="fw-bold mb-4">Transaction History</h2>
                <Card className="shadow-sm border-0" style={{ borderRadius: '16px' }}>
                    <Table hover responsive className="mb-0">
                        <thead className="bg-light">
                            <tr>
                                <th>Date</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Payment</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {bills.map((bill) => (
                                <tr key={bill._id}>
                                    <td>{new Date(bill.createdAt).toLocaleDateString('en-IN')}</td>
                                    <td>{bill.customer?.name || 'Walk-in'}</td>
                                    <td>{bill.items.length} items</td>
                                    <td className="fw-bold">₹{bill.totalAmount}</td>
                                    <td className="text-uppercase small">{bill.paymentMode}</td>
                                    <td>
                                        <Badge 
                                            bg={bill.status === 'paid' ? 'success' : 'danger'}
                                            className="px-3 py-2"
                                        >
                                            {bill.status === 'paid' ? 'Done' : 'Pending'}
                                        </Badge>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </Table>
                </Card>
            </motion.div>
        </Container>
    );
};

export default History;