import React, { useMemo } from "react";
import DeckGL from "@deck.gl/react";
import { Map as BaseMap } from "react-map-gl/mapbox";

import { ScatterplotLayer, GeoJsonLayer, LineLayer } from "@deck.gl/layers";
import { HexagonLayer } from "@deck.gl/aggregation-layers";
import { TripsLayer } from "@deck.gl/geo-layers";

import { poiGeoJson } from "../data/points";
import { regionsGeoJson } from "../data/polygons";
import { routesGeoJson } from "../data/routes";
import { trips } from "../data/trips";
import { genPoints } from "../data/largePoints";
import type { LayerToggles } from "./ControlsPanel";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string;

export type HoverInfo = {
  x: number;
  y: number;
  object: any;
} | null;

type Props = {
  viewState: any;
  onViewStateChange: (vs: any) => void;

  layerToggles: LayerToggles;
  clusterPoints: boolean;
  useHexAggregation: boolean;

  poiTypeFilter: string;
  minRating: number;

  currentTime: number;

  onHoverChange: (info: HoverInfo) => void;
  onFeatureClick: (coords: [number, number]) => void;
};

// cached large dataset
const LARGE_POINTS = genPoints(10000);

// simple grid clustering: round lat/lng to 3 decimals and aggregate
function clusterFeatures(features: any[]): any {
  const grid = new Map<
    string,
    { count: number; sumRating: number; lng: number; lat: number }
  >();

  for (const f of features) {
    if (!f.geometry || f.geometry.type !== "Point") continue;
    const [lng, lat] = f.geometry.coordinates;
    const key = `${lng.toFixed(3)},${lat.toFixed(3)}`;
    const rating = f.properties?.rating ?? 0;
    if (!grid.has(key)) {
      grid.set(key, { count: 0, sumRating: 0, lng, lat });
    }
    const cell = grid.get(key)!;
    cell.count += 1;
    cell.sumRating += rating;
  }

  const clustered: any[] = [];
  grid.forEach((cell, key) => {
    clustered.push({
      type: "Feature",
      properties: {
        id: key,
        count: cell.count,
        rating: cell.sumRating / cell.count,
      },
      geometry: {
        type: "Point",
        coordinates: [cell.lng, cell.lat],
      },
    });
  });

  return { type: "FeatureCollection", features: clustered };
}

