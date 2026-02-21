import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaRobot, FaPaperPlane, FaUser } from 'react-icons/fa';
import axios from 'axios';

const Chatbot = () => {
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Namaste! I am your KiranaLink AI Assistant. Ask me about your pending credit, real-time stock, or total sales!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const endOfMessagesRef = useRef(null);

    const scrollToBottom = () => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input;
        setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
        setInput('');
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/chatbot', { message: userMessage });
            setMessages((prev) => [...prev, { sender: 'bot', text: res.data.reply }]);
        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage = error.response?.data?.message || 'Sorry, I am having trouble connecting right now.';
            setMessages((prev) => [...prev, { sender: 'bot', text: errorMessage }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
                <Row className="justify-content-center">
                    <Col md={8} lg={6}>
                        <div className="text-center mb-4 mt-3">
                            <motion.div
                                initial={{ rotate: -20 }}
                                animate={{ rotate: 0 }}
                                transition={{ type: "spring", stiffness: 200, damping: 10 }}
                                className="d-inline-block p-3 rounded-circle shadow-sm mb-3"
                                style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)' }}
                            >
                                <FaRobot size={40} />
                            </motion.div>
                            <h2 className="fw-bold mb-0">Personal Assistant</h2>
                            <p className="text-muted small">Powered by Google Gemini</p>
                        </div>

                        <Card className="shadow-lg border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                            <Card.Body className="p-0">
                                <div className="chat-window d-flex flex-column" style={{ height: '450px', background: '#f8fafc', padding: '20px' }}>

                                    <div className="flex-grow-1 overflow-auto pe-2" style={{ scrollbarWidth: 'thin' }}>
                                        {messages.map((msg, index) => (
                                            <div key={index} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                                                {msg.sender === 'bot' && (
                                                    <div className="me-2 mt-1">
                                                        <FaRobot className="text-primary opacity-75" size={20} />
                                                    </div>
                                                )}

                                                <div
                                                    className={`p-3 shadow-sm ${msg.sender === 'user' ? 'bg-primary text-white rounded-start rounded-top' : 'bg-white text-dark rounded-end rounded-top border'}`}
                                                    style={{
                                                        maxWidth: '85%',
                                                        borderRadius: msg.sender === 'user' ? '20px 20px 0 20px' : '20px 20px 20px 0',
                                                        lineHeight: '1.5',
                                                        fontSize: '0.95rem'
                                                    }}
                                                >
                                                    {msg.text}
                                                </div>

                                                {msg.sender === 'user' && (
                                                    <div className="ms-2 mt-1">
                                                        <FaUser className="text-secondary opacity-75" size={16} />
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                        {loading && (
                                            <div className="d-flex mb-3 justify-content-start">
                                                <div className="me-2 mt-1"><FaRobot className="text-primary opacity-75" size={20} /></div>
                                                <div className="bg-white text-dark border p-3 shadow-sm" style={{ borderRadius: '20px 20px 20px 0', width: 'fit-content' }}>
                                                    <div className="spinner-grow spinner-grow-sm text-primary opacity-50 me-1" role="status"></div>
                                                    <div className="spinner-grow spinner-grow-sm text-primary opacity-50 me-1" role="status" style={{ animationDelay: '0.2s' }}></div>
                                                    <div className="spinner-grow spinner-grow-sm text-primary opacity-50" role="status" style={{ animationDelay: '0.4s' }}></div>
                                                </div>
                                            </div>
                                        )}
                                        <div ref={endOfMessagesRef} />
                                    </div>

                                    <div className="mt-3 pt-3 border-top bg-white p-3 rounded shadow-sm mx-n3 mb-n3">
                                        <Form onSubmit={handleSendMessage} className="d-flex gap-2">
                                            <Form.Control
                                                type="text"
                                                placeholder="Ask about stock, sales or khata..."
                                                value={input}
                                                onChange={(e) => setInput(e.target.value)}
                                                disabled={loading}
                                                className="border-0 bg-light"
                                                style={{ borderRadius: '12px' }}
                                                autoFocus
                                            />
                                            <Button
                                                variant="primary"
                                                type="submit"
                                                disabled={loading || !input.trim()}
                                                className="d-flex align-items-center justify-content-center px-4 shadow-sm"
                                                style={{ borderRadius: '12px' }}
                                            >
                                                <FaPaperPlane />
                                            </Button>
                                        </Form>
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>

                        <div className="text-center mt-3">
                            <span className="badge bg-light text-muted border px-3 py-2 me-2 mb-2 cursor-pointer shadow-sm" onClick={() => setInput("What is my total pending credit?")}>"Total pending credit?"</span>
                            <span className="badge bg-light text-muted border px-3 py-2 me-2 mb-2 cursor-pointer shadow-sm" onClick={() => setInput("How much did I sell?")}>"How much did I sell?"</span>
                            <span className="badge bg-light text-muted border px-3 py-2 mb-2 cursor-pointer shadow-sm" onClick={() => setInput("Which items are low in stock?")}>"Low stock items?"</span>
                        </div>
                    </Col>
                </Row>
            </motion.div>
        </Container>
    );
};

export default Chatbot;
