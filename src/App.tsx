import React, { useEffect, useMemo, useState } from "react";
import DeckMap, { type HoverInfo } from "./components/DeckMap";
import ControlsPanel, { type LayerToggles } from "./components/ControlsPanel";
import Legend from "./components/Legend";
import Tooltip from "./components/Tooltip";
import { regionsGeoJson } from "./data/polygons";
import { tripsTimeExtent } from "./data/trips";

const App: React.FC = () => {
  const [viewState, setViewState] = useState<any>({
    longitude: 76,
    latitude: 21,
    zoom: 4.5,
    pitch: 45,
    bearing: 0,
  });

  const [layerToggles, setLayerToggles] = useState<LayerToggles>({
    points: true,
    polygons: true,
    routes: true,
    trips: true,
    hex: true,
  });

  const [clusterPoints, setClusterPoints] = useState(false);
  const [useHexAggregation, setUseHexAggregation] = useState(true);

  const [poiTypeFilter, setPoiTypeFilter] = useState<string>("all");
  const [minRating, setMinRating] = useState<number>(3);

  const [hoverInfo, setHoverInfo] = useState<HoverInfo>(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [currentTime, setCurrentTime] = useState(tripsTimeExtent.min);

  const timeProgress = useMemo(() => {
    const { min, max } = tripsTimeExtent;
    return (currentTime - min) / (max - min);
  }, [currentTime]);

  // Trips animation
  useEffect(() => {
    if (!isPlaying) return;
    let id: number;
    const { min, max } = tripsTimeExtent;

    const loop = () => {
      setCurrentTime((prev) => {
        const step = 1000 * 1;
        let next = prev + step;
        if (next > max) next = min;
        return next;
      });
      id = requestAnimationFrame(loop);
    };

    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [isPlaying]);

  const handleToggleLayer = (name: keyof LayerToggles) => {
    setLayerToggles((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handlePlayPause = () => setIsPlaying((p) => !p);

  const handleTimeSliderChange = (v: number) => {
    const { min, max } = tripsTimeExtent;
    const t = min + v * (max - min);
    setCurrentTime(t);
    setIsPlaying(false);
  };

  const handleFeatureClick = (coords: [number, number]) => {
    setViewState((prev: any) => ({
      ...prev,
      longitude: coords[0],
      latitude: coords[1],
      zoom: Math.max(prev.zoom, 14),
    }));
  };

  const regionValues = regionsGeoJson.features.map(
    (f: any) => f.properties.value as number
  );
  const regionMin = Math.min(...regionValues);
  const regionMax = Math.max(...regionValues);

  const tooltipContent = useMemo(() => {
    if (!hoverInfo?.object) return null;
    const obj = hoverInfo.object;
    const props = obj.properties || {};

    if (obj.geometry?.type === "Point") {
      return (
        <div>
          <div className="tooltip-title">Point</div>
          {props.id && (
            <div className="tooltip-row">
              <span>ID</span>
              <span>{props.id}</span>
            </div>
          )}
          {props.type && (
            <div className="tooltip-row">
              <span>Type</span>
              <span>{props.type}</span>
            </div>
          )}
          {props.rating != null && (
            <div className="tooltip-row">
              <span>Rating</span>
              <span>{props.rating}</span>
            </div>
          )}
          {props.count && (
            <div className="tooltip-row">
              <span>Cluster size</span>
              <span>{props.count}</span>
            </div>
          )}
        </div>
      );
    }

    if (obj.geometry?.type === "Polygon") {
      return (
        <div>
          <div className="tooltip-title">Region</div>
          {props.region && (
            <div className="tooltip-row">
              <span>Name</span>
              <span>{props.region}</span>
            </div>
          )}
          {props.value != null && (
            <div className="tooltip-row">
              <span>Value</span>
              <span>{props.value}</span>
            </div>
          )}
        </div>
      );
    }

    if (obj.geometry?.type === "LineString") {
      return (
        <div>
          <div className="tooltip-title">Route</div>
          <div className="tooltip-row">
            <span>From</span>
            <span>{props.from}</span>
          </div>
          <div className="tooltip-row">
            <span>To</span>
            <span>{props.to}</span>
          </div>
          <div className="tooltip-row">
            <span>Volume</span>
            <span>{props.volume}</span>
          </div>
        </div>
      );
    }

    if (props.vendor) {
      return (
        <div>
          <div className="tooltip-title">Trip</div>
          <div className="tooltip-row">
            <span>Vehicle</span>
            <span>{props.vendor}</span>
          </div>
        </div>
      );
    }

    return <div className="tooltip-title">Feature</div>;
  }, [hoverInfo]);

  return (
    <div className="app-root">
      <header className="app-header">
        <div className="app-header-title">
          <span>Deck.gl Mapping</span>
          <span className="app-header-pill">Demo</span>
        </div>
      </header>

      <main className="app-main">
        <DeckMap
          viewState={viewState}
          onViewStateChange={setViewState}
          layerToggles={layerToggles}
          clusterPoints={clusterPoints}
          useHexAggregation={useHexAggregation}
          poiTypeFilter={poiTypeFilter}
          minRating={minRating}
          currentTime={currentTime}
          onHoverChange={setHoverInfo}
          onFeatureClick={handleFeatureClick}
        />

        <ControlsPanel
          layerToggles={layerToggles}
          onToggleLayer={handleToggleLayer}
          clusterPoints={clusterPoints}
          onClusterToggle={() => setClusterPoints((c) => !c)}
          useHexAggregation={useHexAggregation}
          onHexToggle={() => setUseHexAggregation((h) => !h)}
          poiTypeFilter={poiTypeFilter}
          onPoiTypeFilterChange={setPoiTypeFilter}
          minRating={minRating}
          onMinRatingChange={setMinRating}
          isPlaying={isPlaying}
          onPlayPause={handlePlayPause}
          timeProgress={timeProgress}
          onTimeChange={handleTimeSliderChange}
        />

        {layerToggles.polygons && <Legend min={regionMin} max={regionMax} />}

        {hoverInfo && tooltipContent && (
          <Tooltip x={hoverInfo.x} y={hoverInfo.y} content={tooltipContent} />
        )}
      </main>
    </div>
  );
};

export default App;
