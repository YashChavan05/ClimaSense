import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from "react-leaflet";
import { memo, useEffect } from "react";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icons
if (typeof window !== 'undefined') {
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });
}

interface MapProps {
  lat: number;
  lng: number;
  onLocationChange: (lat: number, lng: number) => void;
}

// This sub-component handles moving the map when lat/lng props change
function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
}

function MapEvents({ onLocationChange }: { onLocationChange: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      let lng = e.latlng.lng;
      lng = ((lng + 180) % 360 + 360) % 360 - 180;
      onLocationChange(e.latlng.lat, lng);
    },
  });
  return null;
}

function MapComponent({ lat, lng, onLocationChange }: MapProps) {
  return (
    <MapContainer 
      center={[lat, lng]} 
      zoom={2} 
      scrollWheelZoom={true} 
      style={{ height: "100%", width: "100%", background: "#1a1f2e" }}
      className="z-0"
    >
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <ChangeView center={[lat, lng]} />
      <MapEvents onLocationChange={onLocationChange} />
      <Marker position={[lat, lng]} />
    </MapContainer>
  );
}

export default memo(MapComponent);
