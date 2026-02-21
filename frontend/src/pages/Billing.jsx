import React, { useState, useEffect, useContext } from 'react';
import { Container, Row, Col, Card, Form, Button, Spinner } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { FaFileInvoiceDollar, FaTrash, FaCheckCircle, FaSearch, FaUser } from 'react-icons/fa';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Billing = () => {
    const { user } = useContext(AuthContext);
    const [products, setProducts] = useState([]);
    const [customers, setCustomers] = useState([]);

    // Bill State
    const [selectedCustomer, setSelectedCustomer] = useState(null); // Changed to object to store name + id
    const [paymentMode, setPaymentMode] = useState('cash');
    const [billItems, setBillItems] = useState([]);

    // Search States
    const [searchTerm, setSearchTerm] = useState('');
    const [customerSearch, setCustomerSearch] = useState(''); // New state for customer search
    const [isSubmitting, setIsSubmitting] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {
        const fetchData = async () => {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            try {
                const [prodRes, custRes] = await Promise.all([
                    axios.get('http://localhost:5000/api/products', config),
                    axios.get('http://localhost:5000/api/customers', config)
                ]);
                setProducts(prodRes.data);
                setCustomers(custRes.data);
            } catch (err) {
                console.error('Failed to fetch data for billing', err);
            }
        };
        if (user?.token) fetchData();
    }, [user]);

    // Filtering logic
    const filteredProducts = products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const filteredCustomers = customers.filter(c => 
        c.name.toLowerCase().includes(customerSearch.toLowerCase()) || 
        (c.phone && c.phone.includes(customerSearch))
    );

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

    const updateQuantity = (id, newQuantity) => {
        if (newQuantity < 1) return;
        setBillItems(billItems.map(item =>
            item.product === id ? { ...item, quantity: newQuantity, total: newQuantity * item.price } : item
        ));
    };

    const totalAmount = billItems.reduce((acc, current) => acc + current.total, 0);

    const handleSubmitBill = async () => {
        if (billItems.length === 0) return alert('Add items to bill!');
        if (paymentMode === 'credit' && !selectedCustomer) return alert('Select customer for credit bill!');

        setIsSubmitting(true);
        try {
            const payload = {
                items: billItems.map(item => ({
                    productId: item.product,
                    quantity: item.quantity
                })),
                totalAmount,
                paymentMode,
                customerId: selectedCustomer ? selectedCustomer._id : null
            };

            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.post('http://localhost:5000/api/billing', payload, config);
            alert('Bill generated successfully!');
            navigate('/');
        } catch (error) {
            alert(error.response?.data?.message || 'Error generating bill');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Container className="py-4">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="mb-4">
                    <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                        <FaFileInvoiceDollar className="text-primary" /> New Checkout
                    </h2>
                    <p className="text-muted">Create a new bill instantly.</p>
                </div>

                <Row>
                    <Col lg={7} className="mb-4">
                        {/* Product Search */}
                        <Card className="shadow-sm border-0 mb-4" style={{ borderRadius: '16px' }}>
                            <Card.Body>
                                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                    <FaSearch className="text-muted" /> Add Products
                                </h5>
                                <div className="position-relative">
                                    <Form.Control
                                        type="text"
                                        placeholder="Search products by name..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                    {searchTerm && (
                                        <Card className="position-absolute w-100 z-3 shadow mt-1 border-0 overflow-auto" style={{ maxHeight: '200px' }}>
                                            <div className="list-group list-group-flush">
                                                {filteredProducts.map(p => (
                                                    <button key={p._id} className="list-group-item list-group-item-action d-flex justify-content-between" onClick={() => handleAddItem(p)} disabled={p.stockQuantity <= 0}>
                                                        <span>{p.name} <small className="text-muted">({p.stockQuantity} in stock)</small></span>
                                                        <strong>₹{p.price}</strong>
                                                    </button>
                                                ))}
                                            </div>
                                        </Card>
                                    )}
                                </div>
                            </Card.Body>
                        </Card>

                        {/* Searchable Customer Selection */}
                        <Card className="shadow-sm border-0" style={{ borderRadius: '16px' }}>
                            <Card.Body>
                                <h5 className="fw-bold mb-3 text-muted">Customer & Payment</h5>
                                <Row>
                                    <Col md={6}>
                                        <Form.Group className="mb-3 position-relative">
                                            <Form.Label className="small fw-bold text-uppercase text-muted">Select Customer</Form.Label>
                                            <div className="input-group">
                                                <span className="input-group-text bg-white border-end-0"><FaUser className="text-muted" /></span>
                                                <Form.Control
                                                    type="text"
                                                    placeholder={selectedCustomer ? selectedCustomer.name : "Search customer name..."}
                                                    value={customerSearch}
                                                    onChange={(e) => setCustomerSearch(e.target.value)}
                                                    className="border-start-0"
                                                />
                                            </div>
                                            
                                            {/* Customer Search Dropdown */}
                                            {customerSearch && (
                                                <Card className="position-absolute w-100 z-3 shadow mt-1 border-0 overflow-auto" style={{ maxHeight: '200px' }}>
                                                    <div className="list-group list-group-flush">
                                                        <button className="list-group-item list-group-item-action text-primary fw-bold" onClick={() => { setSelectedCustomer(null); setCustomerSearch(''); }}>
                                                            Walk-in Customer (Clear)
                                                        </button>
                                                        {filteredCustomers.map(c => (
                                                            <button key={c._id} className="list-group-item list-group-item-action" onClick={() => { setSelectedCustomer(c); setCustomerSearch(''); }}>
                                                                {c.name} <small className="text-muted">({c.phone || 'No phone'})</small>
                                                            </button>
                                                        ))}
                                                    </div>
                                                </Card>
                                            )}
                                            {selectedCustomer && !customerSearch && (
                                                <div className="mt-2 small text-success fw-bold">
                                                    Selected: {selectedCustomer.name}
                                                </div>
                                            )}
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

                    {/* Invoice Summary (Right Column) */}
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
                                                    <motion.div key={item.product} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="d-flex justify-content-between align-items-center bg-white p-2 border rounded shadow-sm">
                                                        <div className="w-50">
                                                            <div className="fw-bold text-truncate">{item.name}</div>
                                                            <div className="small text-muted">₹{item.price} x {item.quantity}</div>
                                                        </div>
                                                        <div className="d-flex align-items-center gap-2">
                                                            <div className="d-flex bg-light rounded align-items-center">
                                                                <Button variant="link" className="p-0 px-2 text-dark text-decoration-none fs-5" onClick={() => updateQuantity(item.product, item.quantity - 1)}>-</Button>
                                                                <span className="fw-bold">{item.quantity}</span>
                                                                <Button variant="link" className="p-0 px-2 text-dark text-decoration-none fs-5" onClick={() => updateQuantity(item.product, item.quantity + 1)}>+</Button>
                                                            </div>
                                                            <div className="fw-bold text-primary" style={{ width: '60px' }}>₹{item.total}</div>
                                                            <FaTrash className="text-danger cursor-pointer" onClick={() => setBillItems(billItems.filter(i => i.product !== item.product))} />
                                                        </div>
                                                    </motion.div>
                                                ))}
                                            </AnimatePresence>
                                        </div>
                                    )}
                                </div>
                                <div className="mt-4 pt-3 border-top">
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h5 className="fw-bold mb-0 text-muted">TOTAL</h5>
                                        <h2 className="fw-bold mb-0 text-primary">₹{totalAmount}</h2>
                                    </div>
                                    <Button variant="primary" size="lg" className="w-100 py-3 fw-bold shadow-sm" onClick={handleSubmitBill} disabled={isSubmitting || billItems.length === 0}>
                                        {isSubmitting ? <Spinner animation="border" size="sm" /> : <><FaCheckCircle /> Checkout</>}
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