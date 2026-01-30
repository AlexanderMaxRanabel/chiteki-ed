import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './layout/MainLayout';
import Documents from './pages/Documents';
import Chat from './pages/Chat';
import Construct from './pages/Construct';
import './index.css';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<MainLayout />}>
                    <Route index element={<Navigate to="/documents" replace />} />
                    <Route path="documents" element={<Documents />} />
                    <Route path="chat" element={<Chat />} />
                    <Route path="construct" element={<Construct />} />
                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
