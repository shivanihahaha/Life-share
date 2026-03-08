import { useEffect, useState, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Phone, Clock, MapPin } from 'lucide-react';

// ─── Fix Leaflet's broken default icon paths in Vite ─────────────────────────
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
});

// ─── Types ────────────────────────────────────────────────────────────────────
export interface MapCenter {
    id: string;
    name: string;
    address: string;
    phone: string;
    hours: string;
    availability: string;
    latitude: number;
    longitude: number;
}

interface MapViewProps {
    centers: MapCenter[];
    selectedId?: string | null;
    onSelectCenter?: (id: string | null) => void;
}

// ─── Availability pin colours ─────────────────────────────────────────────────
const pinColor = (level: string) =>
    level === 'High' ? '#16a34a' : level === 'Medium' ? '#ca8a04' : '#dc2626';

const createColoredIcon = (color: string, selected: boolean) =>
    L.divIcon({
        className: '',
        html: `
      <svg width="${selected ? 36 : 28}" height="${selected ? 44 : 34}" viewBox="0 0 28 34"
           style="filter:drop-shadow(0 2px 4px rgba(0,0,0,0.4));transition:all .15s">
        <path d="M14 0C6.27 0 0 6.27 0 14c0 9.62 14 34 14 34s14-24.38 14-20C28 6.27 21.73 0 14 0z"
              fill="${color}"/>
        <circle cx="14" cy="13" r="6" fill="white" opacity="0.9"/>
      </svg>`,
        iconSize: [selected ? 36 : 28, selected ? 44 : 34],
        iconAnchor: [selected ? 18 : 14, selected ? 44 : 34],
        popupAnchor: [0, -34],
    });

// ─── Pan-to-selected controller ───────────────────────────────────────────────
const MapController = ({
    centers,
    selectedId,
}: {
    centers: MapCenter[];
    selectedId?: string | null;
}) => {
    const map = useMap();
    useEffect(() => {
        if (!selectedId) return;
        const c = centers.find((x) => x.id === selectedId);
        if (c) map.flyTo([c.latitude, c.longitude], 15, { duration: 0.8 });
    }, [map, selectedId, centers]);
    return null;
};

// ─── User location dot ────────────────────────────────────────────────────────
const userDot = L.divIcon({
    className: '',
    html: `<div style="width:14px;height:14px;background:#3b82f6;border:3px solid white;
                border-radius:50%;box-shadow:0 0 0 4px rgba(59,130,246,0.3)"></div>`,
    iconSize: [14, 14],
    iconAnchor: [7, 7],
});

// ─── Main MapView component ───────────────────────────────────────────────────
const MapView = ({ centers, selectedId, onSelectCenter }: MapViewProps) => {
    const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
    const markerRefs = useRef<Record<string, L.Marker>>({});

    // Request user GPS
    const requestLocation = useCallback(() => {
        if (!navigator.geolocation) return;
        navigator.geolocation.getCurrentPosition(
            (pos) => setUserLocation([pos.coords.latitude, pos.coords.longitude]),
            () => { /* silently ignore */ }
        );
    }, []);

    useEffect(() => { requestLocation(); }, [requestLocation]);

    // Open the popup when a card selects a center
    useEffect(() => {
        if (!selectedId) return;
        const marker = markerRefs.current[selectedId];
        if (marker) marker.openPopup();
    }, [selectedId]);

    const defaultCenter: [number, number] =
        centers.length > 0
            ? [centers[0].latitude, centers[0].longitude]
            : [20.5937, 78.9629]; // centre of India

    return (
        <MapContainer
            center={userLocation ?? defaultCenter}
            zoom={userLocation ? 12 : 5}
            style={{ width: '100%', height: '100%', borderRadius: '12px', zIndex: 0 }}
            scrollWheelZoom
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <MapController centers={centers} selectedId={selectedId} />

            {/* Donation center markers */}
            {centers.map((center) => (
                <Marker
                    key={center.id}
                    position={[center.latitude, center.longitude]}
                    icon={createColoredIcon(pinColor(center.availability), center.id === selectedId)}
                    ref={(ref) => {
                        if (ref) markerRefs.current[center.id] = ref;
                    }}
                    eventHandlers={{
                        click: () => onSelectCenter?.(center.id === selectedId ? null : center.id),
                    }}
                >
                    <Popup minWidth={220}>
                        <div className="p-1">
                            <div className="flex items-center gap-2 mb-2">
                                <h3 className="font-bold text-gray-900 text-sm leading-tight">{center.name}</h3>
                                <span
                                    className="text-xs px-1.5 py-0.5 rounded font-medium"
                                    style={{
                                        background:
                                            center.availability === 'High' ? '#dcfce7' :
                                                center.availability === 'Medium' ? '#fef9c3' : '#fee2e2',
                                        color:
                                            center.availability === 'High' ? '#166534' :
                                                center.availability === 'Medium' ? '#854d0e' : '#991b1b',
                                    }}
                                >
                                    {center.availability}
                                </span>
                            </div>
                            <div className="space-y-1 text-xs text-gray-600">
                                <div className="flex gap-1.5 items-start">
                                    <MapPin size={12} className="text-red-500 mt-0.5 shrink-0" />
                                    <span>{center.address}</span>
                                </div>
                                <div className="flex gap-1.5 items-center">
                                    <Phone size={12} className="text-red-500 shrink-0" />
                                    <a href={`tel:${center.phone}`} className="hover:underline">{center.phone}</a>
                                </div>
                                <div className="flex gap-1.5 items-center">
                                    <Clock size={12} className="text-red-500 shrink-0" />
                                    <span>{center.hours}</span>
                                </div>
                            </div>
                            <button
                                className="mt-3 w-full text-xs bg-red-600 text-white py-1.5 rounded hover:bg-red-700 transition-colors"
                                onClick={() =>
                                    window.open(`https://maps.google.com/?q=${encodeURIComponent(center.address)}`)
                                }
                            >
                                Get Directions ↗
                            </button>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {/* User location */}
            {userLocation && (
                <Marker position={userLocation} icon={userDot}>
                    <Popup><span className="text-xs font-medium">Your location</span></Popup>
                </Marker>
            )}
        </MapContainer>
    );
};

export default MapView;
