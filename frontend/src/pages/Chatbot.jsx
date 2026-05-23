import React, { useState, useEffect, useRef } from 'react';
import { Container, Row, Col, Card, Form, Button } from 'react-bootstrap';
import { motion } from 'framer-motion';
import { FaRobot, FaPaperPlane, FaUser, FaMicrophone, FaStop } from 'react-icons/fa';
import axios from 'axios';

// VOICE LIBRARIES
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';
import 'regenerator-runtime/runtime';

const Chatbot = () => {
    const [messages, setMessages] = useState([
        { sender: 'bot', text: 'Namaste! I am your KiranaLink AI Assistant. Ask me about your pending credit, real-time stock, or total sales!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const endOfMessagesRef = useRef(null);

    const { transcript, listening, resetTranscript, browserSupportsSpeechRecognition } = useSpeechRecognition();

    useEffect(() => {
        if (transcript) {
            setInput(transcript);
        }
    }, [transcript]);

    const scrollToBottom = () => {
        endOfMessagesRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const speakText = (text) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-IN';
        utterance.rate = 1.0;
        window.speechSynthesis.speak(utterance);
    };

    const handleSendMessage = async (e) => {
        if (e) e.preventDefault();
        if (!input.trim()) return;

        const userMessage = input;
        setMessages((prev) => [...prev, { sender: 'user', text: userMessage }]);
        setInput('');
        resetTranscript();
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/api/chatbot', { message: userMessage });
            const botReply = res.data.reply;
            
            setMessages((prev) => [...prev, { sender: 'bot', text: botReply }]);
            
            speakText(botReply);

        } catch (error) {
            console.error('Chat error:', error);
            const errorMessage = error.response?.data?.message || 'Sorry, I am having trouble connecting right now.';
            setMessages((prev) => [...prev, { sender: 'bot', text: errorMessage }]);
            speakText(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const toggleListening = () => {
        if (listening) {
            SpeechRecognition.stopListening();
        } else {
            resetTranscript();
            SpeechRecognition.startListening({ continuous: true });
        }
    };

    if (!browserSupportsSpeechRecognition) {
        return <span>Browser doesn't support speech recognition.</span>;
    }

    return (
        <Container>
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
                <Row className="justify-content-center">
                    <Col md={8} lg={6}>
                        {/* Header remains the same... */}
                        <div className="text-center mb-4 mt-3">
                            <motion.div
                                initial={{ rotate: -20 }}
                                animate={{ rotate: 0 }}
                                className="d-inline-block p-3 rounded-circle shadow-sm mb-3"
                                style={{ backgroundColor: 'rgba(79, 70, 229, 0.1)', color: 'var(--primary)' }}
                            >
                                <FaRobot size={40} />
                            </motion.div>
                            <h2 className="fw-bold mb-0">Voice Assistant</h2>
                            <p className="text-muted small">Tap the mic to talk to Gemini</p>
                        </div>

                        <Card className="shadow-lg border-0" style={{ borderRadius: '20px', overflow: 'hidden' }}>
                            <Card.Body className="p-0">
                                <div className="chat-window d-flex flex-column" style={{ height: '450px', background: '#f8fafc', padding: '20px' }}>
                                    
                                    {/* Message Display Area */}
                                    <div className="flex-grow-1 overflow-auto pe-2">
                                        {messages.map((msg, index) => (
                                            <div key={index} className={`d-flex mb-3 ${msg.sender === 'user' ? 'justify-content-end' : 'justify-content-start'}`}>
                                                {msg.sender === 'bot' && (
                                                    <div className="me-2 mt-1"><FaRobot className="text-primary opacity-75" size={20} /></div>
                                                )}
                                                <div className={`p-3 shadow-sm ${msg.sender === 'user' ? 'bg-primary text-white' : 'bg-white text-dark border'}`}
                                                     style={{ maxWidth: '85%', borderRadius: msg.sender === 'user' ? '20px 20px 0 20px' : '20px 20px 20px 0' }}>
                                                    {msg.text}
                                                </div>
                                            </div>
                                        ))}
                                        <div ref={endOfMessagesRef} />
                                    </div>

                                    {/* Input Area with Voice Button */}
                                    <div className="mt-3 pt-3 border-top bg-white p-3 rounded shadow-sm mx-n3 mb-n3">
                                        <Form onSubmit={handleSendMessage} className="d-flex gap-2">
                                            <Button 
                                                variant={listening ? "danger" : "outline-primary"} 
                                                onClick={toggleListening}
                                                className="rounded-circle d-flex align-items-center justify-content-center"
                                                style={{ width: '45px', height: '45px' }}
                                            >
                                                {listening ? <FaStop /> : <FaMicrophone />}
                                            </Button>
                                            
                                            <Form.Control
                                                type="text"
                                                placeholder={listening ? "Listening..." : "Type or speak..."}
                                                value={input}
                                                onChange={(e) => setInput(e.target.value)}
                                                disabled={loading}
                                                className="border-0 bg-light rounded-pill px-3"
                                            />
                                            
                                            <Button
                                                variant="primary"
                                                type="submit"
                                                disabled={loading || !input.trim()}
                                                // Added flex-shrink-0 here
                                                className="dark rounded-circle d-flex align-items-center justify-content-center flex-shrink-0" 
                                                style={{ width: '45px', height: '45px' }}
                                            >
                                                <FaPaperPlane />
                                            </Button>
                                        </Form>
                                    </div>
                                </div>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </motion.div>
        </Container>
    );
};

export default Chatbot;