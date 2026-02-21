import React, { useState, useEffect, useContext } from 'react';
import { Container, Card, Button, Form, Table, Modal, Badge, Spinner } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaUsers, FaPhoneAlt } from 'react-icons/fa';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const Customers = () => {
    const { user } = useContext(AuthContext);
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

    // 1. Memoized config to ensure headers are always fresh
    const getConfig = () => ({
        headers: {
            Authorization: `Bearer ${user?.token}`,
        },
    });

    useEffect(() => {
        // Only fetch if user and token actually exist
        if (user && user.token) {
            fetchCustomers();
        } else {
            // If no user after 2 seconds, stop loading to show "Login Required"
            const timer = setTimeout(() => setLoading(false), 2000);
            return () => clearTimeout(timer);
        }
    }, [user]);

    const fetchCustomers = async () => {
        try {
            setLoading(true);
            const res = await axios.get('http://localhost:5000/api/customers', getConfig());
            setCustomers(res.data);
        } catch (error) {
            console.error('Fetch Error:', error.response?.data?.message || error.message);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCustomer = async (e) => {
        e.preventDefault();
        
        // Safety check for Token
        if (!user?.token) {
            alert("Session expired. Please login again.");
            return;
        }

        try {
            await axios.post('http://localhost:5000/api/customers', newCustomer, getConfig());
            setShowModal(false);
            setNewCustomer({ name: '', phone: '' });
            fetchCustomers(); // Refresh the list
        } catch (error) {
            const errorMsg = error.response?.data?.message || 'Failed to add customer';
            console.error('Add Error:', errorMsg);
            alert(errorMsg);
        }
    };

    if (!user) {
        return (
            <Container className="text-center mt-5">
                <h4>Please login to view Khata Book</h4>
            </Container>
        );
    }

    return (
        <Container>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <FaUsers className="text-success" /> Khata Book
                        </h2>
                        <p className="text-muted">Manage regular customers and their credit</p>
                    </div>
                    <Button variant="success" onClick={() => setShowModal(true)} className="d-flex align-items-center gap-2 shadow-sm rounded-pill px-4 py-2">
                        <FaPlus /> Add Customer
                    </Button>
                </div>

                <Card className="shadow-sm border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                    {loading ? (
                        <div className="text-center p-5">
                            <Spinner animation="border" variant="success" />
                            <p className="mt-2 text-muted">Loading customers...</p>
                        </div>
                    ) : (
                        <Table responsive hover className="mb-0 align-middle">
                            <thead className="bg-light">
                                <tr>
                                    <th className="py-3 px-4 text-muted fw-bold">Customer Name</th>
                                    <th className="py-3 px-4 text-muted fw-bold">Contact</th>
                                    <th className="py-3 px-4 text-muted fw-bold">Pending Credit</th>
                                    <th className="py-3 px-4 text-muted fw-bold text-center">Khata Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence mode='wait'>
                                    {customers.length === 0 ? (
                                        <motion.tr initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                                            <td colSpan="4" className="text-center py-5 text-muted">
                                                No customers yet. Start by adding your first regular customer!
                                            </td>
                                        </motion.tr>
                                    ) : (
                                        customers.map((customer) => (
                                            <motion.tr
                                                key={customer._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                            >
                                                <td className="px-4 py-3 fw-bold">{customer.name}</td>
                                                <td className="px-4 py-3">
                                                    <div className="text-muted">
                                                        <FaPhoneAlt size={12} className="me-2" />
                                                        {customer.phone || 'No phone'}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`fw-bold ${customer.totalCredit > 0 ? 'text-danger' : 'text-success'}`}>
                                                        ₹{customer.totalCredit}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-center">
                                                    <Badge bg={customer.khataScore >= 600 ? "success" : "warning"} className="p-2 px-3 rounded-pill">
                                                        {customer.khataScore}
                                                    </Badge>
                                                </td>
                                            </motion.tr>
                                        ))
                                    )}
                                </AnimatePresence>
                            </tbody>
                        </Table>
                    )}
                </Card>
            </motion.div>

            {/* Modal remains same as your snippet */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton className="border-0">
                    <Modal.Title className="fw-bold">New Khata Entry</Modal.Title>
                </Modal.Header>
                <Modal.Body className="pt-0">
                    <Form onSubmit={handleAddCustomer}>
                        <Form.Group className="mb-3">
                            <Form.Label className="small fw-bold text-muted">NAME</Form.Label>
                            <Form.Control type="text" required value={newCustomer.name} onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })} placeholder="Full Name" />
                        </Form.Group>
                        <Form.Group className="mb-4">
                            <Form.Label className="small fw-bold text-muted">PHONE NUMBER</Form.Label>
                            <Form.Control type="tel" value={newCustomer.phone} onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })} placeholder="10-digit mobile" />
                        </Form.Group>
                        <Button variant="success" type="submit" className="w-100 py-3 fw-bold rounded-pill shadow-sm">
                            Save Customer
                        </Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default Customers;