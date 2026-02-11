import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Heart, Lock, Unlock, Sparkles, Send } from 'lucide-react';
import FloatingHearts from '../components/FloatingHearts';
import Confetti from '../components/Confetti';
import { getConfession, saveResponse, incrementViews, addNameAttempt, setConfessionFromPayload } from '../utils/storage';
import { namesMatch } from '../utils/nameMatching';
import { sendResponseNotification } from '../utils/emailService';
import { decodeConfessionPayload } from '../utils/confessionPayload';
import MintNFTButton from '../components/MintNFTButton';
import './Confession.css';

export default function Confession() {
    const { id } = useParams();
    const [confession, setConfession] = useState(null);
    const [phase, setPhase] = useState('verify'); // 'verify' | 'question' | 'answered' | 'expired' | 'already'
    const [nameInput, setNameInput] = useState('');
    const [attempts, setAttempts] = useState(0);
    const [error, setError] = useState('');
    const [showConfetti, setShowConfetti] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isChecking, setIsChecking] = useState(false);
    const [emailStatus, setEmailStatus] = useState(null); // null | 'sending' | 'sent' | 'failed'

    useEffect(() => {
        let data = getConfession(id);
        // When the crush opens the link (different device), confession is not in their localStorage.
        // Load from URL hash if present (payload is embedded in the shareable link).
        if (!data && typeof window !== 'undefined' && window.location.hash) {
            const hash = window.location.hash.slice(1); // remove '#'
            const payload = decodeConfessionPayload(hash);
            if (payload && payload.crushName && payload.senderEmail) {
                if (payload.expiryDate && Date.now() > payload.expiryDate) {
                    setPhase('expired');
                    setIsLoading(false);
                    return;
                }
                setConfessionFromPayload(id, payload);
                data = getConfession(id);
            }
        }
        if (!data) {
            setPhase('expired');
            setIsLoading(false);
            return;
        }
        setConfession(data);
        incrementViews(id);
        if (data.response) {
            setPhase('already');
        }
        setIsLoading(false);
    }, [id]);

    const handleNameSubmit = (e) => {
        e.preventDefault();
        if (!nameInput.trim()) return;

        setIsChecking(true);
        addNameAttempt(id, nameInput.trim());

        setTimeout(() => {
            if (namesMatch(confession.crushName, nameInput)) {
                setPhase('question');
                setError('');
            } else {
                const newAttempts = attempts + 1;
                setAttempts(newAttempts);
                if (newAttempts >= 3) {
                    setError("Hmm, that name doesn't match. Try entering your full name 💔");
                } else {
                    setError("Hmm, that name doesn't match. Try again! 💔");
                }
            }
            setIsChecking(false);
        }, 800);
    };

    const handleAnswer = async (answer) => {
        saveResponse(id, answer);
        setConfession(prev => ({ ...prev, response: { answer, answeredAt: Date.now() } }));
        setShowConfetti(true);
        setPhase('answered');
        setEmailStatus('sending');

        const trackingLink = `${window.location.origin}/track/${id}`;
        const sent = await sendResponseNotification({
            toEmail: confession.senderEmail,
            crushName: confession.crushNameDisplay,
            question: confession.question,
            answer: answer,
            trackingLink,
        });
        setEmailStatus(sent ? 'sent' : 'failed');
    };

    if (isLoading) {
        return (
            <div className="page-wrapper confession-page">
                <FloatingHearts count={10} />
                <div className="container" style={{ textAlign: 'center', paddingTop: '30vh' }}>
                    <div className="loading-hearts">
                        <span>💗</span><span>💗</span><span>💗</span>
                    </div>
                    <p style={{ marginTop: 16, color: 'var(--clr-text-light)' }}>Loading your message...</p>
                </div>
            </div>
        );
    }

    if (phase === 'expired') {
        return (
            <div className="page-wrapper confession-page">
                <FloatingHearts count={8} />
                <div className="container">
                    <div className="confession-card glass-card fade-in-scale" style={{ textAlign: 'center' }}>
                        <div className="mystery-icon">💔</div>
                        <h2>This confession has expired</h2>
                        <p style={{ color: 'var(--clr-text-light)', margin: '12px 0 24px' }}>
                            The link is no longer available. Confessions expire after 30 days.
                        </p>
                        <Link to="/create" className="btn btn-primary">
                            <Heart size={18} fill="white" />
                            Create Your Own Confession
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (phase === 'already') {
        return (
            <div className="page-wrapper confession-page">
                <FloatingHearts count={8} />
                <div className="container">
                    <div className="confession-card glass-card fade-in-scale" style={{ textAlign: 'center' }}>
                        <div className="mystery-icon">💌</div>
                        <h2>This confession has already been answered!</h2>
                        <p style={{ color: 'var(--clr-text-light)', margin: '12px 0 24px' }}>
                            The response has been sent to the sender.
                        </p>
                        <Link to="/create" className="btn btn-primary">
                            <Heart size={18} fill="white" />
                            Create Your Own Confession
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-wrapper confession-page">
            <FloatingHearts count={14} />
            {showConfetti && <Confetti />}

            <div className="container">
                {/* Phase: Verify Name */}
                {phase === 'verify' && (
                    <div className="confession-card glass-card fade-in-scale">
                        <div className="verify-section" style={{ textAlign: 'center' }}>
                            <div className="mystery-icon bounce">
                                <Lock size={48} className="lock-icon" />
                            </div>
                            <h1 className="confession-title">
                                Someone has a special<br />question for you! <span className="script-text">💕</span>
                            </h1>
                            <p className="confession-subtitle">Enter your name to reveal the message</p>

                            <form onSubmit={handleNameSubmit} className="verify-form">
                                <input
                                    className={`form-input verify-input${error ? ' error wobble' : ''}`}
                                    type="text"
                                    placeholder="Enter your name..."
                                    value={nameInput}
                                    onChange={(e) => { setNameInput(e.target.value); setError(''); }}
                                    autoFocus
                                />
                                {error && <p className="form-error verify-error">{error}</p>}
                                <button type="submit" className="btn btn-primary verify-btn" disabled={isChecking}>
                                    {isChecking ? (
                                        <span className="loading-hearts">
                                            <span>💗</span><span>💗</span><span>💗</span>
                                        </span>
                                    ) : (
                                        <>
                                            <Unlock size={18} />
                                            Reveal Message
                                        </>
                                    )}
                                </button>
                            </form>
                            {attempts > 0 && (
                                <p className="attempt-count">Attempts: {attempts}/∞</p>
                            )}
                        </div>
                    </div>
                )}

                {/* Phase: Show Question */}
                {phase === 'question' && (
                    <div className="confession-card glass-card fade-in-scale">
                        <div className="question-section" style={{ textAlign: 'center' }}>
                            <Sparkles size={32} className="sparkle-icon sparkle" style={{ color: 'var(--clr-primary)' }} />
                            <p className="confession-from-text">
                                Confession from <strong>{confession.senderName || 'Someone'}</strong> 💌
                            </p>
                            <h2 className="crush-greeting script-text">
                                Hey {confession.crushNameDisplay}! 💕
                            </h2>
                            <div className="question-display">
                                <p className="question-text">{confession.question}</p>
                            </div>
                            <div className="answer-buttons">
                                <button
                                    className="answer-btn answer-btn-1"
                                    onClick={() => handleAnswer(confession.options[0])}
                                >
                                    {confession.options[0]}
                                </button>
                                <button
                                    className="answer-btn answer-btn-2"
                                    onClick={() => handleAnswer(confession.options[1])}
                                >
                                    {confession.options[1]}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* Phase: Answered */}
                {phase === 'answered' && (
                    <div className="confession-card glass-card fade-in-scale">
                        <div className="answered-section" style={{ textAlign: 'center' }}>
                            <div className="success-emoji rotate-in">🎉</div>
                            <h2 className="answered-title">Your answer has been sent!</h2>
                            <p className="answered-to">
                                Your answer has been sent to <strong>{confession.senderName || 'your Secret Admirer'}</strong>! 💌
                            </p>
                            {emailStatus === 'sending' && (
                                <p className="answered-email-status" style={{ color: 'var(--clr-text-light)', marginTop: 8 }}>
                                    Sending them an email with your response...
                                </p>
                            )}
                            {emailStatus === 'sent' && (
                                <p className="answered-email-status" style={{ color: 'var(--clr-primary)', marginTop: 8 }}>
                                    ✉️ They will receive an email with your response.
                                </p>
                            )}
                            {emailStatus === 'failed' && (
                                <p className="answered-email-status" style={{ color: 'var(--clr-text-light)', marginTop: 8, fontSize: '0.9rem' }}>
                                    They can still check the tracking link to see your answer.
                                </p>
                            )}

                            {confession.options?.[0] && confession.response?.answer === confession.options[0] && (
                                <>
                                    <div className="answered-divider" />
                                    <p className="answered-cta-text">Mint a FREE NFT certificate (Base Sepolia testnet)</p>
                                    <MintNFTButton confessionData={{ id, ...confession }} variant="inline" />
                                </>
                            )}

                            <div className="answered-divider" />

                            <p className="answered-cta-text">Want to send your own confession?</p>
                            <Link to="/create" className="btn btn-primary">
                                <Heart size={18} fill="white" />
                                Create Your Own Confession
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
