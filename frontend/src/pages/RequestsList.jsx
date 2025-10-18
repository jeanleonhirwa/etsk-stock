import React, { useState, useEffect } from 'react';
import api from '../services/api';

function RequestsList() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/requests')
      .then(response => {
        setRequests(response.data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch requests.');
        setLoading(false);
        console.error(err);
      });
  }, []);

  if (loading) return <p>Loading requests...</p>;
  if (error) return <p style={{ color: 'var(--danger)' }}>{error}</p>;

  return (
    <div className="card">
        <div className="card-header">
            Requests
        </div>
        <div className="card-body">
            {/* Add filters here */}
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                    <tr style={{borderBottom: '1px solid var(--border-color)'}}>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>ID</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Requester</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Status</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Created At</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {requests.length > 0 ? requests.map(req => (
                        <tr key={req.id} style={{borderBottom: '1px solid var(--border-color)'}}>
                            <td style={{padding: 'var(--space-3)'}}>{req.id}</td>
                            <td style={{padding: 'var(--space-3)'}}>{req.requester_name}</td>
                            <td style={{padding: 'var(--space-3)'}}>{req.status}</td>
                            <td style={{padding: 'var(--space-3)'}}>{new Date(req.created_at).toLocaleDateString()}</td>
                            <td style={{padding: 'var(--space-3)'}}>
                                <button className="btn">View</button>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="5" style={{textAlign: 'center', padding: 'var(--space-4)'}}>No requests found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
}

export default RequestsList;
