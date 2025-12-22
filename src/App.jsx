/**
 * Main App Component
 * Application entry point with routing
 */

import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import IntakeOutputPage from './features/intake-output/IntakeOutputPage.jsx';
import './App.css';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <Routes>
          <Route path="/" element={<Navigate to="/intake-output" replace />} />
          <Route path="/intake-output" element={<IntakeOutputPage />} />
          {/* Add more routes as needed */}
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
