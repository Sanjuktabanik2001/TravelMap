import { useEffect, useRef } from 'react';
import maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { MAP_CENTER, MAP_DEFAULT_ZOOM, OSM_TILE_URL } from '../../config/constants.js';
import { useMapStore } from '../../store/mapStore.js';

export function MapView() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const registerFlyTo = useMapStore((s) => s.registerFlyTo);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: {
        version: 8,
        sources: {
          'osm-tiles': {
            type: 'raster',
            tiles: [OSM_TILE_URL],
            tileSize: 256,
            attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          },
        },
        layers: [{ id: 'osm', type: 'raster', source: 'osm-tiles', minzoom: 0, maxzoom: 19 }],
      },
      center: MAP_CENTER,
      zoom: MAP_DEFAULT_ZOOM,
    });

    map.addControl(new maplibregl.NavigationControl(), 'top-right');
    map.addControl(new maplibregl.GeolocateControl({ positionOptions: { enableHighAccuracy: true }, trackUserLocation: false }), 'top-right');
    map.addControl(new maplibregl.ScaleControl(), 'bottom-left');

    mapRef.current = map;

    registerFlyTo((lat, lng, zoom = 13) => {
      map.flyTo({ center: [lng, lat], zoom, essential: true });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [registerFlyTo]);

  return <div ref={containerRef} className="w-full h-full" />;
}
