import React, { useState, useEffect, useContext } from 'react';
import { Container, Table, Badge, Card, Spinner, Row, Col, Form, InputGroup } from 'react-bootstrap';
import { FaHistory, FaSearch, FaFilter, FaIndianRupeeSign, FaCalendarAlt } from 'react-icons/fa';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';

const History = () => {
    const { user } = useContext(AuthContext);
    const [bills, setBills] = useState([]);
    const [filteredBills, setFilteredBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');

    useEffect(() => {
        fetchHistory();
    }, [user]);

    // Filter logic whenever search term or status changes
    useEffect(() => {
        let result = bills;
        if (searchTerm) {
            result = result.filter(bill => 
                bill.customer?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                bill._id.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        if (filterStatus !== 'all') {
            result = result.filter(bill => bill.status === filterStatus);
        }
        setFilteredBills(result);
    }, [searchTerm, filterStatus, bills]);

    const fetchHistory = async () => {
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const res = await axios.get('http://localhost:5000/api/billing/history', config);
            setBills(res.data);
            setFilteredBills(res.data);
        } catch (err) {
            console.error('Error fetching history:', err);
        } finally {
            setLoading(false);
        }
    };

    const stats = {
        totalRevenue: filteredBills.reduce((acc, curr) => acc + curr.totalAmount, 0),
        pendingCredit: filteredBills.filter(b => b.status !== 'paid').reduce((acc, curr) => acc + curr.totalAmount, 0),
        transactionCount: filteredBills.length
    };

    if (loading) return (
        <Container className="text-center mt-5">
            <Spinner animation="grow" variant="primary" />
            <p className="mt-3 text-muted">Loading your records...</p>
        </Container>
    );

    return (
        <Container className="py-4">
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <FaHistory className="text-primary" /> Transaction History
                        </h2>
                        <p className="text-muted">Track all sales and credit transactions</p>
                    </div>
                </div>

                {/* Summary Cards */}
                <Row className="mb-4 g-3">
                    <Col md={4}>
                        <Card className="border-0 shadow-sm bg-primary text-white p-3" style={{ borderRadius: '15px' }}>
                            <small className="opacity-75 text-uppercase fw-bold">Total Sales (Filtered)</small>
                            <h3 className="fw-bold mb-0">₹{stats.totalRevenue.toLocaleString()}</h3>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="border-0 shadow-sm bg-danger text-white p-3" style={{ borderRadius: '15px' }}>
                            <small className="opacity-75 text-uppercase fw-bold">Unpaid Credit</small>
                            <h3 className="fw-bold mb-0">₹{stats.pendingCredit.toLocaleString()}</h3>
                        </Card>
                    </Col>
                    <Col md={4}>
                        <Card className="border-0 shadow-sm bg-dark text-white p-3" style={{ borderRadius: '15px' }}>
                            <small className="opacity-75 text-uppercase fw-bold">Orders</small>
                            <h3 className="fw-bold mb-0">{stats.transactionCount} Bills</h3>
                        </Card>
                    </Col>
                </Row>

                {/* Filters */}
                <Card className="mb-4 border-0 shadow-sm p-3" style={{ borderRadius: '15px' }}>
                    <Row className="g-3">
                        <Col md={8}>
                            <InputGroup>
                                <InputGroup.Text className="bg-white border-end-0">
                                    <FaSearch className="text-muted" />
                                </InputGroup.Text>
                                <Form.Control
                                    placeholder="Search by customer name or bill ID..."
                                    className="border-start-0 ps-0 shadow-none"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </InputGroup>
                        </Col>
                        <Col md={4}>
                            <Form.Select 
                                className="shadow-none" 
                                value={filterStatus}
                                onChange={(e) => setFilterStatus(e.target.value)}
                            >
                                <option value="all">All Status</option>
                                <option value="paid">Paid (Cash/Online)</option>
                                <option value="unpaid">Unpaid (Credit)</option>
                            </Form.Select>
                        </Col>
                    </Row>
                </Card>

                {/* Data Table */}
                <Card className="shadow-sm border-0" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                    <Table hover responsive className="mb-0 align-middle">
                        <thead className="bg-light">
                            <tr className="text-muted small text-uppercase">
                                <th className="px-4 py-3">Date</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Amount</th>
                                <th>Payment</th>
                                <th className="text-center">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredBills.length === 0 ? (
                                <tr>
                                    <td colSpan="6" className="text-center py-5 text-muted">No transactions found matching your criteria.</td>
                                </tr>
                            ) : (
                                filteredBills.map((bill) => (
                                    <tr key={bill._id} className="border-bottom-0">
                                        <td className="px-4 py-3">
                                            <div className="d-flex flex-column">
                                                <span className="fw-bold">{new Date(bill.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</span>
                                                <small className="text-muted" style={{fontSize: '10px'}}>{new Date(bill.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small>
                                            </div>
                                        </td>
                                        <td>
                                            <div className="fw-bold">{bill.customer?.name || 'Walk-in Customer'}</div>
                                            <small className="text-muted" style={{fontSize: '11px'}}>#{bill._id.slice(-6).toUpperCase()}</small>
                                        </td>
                                        <td>
                                            <Badge bg="light" text="dark" className="border">
                                                {bill.items.length} {bill.items.length === 1 ? 'item' : 'items'}
                                            </Badge>
                                        </td>
                                        <td className="fw-bold text-primary">₹{bill.totalAmount}</td>
                                        <td>
                                            <span className="text-uppercase fw-semibold" style={{fontSize: '12px'}}>
                                                {bill.paymentMode === 'cash' ? '💵 Cash' : bill.paymentMode === 'online' ? '📱 Online' : '📒 Credit'}
                                            </span>
                                        </td>
                                        <td className="text-center">
                                            <Badge 
                                                bg={bill.status === 'paid' ? 'success' : 'danger'}
                                                className="rounded-pill px-3 py-2"
                                                style={{ minWidth: '80px' }}
                                            >
                                                {bill.status === 'paid' ? 'Paid' : 'Unpaid'}
                                            </Badge>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </Table>
                </Card>
            </motion.div>
        </Container>
    );
};

export default History;