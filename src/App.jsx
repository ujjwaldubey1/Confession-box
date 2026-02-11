import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Header from './components/Header';
import Footer from './components/Footer';
import Landing from './pages/Landing';
import Create from './pages/Create';
import Confession from './pages/Confession';
import Track from './pages/Track';

export default function App() {
    return (
        <>
            <Header />
            <main>
                <Routes>
                    <Route path="/" element={<Landing />} />
                    <Route path="/create" element={<Create />} />
                    <Route path="/confession/:id" element={<Confession />} />
                    <Route path="/track/:id" element={<Track />} />
                </Routes>
            </main>
            <Footer />
        </>
    );
}
