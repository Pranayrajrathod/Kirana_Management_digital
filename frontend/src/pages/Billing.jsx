import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Table } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFileInvoiceDollar, FaTrash, FaCheckCircle, FaSearch } from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Billing = () => {
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);

    // Bill State
    const [selectedCustomer, setSelectedCustomer] = useState('');
    const [paymentMode, setPaymentMode] = useState('cash');
    const [billItems, setBillItems] = useState([]);

    // Search/Add Product State
    const [searchTerm, setSearchTerm] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prodRes, custRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/products'),
                    axios.get('http://localhost:5000/api/customers')
                ]);
                setProducts(prodRes.data);
                setCustomers(custRes.data);
            } catch (err) {
                console.error('Failed to fetch data for billing', err);
            }
        };
        fetchData();
    }, []);

    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleAddItem = (product) => {
        const existingItem = billItems.find(item => item.product === product._id);
        if (existingItem) {
            setBillItems(billItems.map(item =>
                item.product === product._id
                    ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.price }
                    : item
            ));
        } else {
            setBillItems([...billItems, {
                product: product._id,
                name: product.name,
                price: product.price,
                quantity: 1,
                total: product.price
            }]);
        }
        setSearchTerm('');
    };

    const handleRemoveItem = (id) => {
        setBillItems(billItems.filter(item => item.product !== id));
    };

    const updateQuantity = (id, newQuantity) => {
        if (newQuantity < 1) return;
        setBillItems(billItems.map(item =>
            item.product === id
                ? { ...item, quantity: newQuantity, total: newQuantity * item.price }
                : item
        ));
    };

    const totalAmount = billItems.reduce((acc, current) => acc + current.total, 0);

    const handleSubmitBill = async () => {
        if (billItems.length === 0) return alert('Add items to bill!');
        if (paymentMode === 'credit' && !selectedCustomer) return alert('Select customer for credit bill!');

        setIsSubmitting(true);
        try {
            const payload = {
                items: billItems,
                totalAmount,
                paymentMode,
                ...(selectedCustomer && { customer: selectedCustomer })
            };

            await axios.post('http://localhost:5000/api/billing', payload);
            alert('Bill generated successfully!');
            navigate('/');
        } catch (error) {
            console.error(error);
            alert(error.response?.data?.message || 'Error generating bill');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Container>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="mb-4">
                    <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                        <FaFileInvoiceDollar className="text-primary" /> New Checkout
                    </h2>
                    <p className="text-muted">Create a new bill instantly.</p>
                </div>

                <Row>
                    {/* Left Column: Product Search & Customer Selection */}
                    <Col lg={7} className="mb-4">
                        <Card className="shadow-sm border-0 mb-4" style={{ borderRadius: '16px' }}>
                            <Card.Body>
                                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                    <FaSearch className="text-muted" /> Add Products to Bill
                                </h5>
                                <div className="position-relative mb-3">
                                    <Form.Control
                                        type="text"
                                        placeholder="Search for product..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="py-2"
                                    />
                                    {searchTerm && (
                                        <Card className="position-absolute w-100 z-3 shadow mt-1 border-0" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                            <div className="list-group list-group-flush rounded border-0">
                                                {filteredProducts.map(p => (
                                                    <button
                                                        key={p._id}
                                                        className="list-group-item list-group-item-action d-flex justify-content-between align-items-center"
                                                        onClick={() => handleAddItem(p)}
                                                        disabled={p.stockQuantity <= 0}
                                                    >
                                                        <span>{p.name} <span className="text-muted small">({p.stockQuantity} in stock)</span></span>
                                                        <span className="fw-bold">₹{p.price}</span>
                                                    </button>
                                                ))}
                                                {filteredProducts.length === 0 && <span className="list-group-item text-muted">No products found</span>}
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            </Card.Body>
                        </Card>

                        <Card className="shadow-sm border-0" style={{ borderRadius: '16px' }}>
                            <Card.Body>
                                <h5 className="fw-bold mb-3 text-muted">Customer & Payment</h5>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="small fw-bold text-uppercase text-muted">Select Customer</Form.Label>
                                            <Form.Select value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
                                                <option value="">Walk-in Customer</option>
                                                {customers.map(c => (
                                                    <option key={c._id} value={c._id}>{c.name}</option>
                                                ))}
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                    <Col md={6}>
                                        <Form.Group className="mb-3">
                                            <Form.Label className="small fw-bold text-uppercase text-muted">Payment Mode</Form.Label>
                                            <Form.Select value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                                                <option value="cash">Cash</option>
                                                <option value="upi">UPI</option>
                                                <option value="credit">Khata (Credit)</option>
                                            </Form.Select>
                                        </Form.Group>
                                    </Col>
                                </Row>
                            </Card.Body>
                        </Card>
                    </Col>

                    {/* Right Column: Invoice Summary */}
                    <Col lg={5}>
                        <Card className="shadow border-0" style={{ borderRadius: '16px', background: '#f8fafc' }}>
                            <Card.Body className="p-4">
                                <h4 className="fw-bold border-bottom pb-3 mb-3">Current Bill</h4>

                                <div style={{ minHeight: '200px' }}>
                                    {billItems.length === 0 ? (
                                        <div className="h-100 d-flex align-items-center justify-content-center text-muted flex-column py-5">
                                            <FaFileInvoiceDollar size={40} className="mb-2 opacity-50" />
                                            <span>Cart is empty</span>
                                        </div>
                                    ) : (
                                        <div className="d-flex flex-column gap-3">
                                            <AnimatePresence>
                                                {billItems.map((item) => (
                                                    <motion.div
                                                        key={item.product}
                                                        initial={{ opacity: 0, x: -20 }}
                                                        animate={{ opacity: 1, x: 0 }}
                                                        exit={{ opacity: 0, x: 20 }}
                                                        className="d-flex justify-content-between align-items-center bg-white p-2 border rounded"
                                                    >
                                                        <div className="w-50">
                                                            <div className="fw-bold text-truncate" title={item.name}>{item.name}</div>
                                                            <div className="small text-muted">₹{item.price} x {item.quantity}</div>
                                                        </div>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <div className="d-flex bg-light rounded px-1 align-items-center">
                                                                <Button variant="link" className="p-0 text-dark text-decoration-none px-2 fs-5" onClick={() => updateQuantity(item.product, item.quantity - 1)}>-</Button>
                                                                <span className="fw-bold mx-1">{item.quantity}</span>
                                                                <Button variant="link" className="p-0 text-dark text-decoration-none px-2 fs-5" onClick={() => updateQuantity(item.product, item.quantity + 1)}>+</Button>
                                                            </div>
                                                            <div className="fw-bold text-primary text-end" style={{ width: '60px' }}>₹{item.total}</div>
                                                            <Button variant="link" className="p-0 text-danger ms-1" onClick={() => handleRemoveItem(item.product)}>
                                                                <FaTrash />
                                                            </Button>
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </div>

                                <div className="mt-4 pt-3 border-top">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="fw-bold mb-0 text-muted text-uppercase">Total</h5>
                                        <h2 className="fw-bold mb-0 text-primary">₹{totalAmount}</h2>
                                    </div>

                                    <Button
                                        variant="primary"
                                        size="lg"
                                        className="w-100 d-flex justify-content-center align-items-center gap-2 fw-bold"
                                        style={{ borderRadius: '12px', padding: '12px' }}
                                        onClick={handleSubmitBill}
                                        disabled={isSubmitting || billItems.length === 0}
                                    >
                                        {isSubmitting ? (
                                            <div className="spinner-border spinner-border-sm" role="status"></div>
                                        ) : (
                                            <><FaCheckCircle size={20} /> Checkout</>
                                        )}
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </motion.div>
        </Container>
    );
};

export default Billing;
