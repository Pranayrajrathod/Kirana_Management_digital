import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Modal, Badge } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaUsers, FaMoneyCheckAlt, FaPhoneAlt } from 'react-icons/fa';
import axios from 'axios';

const Customers = () => {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const [newCustomer, setNewCustomer] = useState({ name: '', phone: '' });

    useEffect(() => {
        fetchCustomers();
    }, []);

    const fetchCustomers = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/customers');
            setCustomers(res.data);
        } catch (error) {
            console.error('Error fetching customers', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddCustomer = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/customers', newCustomer);
            setShowModal(false);
            setNewCustomer({ name: '', phone: '' });
            fetchCustomers();
        } catch (error) {
            console.error('Error adding customer', error);
        }
    };

    return (
        <Container>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <FaUsers className="text-success" /> Khata Book
                        </h2>
                        <p className="text-muted">Manage your regular customers and their credit</p>
                    </div>
                    <Button variant="success" onClick={() => setShowModal(true)} className="d-flex align-items-center gap-2 shadow-sm">
                        <FaPlus /> Add Customer
                    </Button>
                </div>

                <Card className="shadow-sm border-0" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                    {loading ? (
                        <div className="text-center p-5">
                            <div className="spinner-border text-success" role="status"></div>
                        </div>
                    ) : (
                        <Table responsive hover className="mb-0 align-middle">
                            <thead className="bg-light">
                                <tr>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Customer Name</th>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Contact</th>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Pending Credit</th>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Khata Score</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {customers.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5 text-muted">
                                                No customers found. Click "Add Customer" to start.
                                            </td>
                                        </tr>
                                    ) : (
                                        customers.map((customer) => (
                                            <motion.tr
                                                key={customer._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                whileHover={{ backgroundColor: 'rgba(16, 185, 129, 0.05)' }}
                                            >
                                                <td className="px-4 py-3 fw-bold">{customer.name}</td>
                                                <td className="px-4 py-3">
                                                    <div className="d-flex align-items-center gap-2 text-muted">
                                                        {customer.phone ? <><FaPhoneAlt size={12} /> {customer.phone}</> : '-'}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`fw-bold ${customer.totalCredit > 0 ? 'text-danger' : 'text-success'}`}>
                                                        ₹{customer.totalCredit}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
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

            {/* Add Customer Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton className="border-0 pb-0">
                    <Modal.Title className="fw-bold">Add New Customer</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleAddCustomer}>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold text-muted small">Customer Name</Form.Label>
                            <Form.Control
                                type="text"
                                required
                                value={newCustomer.name}
                                onChange={(e) => setNewCustomer({ ...newCustomer, name: e.target.value })}
                                placeholder="e.g. Ramesh Kumar"
                            />
                        </Form.Group>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold text-muted small">Phone Number (Optional)</Form.Label>
                            <Form.Control
                                type="tel"
                                value={newCustomer.phone}
                                onChange={(e) => setNewCustomer({ ...newCustomer, phone: e.target.value })}
                                placeholder="10-digit number"
                            />
                        </Form.Group>
                        <Button variant="success" type="submit" className="w-100 py-2 mt-2 fw-bold text-white rounded">
                            Save Customer
                        </Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default Customers;
