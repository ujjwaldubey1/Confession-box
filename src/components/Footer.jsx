import React from 'react';
import { Heart } from 'lucide-react';
import './Footer.css';

const QUOTES = [
    '"Love is composed of a single soul inhabiting two bodies." — Aristotle',
    '"The best thing to hold onto in life is each other." — Audrey Hepburn',
    '"You know you\'re in love when you can\'t fall asleep because reality is finally better than your dreams." — Dr. Seuss',
    '"I have found the one whom my soul loves."',
    '"In all the world, there is no heart for me like yours."',
];

export default function Footer() {
    const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

    return (
        <footer className="footer">
            <p className="footer-quote script-text">{quote}</p>
            <p className="footer-made">
                Made with <Heart size={14} fill="var(--clr-primary)" stroke="var(--clr-primary)" className="footer-heart" /> by CrushConfess
            </p>
        </footer>
    );
}
