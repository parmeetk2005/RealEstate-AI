import React from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { HiOutlineChartBar, HiOutlineHome, HiOutlineMap, HiOutlineAdjustments, HiOutlineLogout } from 'react-icons/hi';

const navItems = [
  { to: '/', icon: <HiOutlineChartBar />, label: 'Dashboard' },
  { to: '/properties', icon: <HiOutlineHome />, label: 'Properties' },
  { to: '/bubble-map', icon: <HiOutlineMap />, label: 'Bubble Map' },
  { to: '/simulator', icon: <HiOutlineAdjustments />, label: 'Simulator' },
];

export default function Layout() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">🏠</div>
          <h1>RealEstate AI</h1>
        </div>
        <nav className="sidebar-nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div style={{ padding: '16px 12px', borderTop: '1px solid var(--border)' }}>
          <NavLink to="/login" className="nav-link">
            <span className="nav-icon"><HiOutlineLogout /></span>
            Login
          </NavLink>
        </div>
      </aside>
      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}
