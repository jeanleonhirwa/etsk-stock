import React, { useState, useEffect } from 'react';
import api from '../services/api';

function StockList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/items')
      .then(response => {
        setItems(response.data);
        setLoading(false);
      })
      .catch(err => {
        setError('Failed to fetch stock items.');
        setLoading(false);
        console.error(err);
      });
  }, []);

  if (loading) return <p>Loading stock...</p>;
  if (error) return <p style={{ color: 'var(--danger)' }}>{error}</p>;

  return (
    <div className="card">
        <div className="card-header">
            Stock Items
        </div>
        <div className="card-body">
            <table style={{width: '100%', borderCollapse: 'collapse'}}>
                <thead>
                    <tr style={{borderBottom: '1px solid var(--border-color)'}}>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>SKU</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Name</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Category</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Available</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Total</th>
                        <th style={{padding: 'var(--space-3)', textAlign: 'left'}}>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.length > 0 ? items.map(item => (
                        <tr key={item.id} style={{borderBottom: '1px solid var(--border-color)'}}>
                            <td style={{padding: 'var(--space-3)'}}>{item.sku}</td>
                            <td style={{padding: 'var(--space-3)'}}>{item.name}</td>
                            <td style={{padding: 'var(--space-3)'}}>{item.category}</td>
                            <td style={{padding: 'var(--space-3)'}}>{item.quantity_available}</td>
                            <td style={{padding: 'var(--space-3)'}}>{item.quantity_total}</td>
                            <td style={{padding: 'var(--space-3)'}}>
                                <button className="btn">Edit</button>
                            </td>
                        </tr>
                    )) : (
                        <tr>
                            <td colSpan="6" style={{textAlign: 'center', padding: 'var(--space-4)'}}>No stock items found.</td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    </div>
  );
}

export default StockList;
