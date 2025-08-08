'use client';

import { useEffect, useRef, useState } from 'react';
import { MapContainer, TileLayer } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import 'leaflet-draw/dist/leaflet.draw.css';

export default function LeafletMap() {
  const [isMounted, setIsMounted] = useState(false);
  const mapRef = useRef<L.Map | null>(null);
  const drawnItemsRef = useRef<L.FeatureGroup | null>(null);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted || typeof window === 'undefined') return;

    // Dynamically import leaflet-draw (avoid SSR issues)
    import('leaflet-draw').then(() => {
      const map = mapRef.current;
      if (!map) return;

      // Step 1: Add Feature Group to store drawn items
      const featureGroup = new L.FeatureGroup();
      map.addLayer(featureGroup);
      drawnItemsRef.current = featureGroup;

      // Step 2: Add Draw Control
      const drawControl = new L.Control.Draw({
        draw: {
          polygon: true,
          polyline: false,
          rectangle: false,
          circle: false,
          marker: false,
          circlemarker: false,
        },
        edit: {
          featureGroup: featureGroup,
        },
      }as any);

      map.addControl(drawControl); // ✅ Show the toolbar

      // Step 3: Listen for draw:created
      map.on(L.Draw.Event.CREATED, (event: any) => {
        const layer = event.layer;

        if (layer instanceof L.Polygon) {
          const latlngs = layer.getLatLngs()[0] as L.LatLng[];

          console.log("Polygon Coordinates:", latlngs);

          const lats = latlngs.map(p => p.lat);
          const lngs = latlngs.map(p => p.lng);

          const minLat = Math.min(...lats);
          const maxLat = Math.max(...lats);
          const minLng = Math.min(...lngs);
          const maxLng = Math.max(...lngs);

          const centerLat = (minLat + maxLat) / 2;
          const centerLng = (minLng + maxLng) / 2;

          fetch(`https://api.open-meteo.com/v1/forecast?latitude=${centerLat}&longitude=${centerLng}&hourly=temperature_2m`)
            .then(res => res.json())
            .then(data => {
  console.log("Weather Data:", data);

  const temps = data.hourly.temperature_2m.slice(0, 5);
  const times = data.hourly.time.slice(0, 5);

  let popupContent = `<b>Weather Forecast</b><br/>`;
  for (let i = 0; i < temps.length; i++) {
    popupContent += `${times[i].slice(11, 16)} → ${temps[i]}°C<br/>`;
  }

  layer.bindPopup(popupContent).openPopup(); // <-- popup added here
})

            .catch(err => console.error("API Error:", err));
        }

        featureGroup.addLayer(layer); // Add layer to map
      });
    });
  }, [isMounted]);

  if (!isMounted) return null;

  return (
    <MapContainer
      center={[20.5937, 78.9629]} // India center
      zoom={5}
      style={{ height: '90vh', width: '100%' }}
      ref={(mapInstance) => {
        if (mapInstance && !mapRef.current) {
          mapRef.current = mapInstance;
        }
      }}
    >
      <TileLayer
  attribution='&copy; <a href="https://carto.com/">CARTO</a>'
  url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
/>

    </MapContainer>
  );
}
