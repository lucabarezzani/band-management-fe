import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

// Fix dell'icona di default che con Vite non viene trovata
const markerIcon = L.icon({
  iconUrl, iconRetinaUrl, shadowUrl,
  iconSize: [25, 41], iconAnchor: [12, 41],
});

const DEFAULT_CENTER = [44.8378, 11.6199]; // Ferrara: cambialo col vostro paese

// Legge il clic sulla mappa e restituisce le coordinate
function ClickHandler({ onChange }) {
  useMapEvents({
    click: (e) => onChange({
      latitude: Number(e.latlng.lat.toFixed(6)),
      longitude: Number(e.latlng.lng.toFixed(6)),
    }),
  });
  return null;
}

// Ricentra la mappa quando cambiano le coordinate
function Recenter({ lat, lng }) {
  const map = useMap();
  useEffect(() => {
    if (lat != null && lng != null) map.setView([lat, lng], map.getZoom());
  }, [map, lat, lng]);
  return null;
}

function LocationPicker({ latitude, longitude, onChange, height = 300 }) {
  const hasPoint = latitude != null && longitude != null && latitude !== '' && longitude !== '';
  const position = hasPoint ? [Number(latitude), Number(longitude)] : null;

  return (
    <>
      <MapContainer
        center={position ?? DEFAULT_CENTER}
        zoom={13}
        style={{ height, width: '100%' }}
        className="rounded border"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onChange={onChange} />
        {position && <Marker position={position} icon={markerIcon} />}
        <Recenter lat={latitude} lon={longitude} />
      </MapContainer>
      <small className="text-muted">
        {hasPoint
          ? `Lat ${Number(latitude).toFixed(5)}, Lng ${Number(longitude).toFixed(5)}`
          : 'Clicca sulla mappa per scegliere il luogo'}
      </small>
    </>
  );
}

export default LocationPicker;