const DeckMap: React.FC<Props> = ({
  viewState,
  onViewStateChange,
  layerToggles,
  clusterPoints,
  useHexAggregation,
  poiTypeFilter,
  minRating,
  currentTime,
  onHoverChange,
  onFeatureClick,
}) => {
  // filter POIs by type + rating
  const filteredPois = useMemo(() => {
    return poiGeoJson.features.filter((f: any) => {
      const props = f.properties || {};
      if (poiTypeFilter !== "all" && props.type !== poiTypeFilter) return false;
      if (props.rating < minRating) return false;
      return true;
    });
  }, [poiTypeFilter, minRating]);

  const poiData = useMemo(() => {
    const base = { type: "FeatureCollection", features: filteredPois };
    return clusterPoints ? clusterFeatures(filteredPois) : base;
  }, [filteredPois, clusterPoints]);

  const regionValues = regionsGeoJson.features.map(
    (f: any) => f.properties.value as number
  );
  const regionMin = Math.min(...regionValues);
  const regionMax = Math.max(...regionValues);

  const layers = useMemo(() => {
    const l: any[] = [];

    // Points / POI layer
    if (layerToggles.points) {
      l.push(
        new ScatterplotLayer({
          id: "poi-layer",
          data: poiData.features,
          getPosition: (d: any) => d.geometry.coordinates,
          getRadius: (d: any) => {
            const props = d.properties || {};
            const rating = props.rating ?? 0;
            const count = props.count ?? 1;
            return 30 + rating * 10 + Math.log(count) * 20;
          },
          getFillColor: (d: any) => {
            const p = d.properties || {};
            if (p.count) return [0, 0, 0, 200]; // clusters
            if (p.type === "restaurant") return [255, 107, 107, 220];
            if (p.type === "cafe") return [59, 130, 246, 220];
            if (p.type === "museum") return [45, 212, 191, 220];
            return [148, 163, 184, 220];
          },
          stroked: false,
          pickable: true,
        })
      );
    }

    // Choropleth polygons
    if (layerToggles.polygons) {
      l.push(
        new GeoJsonLayer({
          id: "regions-layer",
          data: regionsGeoJson,
          stroked: true,
          filled: true,
          getLineColor: [15, 23, 42],
          lineWidthMinPixels: 1,
          getFillColor: (f: any) => {
            const value = f.properties.value as number;
            const t = (value - regionMin) / Math.max(1, regionMax - regionMin);
            const r = 241 - t * 200;
            const g = 238 - t * 180;
            const b = 246 - t * 140;
            return [r, g, b, 200];
          },
          pickable: true,
        })
      );
    }

    // Routes / flows
    if (layerToggles.routes) {
      l.push(
        new LineLayer({
          id: "routes-layer",
          data: routesGeoJson.features,
          getSourcePosition: (d: any) => d.geometry.coordinates[0],
          getTargetPosition: (d: any) =>
            d.geometry.coordinates[d.geometry.coordinates.length - 1],
          getWidth: (d: any) => {
            const volume = d.properties.volume as number;
            return 2 + Math.log(volume + 1);
          },
          getColor: (d: any) => {
            const volume = d.properties.volume as number;
            return volume > 80 ? [249, 115, 22, 220] : [234, 179, 8, 220];
          },
          pickable: true,
        })
      );
    }

    // Animated trips
    if (layerToggles.trips) {
      l.push(
        new TripsLayer({
          id: "trips-layer",
          data: trips,
          getPath: (d: any) => d.path.map((p: any) => p.coordinates),
          getTimestamps: (d: any) => d.path.map((p: any) => p.timestamp),
          getColor: (d: any) =>
            d.vendor === "vehicle-1"
              ? [96, 165, 250, 255]
              : [52, 211, 153, 255],
          widthMinPixels: 4,
          trailLength: 300,
          currentTime,
          opacity: 0.9,
          pickable: true,
        })
      );
    }

    // Hexagon / raw 10k points
    if (layerToggles.hex) {
      if (useHexAggregation) {
        l.push(
          new HexagonLayer({
            id: "hex-layer",
            data: LARGE_POINTS.features,
            getPosition: (d: any) => d.geometry.coordinates,
            radius: 60,
            extruded: true,
            elevationScale: 50,
            elevationRange: [0, 300],
            getColorValue: (points: any[]) => points.length,
            getElevationValue: (points: any[]) => points.length,
            pickable: true,
          })
        );
      } else {
        l.push(
          new ScatterplotLayer({
            id: "large-points-layer",
            data: LARGE_POINTS.features,
            getPosition: (d: any) => d.geometry.coordinates,
            getRadius: 20,
            getFillColor: [15, 23, 42, 120],
            stroked: false,
            pickable: true,
          })
        );
      }
    }

    return l;
  }, [
    layerToggles,
    poiData,
    useHexAggregation,
    currentTime,
    regionMin,
    regionMax,
  ]);

  return (
    <DeckGL
      viewState={viewState}
      controller={true}
      layers={layers}
      onViewStateChange={(e) => onViewStateChange(e.viewState)}
      onHover={(info) => {
        const { x, y, object } = info;
        if (object) {
          onHoverChange({ x, y, object });
        } else {
          onHoverChange(null);
        }
      }}
      onClick={(info) => {
        const obj = info.object;
        if (!obj) return;
        let coords: [number, number] | null = null;

        if (obj.geometry?.type === "Point") {
          coords = obj.geometry.coordinates;
        } else if (obj.geometry?.type === "LineString") {
          const arr = obj.geometry.coordinates;
          coords = arr[Math.floor(arr.length / 2)];
        } else if (obj.geometry?.type === "Polygon") {
          coords = obj.geometry.coordinates[0][0];
        }

        if (coords) {
          onFeatureClick(coords);
        }
      }}
      style={{
        position: "absolute",
        inset: "0",
        width: "100%",
        height: "100%",
      }}
    >
      <BaseMap
        reuseMaps
        mapStyle="mapbox://styles/mapbox/dark-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
        style={{ width: "100%", height: "100%" }}
        attributionControl={false}
      />
    </DeckGL>
  );
};

export default DeckMap;
