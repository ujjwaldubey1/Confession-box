import React from 'react';
import { Heart } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import ThemeToggle from './ThemeToggle';
import './Header.css';

export default function Header() {
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <header className="header">
            <div className="header-inner container">
                <Link to="/" className="header-logo">
                    <Heart className="header-logo-icon heartbeat" size={24} fill="var(--clr-primary)" stroke="var(--clr-primary)" />
                    <span className="header-logo-text">CrushConfess</span>
                </Link>
                <div className="header-actions">
                    {!isHome && (
                        <Link to="/create" className="btn btn-primary header-cta">
                            Create Confession
                        </Link>
                    )}
                    <ThemeToggle />
                    <ConnectButton />
                </div>
            </div>
        </header>
    );
}
