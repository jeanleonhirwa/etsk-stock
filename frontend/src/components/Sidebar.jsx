import React from 'react';
import { NavLink } from 'react-router-dom';

function Sidebar() {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        ETSK Stock
      </div>
      <nav className="sidebar-nav">
        <ul>
          <li><NavLink to="/" end>Dashboard</NavLink></li>
          <li><NavLink to="/requests">Requests</NavLink></li>
          <li><NavLink to="/stock">Stock</NavLink></li>
          <li><NavLink to="/history">History</NavLink></li>
          {/* Admin only link - add logic later */}
          <li><NavLink to="/users">Users</NavLink></li>
        </ul>
      </nav>
      <div style={{ marginTop: 'auto' }}>
        {/* Logout button or user profile snippet can go here */}
      </div>
    </aside>
  );
}

export default Sidebar;
