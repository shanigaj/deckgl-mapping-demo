export const routesGeoJson: any = {
  type: 'FeatureCollection',
  features: [
    {
      type: 'Feature',
      properties: { from: 'mumbai-1', to: 'mumbai-2', volume: 180 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.875, 19.08],
          [72.885, 19.07]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'mumbai-2', to: 'mumbai-3', volume: 60 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.885, 19.07],
          [72.87, 19.09]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'mumbai-3', to: 'mumbai-4', volume: 95 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.87, 19.09],
          [72.88, 19.06]
        ]
      }
    },

    {
      type: 'Feature',
      properties: { from: 'surat-1', to: 'surat-2', volume: 110 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.825, 21.17],
          [72.835, 21.18]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'surat-2', to: 'surat-3', volume: 45 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.835, 21.18],
          [72.82, 21.16]
        ]
      }
    },

    {
      type: 'Feature',
      properties: { from: 'ahm-1', to: 'ahm-2', volume: 130 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.57, 23.02],
          [72.58, 23.03]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'ahm-2', to: 'ahm-3', volume: 55 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.58, 23.03],
          [72.565, 23.015]
        ]
      }
    },

    {
      type: 'Feature',
      properties: { from: 'blr-1', to: 'blr-2', volume: 150 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [77.59, 12.97],
          [77.60, 12.98]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'blr-2', to: 'blr-3', volume: 70 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [77.60, 12.98],
          [77.58, 12.96]
        ]
      }
    },

    {
      type: 'Feature',
      properties: { from: 'mumbai-1', to: 'surat-1', volume: 220 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.875, 19.08],
          [72.825, 21.17]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'surat-1', to: 'ahm-1', volume: 160 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.825, 21.17],
          [72.57, 23.02]
        ]
      }
    },
    {
      type: 'Feature',
      properties: { from: 'ahm-1', to: 'blr-1', volume: 90 },
      geometry: {
        type: 'LineString',
        coordinates: [
          [72.57, 23.02],
          [77.59, 12.97]
        ]
      }
    }
  ]
};
