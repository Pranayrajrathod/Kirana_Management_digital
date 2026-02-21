import React, { useState, useContext } from 'react';
import { Form, Button, Container, Row, Col, Card } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import { motion } from 'framer-motion';
import { FaStore, FaLock, FaEnvelope } from 'react-icons/fa';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            // Note: Update baseURL to match your actual backend URL in production
            const { data } = await axios.post('http://localhost:5000/api/auth/login', {
                email,
                password
            });

            login(data.token, data);
            navigate('/');
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to login. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="vh-100 d-flex align-items-center justify-content-center">
            <Row className="w-100 justify-content-center">
                <Col md={6} lg={5} xl={4}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                    >
                        <div className="text-center mb-4">
                            <motion.div
                                initial={{ rotate: -10 }}
                                animate={{ rotate: 0 }}
                                transition={{ type: "spring", stiffness: 200, damping: 10 }}
                                className="d-inline-block bg-primary text-white p-3 rounded-circle shadow-lg mb-3"
                            >
                                <FaStore size={40} />
                            </motion.div>
                            <h2 className="fw-bold" style={{ color: 'var(--dark)' }}>KiranaLink</h2>
                            <p className="text-muted">Smart Management for Rural Stores</p>
                        </div>

                        <Card className="p-4 shadow-lg" style={{ borderRadius: '20px' }}>
                            <Card.Body>
                                <h4 className="fw-bold mb-4 text-center">Welcome Back</h4>

                                {error && <div className="alert alert-danger py-2">{error}</div>}

                                <Form onSubmit={handleSubmit}>
                                    <Form.Group className="mb-4">
                                        <Form.Label className="text-muted small fw-bold text-uppercase">Email Address</Form.Label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0"><FaEnvelope className="text-muted" /></span>
                                            <Form.Control
                                                type="email"
                                                placeholder="Enter email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                required
                                                className="border-start-0 bg-light"
                                            />
                                        </div>
                                    </Form.Group>

                                    <Form.Group className="mb-4">
                                        <Form.Label className="text-muted small fw-bold text-uppercase">Password</Form.Label>
                                        <div className="input-group">
                                            <span className="input-group-text bg-light border-end-0"><FaLock className="text-muted" /></span>
                                            <Form.Control
                                                type="password"
                                                placeholder="Password"
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                required
                                                className="border-start-0 bg-light"
                                            />
                                        </div>
                                    </Form.Group>

                                    <Button
                                        variant="primary"
                                        type="submit"
                                        className="w-100 py-2 fw-bold text-uppercase"
                                        disabled={loading}
                                        style={{ borderRadius: '10px' }}
                                    >
                                        {loading ? 'Logging in...' : 'Sign In'}
                                    </Button>
                                </Form>

                                <div className="text-center mt-4">
                                    <p className="text-muted small">Don't have an account? Contact Admin</p>
                                </div>
                            </Card.Body>
                        </Card>
                    </motion.div>
                </Col>
            </Row>
        </Container>
    );
};

export default Login;
