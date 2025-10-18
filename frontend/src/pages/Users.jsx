import React, { useState, useEffect } from 'react';
import api from '../services/api';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/users')
      .then(response => {
        setUsers(response.data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch users. You may not have permission to view this page.');
        setLoading(false);
        console.error(err);
      });
  }, []);

  if (loading) return <p>Loading users...</p>;
  if (error) return <p style={{ color: 'var(--danger)' }}>{error}</p>;

  return (
    <div className="card">
        <div className="card-header">
            User Management
        </div>
        <div className="card-body">
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                    <tr style={{borderBottom: '1px solid var(--border-color)'}}>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Name</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Email</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Role</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Active</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.length > 0 ? users.map(user => (
                        <tr key={user.id} style={{borderBottom: '1px solid var(--border-color)'}}>
                            <td style={{padding: 'var(--space-3)'}}>{user.full_name}</td>
                            <td style={{padding: 'var(--space-3)'}}>{user.email}</td>
                            <td style={{padding: 'var(--space-3)'}}>{user.role}</td>
                            <td style={{padding: 'var(--space-3)'}}>{user.is_active ? 'Yes' : 'No'}</td>
                            <td style={{padding: 'var(--space-3)'}}>
                                <button className="btn">Edit</button>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="5" style={{textAlign: 'center', padding: 'var(--space-4)'}}>No users found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
}

export default Users;
