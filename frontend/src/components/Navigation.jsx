import React, { useContext } from 'react';
import { Navbar, Nav, Container, Button } from 'react-bootstrap';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
// Added FaHistory to the imports
import { FaStore, FaBoxOpen, FaUsers, FaFileInvoiceDollar, FaRobot, FaSignOutAlt, FaChartLine, FaHistory } from 'react-icons/fa';
import { motion } from 'framer-motion';

const Navigation = () => {
    const { logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <motion.div initial={{ y: -50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.5 }}>
            <Navbar expand="lg" sticky="top" className="py-3 bg-white shadow-sm">
                <Container>
                    <Navbar.Brand as={Link} to="/" className="fw-bold d-flex align-items-center gap-2">
                        <div className="bg-primary text-white rounded p-2 d-flex align-items-center justify-content-center">
                            <FaStore size={20} />
                        </div>
                        <span style={{ color: 'var(--primary)', letterSpacing: '-0.5px' }}>KiranaLink</span>
                    </Navbar.Brand>
                    
                    <Navbar.Toggle aria-controls="basic-navbar-nav" />
                    
                    <Navbar.Collapse id="basic-navbar-nav">
                        <Nav className="mx-auto gap-1">
                            <Nav.Link as={Link} to="/" className="d-flex align-items-center gap-2 px-3 py-2 rounded">
                                <FaChartLine /> Dashboard
                            </Nav.Link>
                            
                            <Nav.Link as={Link} to="/inventory" className="d-flex align-items-center gap-2 px-3 py-2 rounded">
                                <FaBoxOpen /> Inventory
                            </Nav.Link>
                            
                            <Nav.Link as={Link} to="/customers" className="d-flex align-items-center gap-2 px-3 py-2 rounded">
                                <FaUsers /> Khata Book
                            </Nav.Link>

                            {/* --- NEW HISTORY LINK --- */}
                            <Nav.Link as={Link} to="/history" className="d-flex align-items-center gap-2 px-3 py-2 rounded">
                                <FaHistory /> History
                            </Nav.Link>

                            <Nav.Link as={Link} to="/billing" className="d-flex align-items-center gap-2 px-3 py-2 rounded text-success fw-bold">
                                <FaFileInvoiceDollar /> New Bill
                            </Nav.Link>
                            
                            <Nav.Link as={Link} to="/ai-assistant" className="d-flex align-items-center gap-2 px-3 py-2 rounded ms-lg-2" style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)' }}>
                                <FaRobot /> AI Assistant
                            </Nav.Link>
                        </Nav>
                        
                        <Button variant="outline-danger" className="d-flex align-items-center gap-2 rounded-pill px-4" onClick={handleLogout}>
                            <FaSignOutAlt /> Logout
                        </Button>
                    </Navbar.Collapse>
                </Container>
            </Navbar>
        </motion.div>
    );
};

export default Navigation;