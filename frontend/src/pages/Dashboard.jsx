import React, { useState, useEffect, useContext } from 'react';
import { Row, Col, Card, Container, Button, Spinner, Alert } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaChartLine, FaBoxOpen, FaUsers, FaFileInvoiceDollar, FaMoneyBillWave, FaRobot } from 'react-icons/fa';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext'; // Ensure this path is correct

const Dashboard = () => {
    // 1. Get user and loading state from your AuthContext
    const { user, loading: authLoading } = useContext(AuthContext);

    const [analytics, setAnalytics] = useState({ totalSales: 0, totalCredit: 0 });
    const [fetching, setFetching] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const fetchAnalytics = async () => {
            // Only attempt to fetch if the user is logged in and has a token
            if (!user || !user.token) {
                setFetching(false);
                return;
            }

            try {
                setFetching(true);
                const res = await axios.get('http://localhost:5000/api/analytics', {
                    headers: { Authorization: `Bearer ${user.token}` }
                });

                if (isMounted) {
                    setAnalytics({
                        totalSales: res.data.totalSales || 0,
                        totalCredit: res.data.totalCredit || 0
                    });
                    setError(null);
                }
            } catch (err) {
                if (isMounted) {
                    console.error('Failed to fetch analytics', err);
                    setError("Failed to load real-time data.");
                }
            } finally {
                if (isMounted) setFetching(false);
            }
        };

        fetchAnalytics();
        return () => { isMounted = false; };
    }, [user]);

    // Animation Variants
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: { y: 0, opacity: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
    };

    const statCards = [
        {
            title: "Total Sales",
            amount: `₹${analytics.totalSales.toLocaleString('en-IN')}`,
            icon: <FaChartLine />,
            color: "primary",
            bg: "e0e7ff"
        },
        {
            title: "Pending Credit",
            amount: `₹${analytics.totalCredit.toLocaleString('en-IN')}`,
            icon: <FaMoneyBillWave />,
            color: "danger",
            bg: "fee2e2"
        }
    ];

    // Show a global spinner if Auth is still checking
    if (authLoading) {
        return (
            <Container className="d-flex justify-content-center align-items-center" style={{ height: '80vh' }}>
                <Spinner animation="grow" variant="primary" />
            </Container>
        );
    }

    return (
        <Container>
            <motion.div initial="hidden" animate="visible" variants={containerVariants}>
                
                {/* Header */}
                <motion.div variants={itemVariants} className="d-flex justify-content-between align-items-center mb-4">
                    <div>
                        <h2 className="fw-bold mb-0">Overview</h2>
                        <p className="text-muted">Welcome back, {user?.name || 'Partner'}!</p>
                    </div>
                    <Button as={Link} to="/billing" variant="success" className="d-flex align-items-center gap-2 shadow-sm">
                        <FaFileInvoiceDollar /> New Bill
                    </Button>
                </motion.div>

                {error && <Alert variant="warning" className="border-0 shadow-sm">{error}</Alert>}

                {/* Stats Section */}
                
                <Row className="mb-4">
                    {statCards.map((stat, idx) => (
                        <Col md={6} key={idx} className="mb-3">
                            <motion.div variants={itemVariants} whileHover={{ scale: 1.02 }}>
                                <Card className="h-100 border-0 shadow-sm" style={{ borderRadius: '16px' }}>
                                    <Card.Body className="d-flex align-items-center">
                                        <div
                                            className={`rounded-circle p-3 me-3 d-flex align-items-center justify-content-center text-${stat.color}`}
                                            style={{ backgroundColor: `#${stat.bg}`, width: '70px', height: '70px', fontSize: '2rem' }}
                                        >
                                            {stat.icon}
                                        </div>
                                        <div>
                                            <h6 className="text-muted text-uppercase fw-bold mb-1" style={{ fontSize: '0.8rem' }}>{stat.title}</h6>
                                            {fetching ? (
                                                <Spinner animation="border" size="sm" variant="secondary" />
                                            ) : (
                                                <h2 className="fw-bold mb-0">{stat.amount}</h2>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>
                            </motion.div>
                        </Col>
                    ))}
                </Row>

                {/* Quick Actions */}
                <motion.h4 variants={itemVariants} className="fw-bold mb-3 mt-5">Quick Actions</motion.h4>
                <Row>
                    {[
                        { to: "/inventory", label: "Manage Inventory", icon: <FaBoxOpen />, color: "#4338ca", bg: "#e0e7ff", textColor: "primary" },
                        { to: "/customers", label: "Khata Book", icon: <FaUsers />, color: "#166534", bg: "#bbf7d0", textColor: "success" },
                        { to: "/ai-assistant", label: "Ask AI Assistant", icon: <FaRobot />, color: "#5b21b6", bg: "#ede9fe", textColor: "dark" }
                    ].map((action, i) => (
                        <Col md={4} key={i} className="mb-3">
                            <motion.div variants={itemVariants} whileHover={{ y: -5 }}>
                                <Card 
                                    as={Link} 
                                    to={action.to} 
                                    className="text-decoration-none h-100 text-center p-4 shadow-sm border-0" 
                                    style={{ borderRadius: '16px', background: action.bg }}
                                >
                                    <div className="mx-auto mb-3" style={{ fontSize: '2.5rem', color: action.color }}>
                                        {action.icon}
                                    </div>
                                    <h5 className={`fw-bold mb-0 text-${action.textColor}`}>{action.label}</h5>
                                </Card>
                            </motion.div>
                        </Col>
                    ))}
                </Row>
            </motion.div>
        </Container>
    );
};

export default Dashboard;