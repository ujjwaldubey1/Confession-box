import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Sparkles, Copy, Check, QrCode, Share2, MessageCircle } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import FloatingHearts from '../components/FloatingHearts';
import Confetti from '../components/Confetti';
import { saveConfession, getConfession } from '../utils/storage';
import { normalizeName } from '../utils/nameMatching';
import { generateId } from '../utils/idGenerator';
import { encodeConfessionPayload } from '../utils/confessionPayload';
import './Create.css';

export default function Create() {
    const [step, setStep] = useState('form'); // 'form' | 'success'
    const [generatedId, setGeneratedId] = useState('');
    const [copied, setCopied] = useState(false);
    const [loading, setLoading] = useState(false);
    const qrRef = useRef(null);

    // Form state
    const [crushName, setCrushName] = useState('');
    const [question, setQuestion] = useState('Will you be mine? 💕');
    const [option1, setOption1] = useState('Yes! 💗');
    const [option2, setOption2] = useState('I need time to think 💭');
    const [email, setEmail] = useState('');
    const [senderName, setSenderName] = useState('');
    const [errors, setErrors] = useState({});

    const validate = () => {
        const errs = {};
        if (crushName.trim().length < 2) errs.crushName = 'Name must be at least 2 characters';
        if (!question.trim()) errs.question = 'Please enter a question';
        if (question.length > 200) errs.question = 'Question is too long';
        if (!email.trim()) errs.email = 'Email is required';
        else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errs.email = 'Please enter a valid email';
        if (senderName.trim().length < 2) errs.senderName = 'Your name is required (so the crush can see who sent this)';
        if (option1.length > 50) errs.option1 = 'Max 50 characters';
        if (option2.length > 50) errs.option2 = 'Max 50 characters';
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;

        setLoading(true);
        setTimeout(() => {
            const id = generateId();
            saveConfession(id, {
                crushName: normalizeName(crushName),
                crushNameDisplay: crushName.trim(),
                question: question.trim(),
                options: [option1 || 'Yes! 💗', option2 || 'I need time to think 💭'],
                senderEmail: email.trim(),
                senderName: senderName.trim(),
            });
            setGeneratedId(id);
            setStep('success');
            setLoading(false);
        }, 1200);
    };

    // Include encoded confession in hash so the crush can open the link from any device
    const confessionData = generatedId ? getConfession(generatedId) : null;
    const confessionUrl = confessionData
        ? `${window.location.origin}/confession/${generatedId}#${encodeConfessionPayload(confessionData)}`
        : '';
    const trackUrl = `${window.location.origin}/track/${generatedId}`;

    const copyLink = async () => {
        try {
            await navigator.clipboard.writeText(confessionUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        } catch {
            // fallback
            const ta = document.createElement('textarea');
            ta.value = confessionUrl;
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
            setCopied(true);
            setTimeout(() => setCopied(false), 2500);
        }
    };

    const shareWhatsApp = () => {
        window.open(`https://wa.me/?text=${encodeURIComponent(`Someone has a question for you 👀💕 ${confessionUrl}`)}`, '_blank');
    };

    const shareTwitter = () => {
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Someone has a question for you 👀💕 ${confessionUrl}`)}`, '_blank');
    };

    const downloadQR = () => {
        const canvas = qrRef.current?.querySelector('canvas');
        if (!canvas) return;
        const url = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = `confession-${generatedId}.png`;
        link.href = url;
        link.click();
    };

    if (step === 'success') {
        return (
            <div className="page-wrapper create-page">
                <FloatingHearts count={12} />
                <Confetti />
                <div className="container">
                    <div className="success-card glass-card fade-in-scale">
                        <div className="success-icon rotate-in">💕</div>
                        <h1 className="success-title">Your confession link is ready!</h1>
                        <p className="success-subtitle">Share it with your crush and wait for their answer!</p>

                        {/* Copy link */}
                        <div className="link-box">
                            <code className="link-text">{confessionUrl}</code>
                            <button className="btn btn-primary link-copy-btn" onClick={copyLink}>
                                {copied ? <><Check size={18} /> Copied!</> : <><Copy size={18} /> Copy</>}
                            </button>
                        </div>

                        {/* Share buttons */}
                        <div className="share-section">
                            <h3>Share anonymously:</h3>
                            <div className="share-buttons">
                                <button className="share-btn whatsapp" onClick={shareWhatsApp}>
                                    <MessageCircle size={20} />
                                    WhatsApp
                                </button>
                                <button className="share-btn twitter" onClick={shareTwitter}>
                                    <Share2 size={20} />
                                    Twitter/X
                                </button>
                                <button className="share-btn copy" onClick={copyLink}>
                                    <Copy size={20} />
                                    {copied ? 'Copied! ✓' : 'Copy Link'}
                                </button>
                            </div>
                        </div>

                        {/* QR Code */}
                        <div className="qr-section">
                            <div ref={qrRef}>
                                <QRCodeCanvas
                                    value={confessionUrl}
                                    size={160}
                                    fgColor="#4A154B"
                                    bgColor="#FFF5F7"
                                    level="M"
                                    includeMargin
                                />
                            </div>
                            <button className="btn btn-secondary qr-download" onClick={downloadQR}>
                                <QrCode size={16} />
                                Download QR
                            </button>
                        </div>

                        {/* Track link */}
                        <div className="track-section">
                            <Link to={`/track/${generatedId}`} className="btn btn-secondary">
                                <Sparkles size={18} />
                                Track Your Confession
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="page-wrapper create-page">
            <FloatingHearts count={10} />
            <div className="container">
                <div className="form-card glass-card fade-in-up">
                    <div className="form-header">
                        <h1>Create Your Confession <span className="script-text">💌</span></h1>
                        <p>Fill in the details below and we'll generate a secret link for your crush.</p>
                    </div>

                    <form onSubmit={handleSubmit} noValidate>
                        {/* Crush Name */}
                        <div className="form-group">
                            <label className="form-label">
                                <Heart size={16} fill="var(--clr-primary)" stroke="var(--clr-primary)" />
                                Your Crush's Name
                            </label>
                            <input
                                className={`form-input${errors.crushName ? ' error' : ''}`}
                                type="text"
                                placeholder="Enter your crush's name..."
                                value={crushName}
                                onChange={e => setCrushName(e.target.value)}
                            />
                            {errors.crushName
                                ? <p className="form-error">{errors.crushName}</p>
                                : <p className="form-helper">They'll need to enter this name to see your message</p>
                            }
                        </div>

                        {/* Question */}
                        <div className="form-group">
                            <label className="form-label">
                                <Sparkles size={16} />
                                Your Custom Question
                            </label>
                            <textarea
                                className={`form-input form-textarea${errors.question ? ' error' : ''}`}
                                placeholder="Will you be mine? 💕"
                                value={question}
                                onChange={e => setQuestion(e.target.value)}
                                maxLength={200}
                                rows={3}
                            />
                            <p className={`char-count${question.length > 180 ? ' warn' : ''}`}>
                                {question.length}/200
                            </p>
                            {errors.question && <p className="form-error">{errors.question}</p>}
                        </div>

                        {/* Answer Options */}
                        <div className="form-group">
                            <label className="form-label">Answer Options</label>
                            <div className="options-row">
                                <div className="option-field">
                                    <input
                                        className={`form-input${errors.option1 ? ' error' : ''}`}
                                        type="text"
                                        placeholder="Yes! 💗"
                                        value={option1}
                                        onChange={e => setOption1(e.target.value)}
                                        maxLength={50}
                                    />
                                    {errors.option1 && <p className="form-error">{errors.option1}</p>}
                                </div>
                                <div className="option-field">
                                    <input
                                        className={`form-input${errors.option2 ? ' error' : ''}`}
                                        type="text"
                                        placeholder="I need time to think 💭"
                                        value={option2}
                                        onChange={e => setOption2(e.target.value)}
                                        maxLength={50}
                                    />
                                    {errors.option2 && <p className="form-error">{errors.option2}</p>}
                                </div>
                            </div>
                        </div>

                        {/* Sender Name (required – crush will see this when they open the confession) */}
                        <div className="form-group">
                            <label className="form-label">Your Name</label>
                            <input
                                className={`form-input${errors.senderName ? ' error' : ''}`}
                                type="text"
                                placeholder="Your name..."
                                value={senderName}
                                onChange={e => setSenderName(e.target.value)}
                            />
                            {errors.senderName
                                ? <p className="form-error">{errors.senderName}</p>
                                : <p className="form-helper">The crush will see "Confession from [your name]" when they open the link</p>
                            }
                        </div>

                        {/* Email */}
                        <div className="form-group">
                            <label className="form-label">Your Email</label>
                            <input
                                className={`form-input${errors.email ? ' error' : ''}`}
                                type="email"
                                placeholder="your@email.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                            />
                            {errors.email
                                ? <p className="form-error">{errors.email}</p>
                                : <p className="form-helper">We'll notify you when they respond</p>
                            }
                        </div>

                        {/* Submit */}
                        <button type="submit" className="btn btn-primary btn-submit pulse-glow" disabled={loading}>
                            {loading ? (
                                <span className="loading-hearts">
                                    <span>💗</span><span>💗</span><span>💗</span>
                                </span>
                            ) : (
                                <>
                                    <Sparkles size={20} />
                                    Generate My Confession Link ✨
                                </>
                            )}
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}
