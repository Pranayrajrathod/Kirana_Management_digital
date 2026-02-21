import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Form, Table, Modal, Badge } from 'react-bootstrap';
import { motion, AnimatePresence } from 'framer-motion';
import { FaPlus, FaBoxOpen, FaExclamationTriangle } from 'react-icons/fa';
import axios from 'axios';

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);

    const [newProduct, setNewProduct] = useState({ name: '', price: '', stockQuantity: '', lowStockThreshold: 5 });

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const res = await axios.get('http://localhost:5000/api/products');
            setProducts(res.data);
        } catch (error) {
            console.error('Error fetching inventory', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddProduct = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:5000/api/products', newProduct);
            setShowModal(false);
            setNewProduct({ name: '', price: '', stockQuantity: '', lowStockThreshold: 5 });
            fetchProducts();
        } catch (error) {
            console.error('Error adding product', error);
        }
    };

    return (
        <Container>
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold mb-0 d-flex align-items-center gap-2">
                            <FaBoxOpen className="text-primary" /> Inventory
                        </h2>
                        <p className="text-muted">Manage your shop's stock</p>
                    </div>
                    <Button variant="primary" onClick={() => setShowModal(true)} className="d-flex align-items-center gap-2 shadow-sm">
                        <FaPlus /> Add Product
                    </Button>
                </div>

                <Card className="shadow-sm border-0" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                    {loading ? (
                        <div className="text-center p-5">
                            <div className="spinner-border text-primary" role="status"></div>
                        </div>
                    ) : (
                        <Table responsive hover className="mb-0 align-middle">
                            <thead className="bg-light">
                                <tr>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Items</th>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Price</th>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Stock</th>
                                    <th className="py-3 px-4 border-bottom-0 text-muted fw-bold">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                <AnimatePresence>
                                    {products.length === 0 ? (
                                        <tr>
                                            <td colSpan="4" className="text-center py-5 text-muted">
                                                No products found. Click "Add Product" to start.
                                            </td>
                                        </tr>
                                    ) : (
                                        products.map((product) => (
                                            <motion.tr
                                                key={product._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                whileHover={{ backgroundColor: 'rgba(79, 70, 229, 0.05)' }}
                                            >
                                                <td className="px-4 py-3 fw-bold">{product.name}</td>
                                                <td className="px-4 py-3">₹{product.price}</td>
                                                <td className="px-4 py-3 fw-bold">{product.stockQuantity}</td>
                                                <td className="px-4 py-3">
                                                    {product.stockQuantity <= product.lowStockThreshold ? (
                                                        <Badge bg="danger" className="p-2 px-3 rounded-pill d-flex align-items-center gap-1" style={{ width: 'fit-content' }}>
                                                            <FaExclamationTriangle /> Low Stock
                                                        </Badge>
                                                    ) : (
                                                        <Badge bg="success" className="p-2 px-3 rounded-pill" style={{ width: 'fit-content' }}>
                                                            In Stock
                                                        </Badge>
                                                    )}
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

            {/* Add Product Modal */}
            <Modal show={showModal} onHide={() => setShowModal(false)} centered>
                <Modal.Header closeButton className="border-0 pb-0">
                    <Modal.Title className="fw-bold">Add New Product</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <Form onSubmit={handleAddProduct}>
                        <Form.Group className="mb-3">
                            <Form.Label className="fw-bold text-muted small">Product Name</Form.Label>
                            <Form.Control
                                type="text"
                                required
                                value={newProduct.name}
                                onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                                placeholder="e.g. Aashirvaad Atta 5kg"
                            />
                        </Form.Group>
                        <Row>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-bold text-muted small">Price (₹)</Form.Label>
                                    <Form.Control
                                        type="number"
                                        required
                                        min="0"
                                        value={newProduct.price}
                                        onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                                        placeholder="0.00"
                                    />
                                </Form.Group>
                            </Col>
                            <Col md={6}>
                                <Form.Group className="mb-3">
                                    <Form.Label className="fw-bold text-muted small">Initial Stock</Form.Label>
                                    <Form.Control
                                        type="number"
                                        required
                                        min="0"
                                        value={newProduct.stockQuantity}
                                        onChange={(e) => setNewProduct({ ...newProduct, stockQuantity: e.target.value })}
                                        placeholder="0"
                                    />
                                </Form.Group>
                            </Col>
                        </Row>
                        <Button variant="primary" type="submit" className="w-100 py-2 mt-2 fw-bold rounded">
                            Save Product
                        </Button>
                    </Form>
                </Modal.Body>
            </Modal>
        </Container>
    );
};

export default Inventory;
