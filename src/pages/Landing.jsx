import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Send, Link2, Bell, Sparkles, Gem } from 'lucide-react';
import FloatingHearts from '../components/FloatingHearts';
import { getGlobalCount } from '../utils/storage';
import './Landing.css';

export default function Landing() {
    const confessionCount = getGlobalCount();

    // Valentine's Day countdown (Feb 14, 2026)
    const vDay = new Date('2026-02-14T00:00:00');
    const now = new Date();
    const diff = vDay - now;
    const daysLeft = Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));

    return (
        <div className="landing-page page-wrapper">
            <FloatingHearts count={18} />

            {/* Hero Section */}
            <section className="hero">
                <div className="container hero-content">
                    {daysLeft > 0 && daysLeft <= 30 && (
                        <div className="countdown-badge fade-in-up">
                            <Sparkles size={16} />
                            {daysLeft === 0
                                ? "It's Valentine's Day! 💕"
                                : `${daysLeft} day${daysLeft > 1 ? 's' : ''} until Valentine's Day!`}
                        </div>
                    )}

                    <h1 className="hero-title fade-in-up fade-in-up-delay-1">
                        Send Your Secret<br />
                        Confession <span className="script-text gradient-text">💕</span>
                    </h1>

                    <p className="hero-subtitle fade-in-up fade-in-up-delay-2">
                        Let your crush know how you feel... <em className="script-text">anonymously</em>
                    </p>

                    <Link to="/create" className="btn btn-primary btn-hero pulse-glow fade-in-up fade-in-up-delay-3">
                        <Heart size={20} fill="white" />
                        Create Confession
                    </Link>

                    {confessionCount > 0 && (
                        <p className="hero-counter fade-in-up fade-in-up-delay-4">
                            💕 {confessionCount.toLocaleString()} confession{confessionCount !== 1 ? 's' : ''} sent so far!
                        </p>
                    )}
                </div>

                {/* Decorative blobs */}
                <div className="hero-blob hero-blob-1" />
                <div className="hero-blob hero-blob-2" />
                <div className="hero-blob hero-blob-3" />
            </section>

            {/* How It Works */}
            <section className="how-it-works">
                <div className="container">
                    <h2 className="section-title fade-in-up">
                        How It Works <span className="script-text">✨</span>
                    </h2>

                    <div className="steps-grid">
                        <div className="step-card fade-in-up fade-in-up-delay-1">
                            <div className="step-icon-wrap">
                                <Send size={28} />
                            </div>
                            <div className="step-number">1</div>
                            <h3>Create Your Confession</h3>
                            <p>Write your question and customize the answer options. It's your love letter, your rules!</p>
                        </div>

                        <div className="step-card fade-in-up fade-in-up-delay-2">
                            <div className="step-icon-wrap">
                                <Link2 size={28} />
                            </div>
                            <div className="step-number">2</div>
                            <h3>Share the Link</h3>
                            <p>Share anonymously via stories, friends, or QR code. Your identity stays secret!</p>
                        </div>

                        <div className="step-card fade-in-up fade-in-up-delay-3">
                            <div className="step-icon-wrap">
                                <Bell size={28} />
                            </div>
                            <div className="step-number">3</div>
                            <h3>Get Notified</h3>
                            <p>Track views in real-time and see their answer the moment they respond! 🎉</p>
                        </div>

                        <div className="step-card step-card-nft fade-in-up fade-in-up-delay-4">
                            <div className="step-icon-wrap step-icon-wrap-nft">
                                <Gem size={28} />
                            </div>
                            <div className="step-number">4</div>
                            <h3>Mint NFT</h3>
                            <p>When they say &ldquo;Yes&rdquo;, mint a free NFT certificate on Base Sepolia — forever on the blockchain! 💎</p>
                        </div>
                    </div>

                    <div className="cta-bottom fade-in-up fade-in-up-delay-5">
                        <Link to="/create" className="btn btn-primary">
                            <Heart size={18} fill="white" />
                            Start Now — It's Free
                        </Link>
                    </div>
                </div>
            </section>
        </div>
    );
}
