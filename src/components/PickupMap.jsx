import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { pickupPoints } from '../data/mockProducts';

// Иконка маркера (иначе в Vite бывает «битая» картинка)
const markerIcon = new L.Icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
});

export default function PickupMap({ onSelect, selectedId }) {
    const center = [55.7558, 37.6173]; // Москва

    return (
        <div style={{ height: 360, width: '100%', borderRadius: 8, overflow: 'hidden' }}>
            <MapContainer center={center} zoom={12} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                    attribution='&copy; OpenStreetMap'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {pickupPoints.map((p) => (
                    <Marker
                        key={p.id}
                        position={[p.lat, p.lon]}
                        icon={markerIcon}
                        eventHandlers={{
                            click: () => onSelect?.(p),
                        }}
                    >
                        <Popup>
                            <strong>{p.name}</strong>
                            <br />
                            {p.address}
                            <br />
                            {p.working_hours}
                            {p.type && (
                                <>
                                    <br />
                                    <em>{p.type}</em>
                                </>
                            )}
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
}