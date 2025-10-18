import React from 'react';

function Topbar({ user }) {
    const getInitials = (name) => {
        if (!name) return '';
        const names = name.split(' ');
        return names.map(n => n[0]).join('').toUpperCase();
    }

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        window.location.href = '/login';
    };

  return (
    <header className="topbar">
      <div className="topbar-title">
        {/* This could be dynamic based on the page */} 
        Dashboard
      </div>
      <div className="user-profile">
        <div className="user-info">
            <div className="user-name">{user?.full_name}</div>
            <div className="user-role" style={{ fontSize: 'var(--font-size-sm)', color: 'var(--muted)' }}>{user?.role}</div>
        </div>
        <div className="user-avatar">
          {getInitials(user?.full_name)}
        </div>
        <button onClick={handleLogout} className="btn">Logout</button>
      </div>
    </header>
  );
}

export default Topbar;
