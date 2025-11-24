import React from 'react';

type Props = {
  min: number;
  max: number;
};

const gradient = [
  '#f1eef6',
  '#bdc9e1',
  '#74a9cf',
  '#2b8cbe',
  '#045a8d'
];

const Legend: React.FC<Props> = ({ min, max }) => {
  return (
    <div className="legend-card">
      <div style={{ fontWeight: 600, marginBottom: 4 }}>Region intensity</div>
      <div style={{ display: 'flex', gap: 2, marginBottom: 2 }}>
        {gradient.map((c, i) => (
          <div
            key={i}
            style={{
              width: 26,
              height: 8,
              borderRadius: 4,
              backgroundColor: c
            }}
          />
        ))}
      </div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          color: '#9ca3af'
        }}
      >
        <span>{min}</span>
        <span>{max}</span>
      </div>
    </div>
  );
};

export default Legend;
