import React from 'react';

type Props = {
  x: number;
  y: number;
  content: React.ReactNode;
};

const Tooltip: React.FC<Props> = ({ x, y, content }) => {
  if (!content) return null;
  return (
    <div
      className="tooltip-card"
      style={{
        left: x + 10,
        top: y + 10
      }}
    >
      {content}
    </div>
  );
};

export default Tooltip;
