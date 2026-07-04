import axios from 'axios';
import { env } from '../../config/env.js';

interface PhotonFeature {
  properties: {
    name?: string;
    country?: string;
    state?: string;
    city?: string;
    osm_id?: number;
    type?: string;
  };
  geometry: { coordinates: [number, number] };
}

export async function autocomplete(query: string): Promise<
  Array<{ name: string; displayName: string; lat: number; lng: number }>
> {
  if (!query.trim()) return [];

  const { data } = await axios.get<{ features: PhotonFeature[] }>(
    `${env.PHOTON_BASE_URL}/api/`,
    {
      params: {
        q: query,
        limit: 5,
        lang: 'en',
        bbox: '68.0,6.0,98.0,37.0', // India bounding box
      },
      timeout: 5000,
    }
  );

  return data.features.map((f) => ({
    name: f.properties.name ?? query,
    displayName: [f.properties.name, f.properties.state, f.properties.country]
      .filter(Boolean)
      .join(', '),
    lat: f.geometry.coordinates[1],
    lng: f.geometry.coordinates[0],
  }));
}
