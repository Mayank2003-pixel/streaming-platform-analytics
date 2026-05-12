import React from 'react';

function KPICard({ title, value, subtitle, color }) {
  return (
    <div style={{
      backgroundColor: '#1f1f1f',
      borderRadius: '12px',
      padding: '20px',
      border: '1px solid #2a2a2a',
      borderTop: `3px solid ${color || '#e50914'}`
    }}>
      <div style={{
        fontSize: '12px',
        color: '#aaaaaa',
        textTransform: 'uppercase',
        letterSpacing: '1px',
        marginBottom: '8px'
      }}>
        {title}
      </div>
      <div style={{
        fontSize: '28px',
        fontWeight: '700',
        color: color || '#ffffff',
        marginBottom: '4px'
      }}>
        {value}
      </div>
      {subtitle && (
        <div style={{
          fontSize: '12px',
          color: '#777777'
        }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}

export default KPICard;