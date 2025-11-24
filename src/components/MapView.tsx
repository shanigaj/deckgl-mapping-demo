import React, { useMemo } from "react";
import DeckGL from "@deck.gl/react";
import MapboxMap from "react-map-gl/mapbox";
import { ScatterplotLayer, GeoJsonLayer, LineLayer } from "@deck.gl/layers";
import { HexagonLayer } from "@deck.gl/aggregation-layers";
import { TripsLayer } from "@deck.gl/geo-layers";

import { poiGeoJson } from "../data/points";
import { regionsGeoJson } from "../data/polygons";
import { routesGeoJson } from "../data/routes";
import { trips } from "../data/trips";

import { genPoints } from "../data/largePoints";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN as string;

type LayerToggles = {
  points: boolean;
  polygons: boolean;
  routes: boolean;
  trips: boolean;
  hex: boolean;
};

type HoverInfo = {
  x: number;
  y: number;
  object: any;
} | null;

type Props = {
  layerToggles: LayerToggles;
  clusterPoints: boolean;
  useHexAggregation: boolean;
  poiTypeFilter: string;
  minRating: number;
  currentTime: number;
  onHoverChange: (info: HoverInfo) => void;
  onFeatureClick: (coords: [number, number]) => void;
};

const initialViewState = {
  longitude: -122.406417,
  latitude: 37.785834,
  zoom: 13,
  pitch: 45,
  bearing: 0,
};

function clusterFeatures(
  features: GeoJSON.Feature[]
): GeoJSON.FeatureCollection {
  const grid = new Map<
    string,
    { count: number; sumRating: number; lng: number; lat: number }
  >();

  for (const f of features) {
    if (f.geometry?.type !== "Point") continue;
    const [lng, lat] = f.geometry.coordinates as [number, number];
    const key = `${lng.toFixed(3)},${lat.toFixed(3)}`;
    const rating = (f.properties as any)?.rating ?? 0;
    if (!grid.has(key)) {
      grid.set(key, { count: 0, sumRating: 0, lng, lat });
    }
    const cell = grid.get(key)!;
    cell.count += 1;
    cell.sumRating += rating;
  }

  const clustered: GeoJSON.Feature[] = [];
  grid.forEach(
    (
      cell: { count: number; sumRating: number; lng: number; lat: number },
      key: any
    ) => {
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
      } as GeoJSON.Feature);
    }
  );

  return { type: "FeatureCollection", features: clustered };
}

const largePointsCache = genPoints(10000);

const MapView: React.FC<Props> = ({
  layerToggles,
  clusterPoints,
  useHexAggregation,
  poiTypeFilter,
  minRating,
  currentTime,
  onHoverChange,
  onFeatureClick,
}) => {
  const filteredPois = useMemo(() => {
    return poiGeoJson.features.filter((f: any) => {
      const props = f.properties as any;
      if (!props) return false;
      if (poiTypeFilter !== "all" && props.type !== poiTypeFilter) return false;
      if (props.rating < minRating) return false;
      return true;
    });
  }, [poiTypeFilter, minRating]);

  const poiData = useMemo(() => {
    const base = {
      type: "FeatureCollection",
      features: filteredPois,
    } as GeoJSON.FeatureCollection;

    if (!clusterPoints) {
      return base;
    }
    return clusterFeatures(filteredPois);
  }, [filteredPois, clusterPoints]);

  const regionValues = regionsGeoJson.features.map(
    (f: any) => (f.properties as any).value as number
  );
  const regionMin = Math.min(...regionValues);
  const regionMax = Math.max(...regionValues);

  const layers = useMemo(() => {
    const l: any[] = [];

    // Points / POIs
    if (layerToggles.points) {
      l.push(
        new ScatterplotLayer({
          id: "poi-layer",
          data: poiData.features,
          getPosition: (d: any) => d.geometry.coordinates,
          getRadius: (d: any) => {
            const props = d.properties || {};
            const base = 30;
            const rating = props.rating ?? 0;
            const count = props.count ?? 1;
            return base + rating * 10 + Math.log(count) * 20;
          },
          getFillColor: (d: any) => {
            const t = d.properties?.type;
            if (d.properties?.count) {
              return [0, 0, 0, 200]; // clusters
            }
            if (t === "restaurant") return [255, 107, 107, 200];
            if (t === "cafe") return [77, 171, 247, 200];
            if (t === "museum") return [160, 217, 149, 200];
            return [200, 200, 200, 200];
          },
          pickable: true,
        })
      );
    }

    // Polygons / choropleth
    if (layerToggles.polygons) {
      l.push(
        new GeoJsonLayer({
          id: "regions-layer",
          data: regionsGeoJson,
          stroked: true,
          filled: true,
          getLineColor: [80, 80, 80],
          lineWidthMinPixels: 1,
          getFillColor: (f: any) => {
            const value = f.properties.value as number;
            const t = (value - regionMin) / Math.max(1, regionMax - regionMin); // 0..1
            // Simple blue ramp
            const r = 241 - t * 200;
            const g = 238 - t * 180;
            const b = 246 - t * 140;
            return [r, g, b, 200];
          },
          pickable: true,
        })
      );
    }

    // Routes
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
            return volume > 80 ? [255, 99, 71, 200] : [255, 215, 0, 200];
          },
          pickable: true,
        })
      );
    }

    // Trips
    if (layerToggles.trips) {
      l.push(
        new TripsLayer({
          id: "trips-layer",
          data: trips,
          getPath: (d: any) => d.path.map((p: any) => p.coordinates),
          getTimestamps: (d: any) => d.path.map((p: any) => p.timestamp),
          getColor: (d: any) =>
            d.vendor === "vehicle-1" ? [255, 160, 122] : [135, 206, 250],
          opacity: 0.8,
          widthMinPixels: 4,
          trailLength: 300, // seconds
          currentTime,
          pickable: true,
        })
      );
    }

    // Hexagon / large aggregation
    if (layerToggles.hex) {
      if (useHexAggregation) {
        l.push(
          new HexagonLayer({
            id: "hex-layer",
            data: largePointsCache.features,
            getPosition: (d: any) => d.geometry.coordinates,
            radius: 60,
            elevationScale: 50,
            extruded: true,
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
            data: largePointsCache.features,
            getPosition: (d: any) => d.geometry.coordinates,
            getRadius: 20,
            getFillColor: [0, 0, 0, 120],
            pickable: true,
          })
        );
      }
    }

    return l;
  }, [
    layerToggles,
    poiData,
    regionMin,
    regionMax,
    useHexAggregation,
    currentTime,
  ]);

  return (
    <DeckGL
      initialViewState={initialViewState}
      controller={true}
      layers={layers}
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
    >
      <MapboxMap
        reuseMaps
        style={{ width: "100%", height: "100%" }}
        mapStyle="mapbox://styles/mapbox/light-v11"
        mapboxAccessToken={MAPBOX_TOKEN}
      />
    </DeckGL>
  );
};

export default MapView;
export type { HoverInfo, LayerToggles };
