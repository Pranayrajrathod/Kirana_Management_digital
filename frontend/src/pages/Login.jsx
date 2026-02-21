import React, { useState, useContext } from 'react';
import { Form, Button, Container, Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { FaStore, FaLock, FaEnvelope, FaUser, FaMapMarkerAlt } from 'react-icons/fa';

const AuthPage = () => {
    // Toggle between 'login' and 'register'
    const [isLogin, setIsLogin] = useState(true);
    
    // User Fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    
    // Shop Fields (Required for your DB)
    const [shopName, setShopName] = useState('');
    const [address, setAddress] = useState('');

    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
    
        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
            
            // Ensure payload contains shopName and address for registration
            const payload = isLogin 
                ? { email, password } 
                : { name, email, password, shopName, address };
    
            const { data } = await axios.post(`http://localhost:5000${endpoint}`, payload);
    
            login(data.token, data);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="vh-100 d-flex align-items-center justify-content-center py-5">
            <Row className="w-100 justify-content-center">
                <Col md={8} lg={6} xl={5}>
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="text-center mb-4">
                            <motion.div
                                whileHover={{ scale: 1.1 }}
                                className="d-inline-block bg-primary text-white p-3 rounded-circle shadow-lg mb-3"
                            >
                                <FaStore size={40} />
                            </motion.div>
                            <h2 className="fw-bold text-dark">KiranaLink</h2>
                            <p className="text-muted">{isLogin ? 'Smart Management for Rural Stores' : 'Join the Digital Kirana Revolution'}</p>
                        </div>

                        <Card className="p-4 shadow-lg border-0" style={{ borderRadius: '24px' }}>
                            <Card.Body>
                                <h4 className="fw-bold mb-4 text-center">{isLogin ? 'Welcome Back' : 'Create Business Account'}</h4>

                                {error && <div className="alert alert-danger py-2 small">{error}</div>}

                                <Form onSubmit={handleSubmit}>
                                    <AnimatePresence mode="wait">
                                        {!isLogin && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: 'auto', opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                            >
                                                {/* Personal Name */}
                                                <Form.Group className="mb-3">
                                                    <Form.Label className="text-muted small fw-bold text-uppercase">Owner Name</Form.Label>
                                                    <div className="input-group">
                                                        <span className="input-group-text bg-light border-end-0"><FaUser className="text-muted" /></span>
                                                        <Form.Control type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} required className="border-start-0 bg-light" />
                                                    </div>
                                                </Form.Group>

                                                {/* Shop Details */}
                                                <Row>
                                                    <Col md={6}>
                                                        <Form.Group className="mb-3">
                                                            <Form.Label className="text-muted small fw-bold text-uppercase">Shop Name</Form.Label>
                                                            <Form.Control type="text" placeholder="Shop Name" value={shopName} onChange={(e) => setShopName(e.target.value)} required className="bg-light" />
                                                        </Form.Group>
                                                    </Col>
                                                    <Col md={6}>
                                                        <Form.Group className="mb-3">
                                                            <Form.Label className="text-muted small fw-bold text-uppercase">Location/Address</Form.Label>
                                                            <div className="input-group">
                                                                <span className="input-group-text bg-light border-end-0"><FaMapMarkerAlt className="text-muted" /></span>
                                                                <Form.Control type="text" placeholder="City/Village" value={address} onChange={(e) => setAddress(e.target.value)} required className="border-start-0 bg-light" />
                                                            </div>
                                                        </Form.Group>
                                                    </Col>
                                                </Row>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Email Field */}
                                    <Form.Group className="mb-3">
                                        <Form.Label className="text-muted small fw-bold text-uppercase">Email Address</Form.Label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0"><FaEnvelope className="text-muted" /></span>
                                            <Form.Control type="email" placeholder="Enter email" value={email} onChange={(e) => setEmail(e.target.value)} required className="border-start-0 bg-light" />
                                        </div>
                                    </Form.Group>

                                    {/* Password Field */}
                                    <Form.Group className="mb-4">
                                        <Form.Label className="text-muted small fw-bold text-uppercase">Password</Form.Label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0"><FaLock className="text-muted" /></span>
                                            <Form.Control type="password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} required className="border-start-0 bg-light" />
                                        </div>
                                    </Form.Group>

                                    <Button
                                        variant="primary"
                                        type="submit"
                                        className="w-100 py-3 fw-bold text-uppercase shadow-sm"
                                        disabled={loading}
                                        style={{ borderRadius: '12px', letterSpacing: '1px' }}
                                    >
                                        {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Register Shop')}
                                    </Button>
                                </Form>

                                <div className="text-center mt-4">
                                    <Button 
                                        variant="link" 
                                        className="text-decoration-none text-muted small"
                                        onClick={() => setIsLogin(!isLogin)}
                                    >
                                        {isLogin ? "Don't have an account? Create one" : "Already have an account? Sign In"}
                                    </Button>
                                </div>
                            </Card.Body>
                        </Card>
                    </motion.div>
                </Col>
            </Row>
        </Container>
    );
};

export default AuthPage;