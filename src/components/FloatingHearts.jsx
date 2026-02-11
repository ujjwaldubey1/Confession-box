import React, { useMemo } from 'react';

const HEARTS = ['❤️', '💕', '💗', '💖', '💘', '💝', '♥️', '🩷'];

export default function FloatingHearts({ count = 15 }) {
    const hearts = useMemo(() => {
        return Array.from({ length: count }, (_, i) => {
            const heart = HEARTS[Math.floor(Math.random() * HEARTS.length)];
            const left = Math.random() * 100;
            const size = 14 + Math.random() * 22;
            const duration = 8 + Math.random() * 12;
            const delay = Math.random() * duration;
            const swayAmt = 20 + Math.random() * 60;
            return { id: i, heart, left, size, duration, delay, swayAmt };
        });
    }, [count]);

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                overflow: 'hidden',
                pointerEvents: 'none',
                zIndex: 0,
            }}
            aria-hidden="true"
        >
            {hearts.map(h => (
                <span
                    key={h.id}
                    className="floating-heart"
                    style={{
                        left: `${h.left}%`,
                        fontSize: `${h.size}px`,
                        animationDuration: `${h.duration}s`,
                        animationDelay: `-${h.delay}s`,
                    }}
                >
                    {h.heart}
                </span>
            ))}
        </div>
    );
}
