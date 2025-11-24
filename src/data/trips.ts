export type TripPoint = {
  coordinates: [number, number];
  timestamp: number;
};

export type Trip = {
  vendor: string;
  path: TripPoint[];
};

export const trips: Trip[] = [
  {
    vendor: 'mumbai-bus-1',
    path: [
      {
        coordinates: [72.87, 19.075],
        timestamp: 1672531200000
      },
      {
        coordinates: [72.88, 19.08],
        timestamp: 1672531260000
      },
      {
        coordinates: [72.89, 19.085],
        timestamp: 1672531320000
      }
    ]
  },
  {
    vendor: 'blr-cab-1',
    path: [
      {
        coordinates: [77.59, 12.97],
        timestamp: 1672531200000
      },
      {
        coordinates: [77.595, 12.975],
        timestamp: 1672531260000
      },
      {
        coordinates: [77.60, 12.98],
        timestamp: 1672531320000
      }
    ]
  }
];

export const tripsTimeExtent = (() => {
  const all = trips.flatMap(t => t.path.map(p => p.timestamp));
  const min = Math.min(...all);
  const max = Math.max(...all);
  return { min, max };
})();