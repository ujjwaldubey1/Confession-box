import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Eye, Clock, User, Heart, CheckCircle, Sparkles, AlertCircle } from 'lucide-react';
import FloatingHearts from '../components/FloatingHearts';
import MintNFTButton from '../components/MintNFTButton';
import { getConfession, getAnalytics } from '../utils/storage';
import './Track.css';

export default function Track() {
    const { id } = useParams();
    const [confession, setConfession] = useState(null);
    const [analytics, setAnalytics] = useState(null);
    const [notFound, setNotFound] = useState(false);

    const refresh = useCallback(() => {
        const c = getConfession(id);
        const a = getAnalytics(id);
        if (!c) {
            setNotFound(true);
            return;
        }
        setConfession(c);
        setAnalytics(a);
    }, [id]);

    // Initial load + polling every 3s
    useEffect(() => {
        refresh();
        const interval = setInterval(refresh, 3000);
        return () => clearInterval(interval);
    }, [refresh]);

    if (notFound) {
        return (
            <div className="page-wrapper track-page">
                <FloatingHearts count={6} />
                <div className="container">
                    <div className="glass-card fade-in-scale" style={{ textAlign: 'center', maxWidth: 480, margin: '0 auto' }}>
                        <AlertCircle size={48} style={{ color: 'var(--clr-primary)', marginBottom: 16 }} />
                        <h2>Confession not found</h2>
                        <p style={{ color: 'var(--clr-text-light)', margin: '12px 0 24px' }}>
                            This confession may have expired or doesn't exist.
                        </p>
                        <Link to="/create" className="btn btn-primary">
                            <Heart size={18} fill="white" />
                            Create New Confession
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    if (!confession || !analytics) {
        return (
            <div className="page-wrapper track-page">
                <FloatingHearts count={6} />
                <div className="container" style={{ textAlign: 'center', paddingTop: '30vh' }}>
                    <div className="loading-hearts">
                        <span>💗</span><span>💗</span><span>💗</span>
                    </div>
                </div>
            </div>
        );
    }

    const hasResponse = !!confession.response;
    const saidYes = hasResponse && confession.options?.[0] && confession.response.answer === confession.options[0];
    const createdDate = new Date(confession.createdAt).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
    });
    const answeredDate = hasResponse
        ? new Date(confession.response.answeredAt).toLocaleDateString('en-US', {
            month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit'
        })
        : null;

    return (
        <div className="page-wrapper track-page">
            <FloatingHearts count={8} />

            <div className="container">
                <div className="track-header fade-in-up">
                    <h1>Confession Dashboard <span className="script-text">📊</span></h1>
                    <p className="track-subtitle">Real-time tracking for your confession</p>
                    <div className="live-badge">
                        <span className="live-dot" />
                        Live — updating every 3s
                    </div>
                </div>

                {/* Status Card */}
                <div className={`status-card glass-card fade-in-up fade-in-up-delay-1 ${hasResponse ? 'answered' : 'waiting'}`}>
                    {hasResponse ? (
                        <>
                            <div className="status-icon answered-icon">
                                <CheckCircle size={36} />
                            </div>
                            <div className="status-info">
                                <h2>They answered! 🎉</h2>
                                <p className="status-answer">"{confession.response.answer}"</p>
                                <p className="status-time">
                                    <Clock size={14} /> {answeredDate}
                                </p>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="status-icon waiting-icon">
                                <Heart size={36} className="heartbeat" fill="var(--clr-primary)" />
                            </div>
                            <div className="status-info">
                                <h2>Waiting for response...</h2>
                                <p className="status-hint">Share your link so they can answer!</p>
                            </div>
                        </>
                    )}
                </div>

                {/* Mint NFT when they said Yes */}
                {saidYes && (
                    <div className="nft-mint-section glass-card fade-in-up fade-in-up-delay-2">
                        <h3>💎 They said Yes! Mint a FREE NFT certificate</h3>
                        <p className="nft-mint-hint">On Base Sepolia testnet — no real money. Connect wallet and mint.</p>
                        <MintNFTButton confessionData={{ id, ...confession }} />
                    </div>
                )}

                {/* Metrics Grid */}
                <div className="metrics-grid fade-in-up fade-in-up-delay-2">
                    <div className="metric-card">
                        <div className="metric-icon">
                            <Eye size={24} />
                        </div>
                        <div className="metric-value">{analytics.viewCount}</div>
                        <div className="metric-label">Link Views 👀</div>
                    </div>

                    <div className="metric-card">
                        <div className="metric-icon">
                            <User size={24} />
                        </div>
                        <div className="metric-value">{analytics.nameAttempts.length}</div>
                        <div className="metric-label">Name Attempts</div>
                    </div>

                    <div className="metric-card">
                        <div className="metric-icon">
                            <Clock size={24} />
                        </div>
                        <div className="metric-value" style={{ fontSize: '0.95rem' }}>{createdDate}</div>
                        <div className="metric-label">Created</div>
                    </div>
                </div>

                {/* Confession Details */}
                <div className="details-card glass-card fade-in-up fade-in-up-delay-3">
                    <h3>Confession Details</h3>
                    <div className="detail-row">
                        <span className="detail-label">Crush:</span>
                        <span className="detail-value">{confession.crushNameDisplay}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Question:</span>
                        <span className="detail-value">"{confession.question}"</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Options:</span>
                        <span className="detail-value">{confession.options.join(' / ')}</span>
                    </div>
                    <div className="detail-row">
                        <span className="detail-label">Sender:</span>
                        <span className="detail-value">
                            {confession.senderName ? confession.senderName : 'Anonymous 💝'}
                        </span>
                    </div>
                </div>

                {/* Name Attempts */}
                {analytics.nameAttempts.length > 0 && (
                    <div className="attempts-card glass-card fade-in-up fade-in-up-delay-4">
                        <h3>Name Attempts</h3>
                        <p className="attempts-hint">These are the names people entered to unlock your confession:</p>
                        <div className="attempts-list">
                            {analytics.nameAttempts.map((name, i) => (
                                <div className="attempt-item" key={i}>
                                    <User size={14} />
                                    <span>{name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Share Again */}
                <div className="share-again fade-in-up fade-in-up-delay-5" style={{ textAlign: 'center', marginTop: 32 }}>
                    <p style={{ color: 'var(--clr-text-light)', marginBottom: 12 }}>Need more views? Share your link again:</p>
                    <button
                        className="btn btn-secondary"
                        onClick={() => {
                            navigator.clipboard.writeText(`${window.location.origin}/confession/${id}`);
                        }}
                    >
                        <Sparkles size={16} />
                        Copy Confession Link
                    </button>
                </div>
            </div>
        </div>
    );
}
