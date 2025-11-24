import React from 'react';

export type LayerToggles = {
  points: boolean;
  polygons: boolean;
  routes: boolean;
  trips: boolean;
  hex: boolean;
};

type Props = {
  layerToggles: LayerToggles;
  onToggleLayer: (name: keyof LayerToggles) => void;

  clusterPoints: boolean;
  onClusterToggle: () => void;

  useHexAggregation: boolean;
  onHexToggle: () => void;

  poiTypeFilter: string;
  onPoiTypeFilterChange: (value: string) => void;

  minRating: number;
  onMinRatingChange: (value: number) => void;

  isPlaying: boolean;
  onPlayPause: () => void;
  timeProgress: number; // 0..1
  onTimeChange: (v: number) => void;
};

const ControlsPanel: React.FC<Props> = ({
  layerToggles,
  onToggleLayer,
  clusterPoints,
  onClusterToggle,
  useHexAggregation,
  onHexToggle,
  poiTypeFilter,
  onPoiTypeFilterChange,
  minRating,
  onMinRatingChange,
  isPlaying,
  onPlayPause,
  timeProgress,
  onTimeChange
}) => {
  return (
    <div className="side-panel">
      {/* Layers */}
      <div className="side-panel-section">
        <div className="side-panel-section-title">Layers</div>
        {(['points', 'polygons', 'routes', 'trips', 'hex'] as const).map(
          name => (
            <div key={name} className="layer-toggle-row">
              <label>
                <input
                  type="checkbox"
                  checked={layerToggles[name]}
                  onChange={() => onToggleLayer(name)}
                />{' '}
                {name}
              </label>
              <span className="badge">
                {name === 'points' && 'Scatterplot + cluster'}
                {name === 'polygons' && 'Choropleth'}
                {name === 'routes' && 'Flows'}
                {name === 'trips' && 'Animated'}
                {name === 'hex' && 'Density 10k+'}
              </span>
            </div>
          )
        )}
      </div>

      {/* Aggregation / clustering */}
      <div className="side-panel-section">
        <div className="side-panel-section-title">Aggregation</div>
        <div className="layer-toggle-row">
          <label>
            <input
              type="checkbox"
              checked={clusterPoints}
              onChange={onClusterToggle}
            />{' '}
            Cluster POIs
          </label>
        </div>
        <div className="layer-toggle-row">
          <label>
            <input
              type="checkbox"
              checked={useHexAggregation}
              onChange={onHexToggle}
            />{' '}
            HexagonLayer (10k points)
          </label>
        </div>
        <div className="chip-row">
          <span className="chip">Client-side clustering</span>
          <span className="chip">GPU aggregation</span>
        </div>
      </div>

      {/* Filters */}
      <div className="side-panel-section">
        <div className="side-panel-section-title">POI Filters</div>
        <div className="filter-row">
          <label>Type</label>
          <select
            value={poiTypeFilter}
            onChange={e => onPoiTypeFilterChange(e.target.value)}
            style={{
              background: '#020617',
              color: '#e5e7eb',
              borderRadius: 999,
              border: '1px solid rgba(75,85,99,0.9)',
              padding: '2px 8px',
              fontSize: 11
            }}
          >
            <option value="all">All</option>
            <option value="restaurant">Restaurant</option>
            <option value="cafe">Cafe</option>
            <option value="museum">Museum</option>
          </select>
        </div>
        <div style={{ marginTop: 4 }}>
          <div className="slider-label">
            <span>Min rating</span>
            <span>{minRating.toFixed(1)}</span>
          </div>
          <input
            className="slider-input"
            type="range"
            min={0}
            max={5}
            step={0.5}
            value={minRating}
            onChange={e => onMinRatingChange(Number(e.target.value))}
          />
        </div>
      </div>

      {/* Trips controls */}
      <div className="side-panel-section">
        <div className="side-panel-section-title">Trips timeline</div>
        <div className="filter-row">
          <button
            onClick={onPlayPause}
            style={{
              borderRadius: 999,
              border: '1px solid rgba(37,99,235,0.8)',
              padding: '2px 10px',
              fontSize: 11,
              background: isPlaying
                ? 'rgba(37,99,235,0.15)'
                : 'rgba(15,23,42,0.9)',
              color: '#e5e7eb',
              cursor: 'pointer'
            }}
          >
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <span className="badge">TripsLayer</span>
        </div>
        <div style={{ marginTop: 4 }}>
          <input
            className="slider-input"
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={timeProgress}
            onChange={e => onTimeChange(Number(e.target.value))}
          />
        </div>
        <div className="slider-label">
          <span>Start</span>
          <span>End</span>
        </div>
      </div>

      <div className="app-footer-note">
        Hover features for tooltips. Click to zoom camera to the selected
        feature.
      </div>
    </div>
  );
};

export default ControlsPanel;
