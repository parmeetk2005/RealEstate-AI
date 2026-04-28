import React from 'react';
import { Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import Properties from './pages/Properties';
import BubbleMap from './pages/BubbleMap';
import Simulator from './pages/Simulator';
import Login from './pages/Login';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="properties" element={<Properties />} />
        <Route path="bubble-map" element={<BubbleMap />} />
        <Route path="simulator" element={<Simulator />} />
      </Route>
    </Routes>
  );
}
