export function genPoints(
  N: number,
  bbox: [number, number, number, number] = [68, 8, 90, 30]
): any {
  const [minLng, minLat, maxLng, maxLat] = bbox;
  const features: any[] = [];
  for (let i = 0; i < N; i++) {
    const lng = Math.random() * (maxLng - minLng) + minLng;
    const lat = Math.random() * (maxLat - minLat) + minLat;
    features.push({
      type: 'Feature',
      properties: {
        id: `p${i}`,
        rating: Math.round(Math.random() * 50) / 10
      },
      geometry: {
        type: 'Point',
        coordinates: [lng, lat]
      }
    });
  }
  return { type: 'FeatureCollection', features };
}
