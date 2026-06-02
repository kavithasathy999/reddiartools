import React from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./GlobalPresenceMap.css";

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
});

const createPinIcon = (color) =>
  L.divIcon({
    className: "",
    html: `
      <div class="gpm-pin-wrapper">
        <div class="gpm-pulse" style="background:${color}33; border-color:${color}66;"></div>
        <div class="gpm-dot" style="background:${color};"></div>
      </div>
    `,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -22],
  });

const countries = [
  {
    id: 'india',
    name: 'India',
    flag: '🇮🇳',
    city: 'Chennai (HQ)',
    address: 'No.220, MTH Road, Mannurpet, Ambattur estate, Near Bharat Petrol Bunk, Chennai - 600050',
    phone: '+91 9940384664, 044 46606205',
    email: 'contact@reddiartools.com',
    lat: 13.0901,
    lng: 80.1619,
    isHQ: true,
    color: "#e31e25"
  },
  {
    id: 'malaysia',
    name: 'Malaysia',
    flag: '🇲🇾',
    city: 'Kuala Lumpur',
    address: 'Suite 15.02, Level 15, Menara IMC, 8 Jalan Sultan Ismail, 50250 Kuala Lumpur, Malaysia',
    phone: '+60 3-2035 6888',
    email: 'malaysia.sales@reddiartools.com',
    lat: 3.1531,
    lng: 101.7084,
    isHQ: false,
    color: "#0060aa"
  },
  {
    id: 'srilanka',
    name: 'Sri Lanka',
    flag: '🇱🇰',
    city: 'Colombo',
    address: 'Level 26, East Tower, World Trade Center, Echelon Square, Colombo 00100, Sri Lanka',
    phone: '+94 11 235 6000',
    email: 'sl.support@reddiartools.com',
    lat: 6.9329,
    lng: 79.8437,
    isHQ: false,
    color: "#0060aa"
  },
  {
    id: 'singapore',
    name: 'Singapore',
    flag: '🇸🇬',
    city: 'Singapore Central',
    address: '10 Collyer Quay, #10-01 Ocean Financial Centre, Singapore 049315',
    phone: '+65 6808 6000',
    email: 'sg.office@reddiartools.com',
    lat: 1.2831,
    lng: 103.8524,
    isHQ: false,
    color: "#0060aa"
  }
];

const MAP_CENTER = [10, 90];
const MAP_ZOOM = 4;

const GlobalPresenceMap = () => {
  return (
    <div className="gpm-wrapper">
      <div className="gpm-country-row">
        {countries.map((c) => (
          <div className="gpm-country-card" key={c.name} style={{ borderTopColor: c.color }}>
            <span className="gpm-flag">{c.flag}</span>
            <h4 className="gpm-country-name">{c.name}</h4>
          </div>
        ))}
      </div>
      <div className="gpm-map-container">
        <MapContainer
          center={MAP_CENTER}
          zoom={MAP_ZOOM}
          scrollWheelZoom={false}
          zoomControl={true}
          className="gpm-leaflet-map"
          attributionControl={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
            attribution=""
          />
          {countries.map((c) => (
            <React.Fragment key={c.name}>
              {/* Pulsing circle */}
              <Circle
                center={[c.lat, c.lng]}
                radius={180000}
                pathOptions={{
                  color: c.color,
                  fillColor: c.color,
                  fillOpacity: 0.12,
                  weight: 1.5,
                  opacity: 0.5,
                }}
              />
              <Marker position={[c.lat, c.lng]} icon={createPinIcon(c.color)}>
                <Popup className="gpm-popup">
                  <div className="gpm-popup-inner">
                    <span className="gpm-popup-flag">{c.flag}</span>
                    <strong className="gpm-popup-name">{c.name}</strong>
                    <p className="gpm-popup-desc">{c.desc}</p>
                  </div>
                </Popup>
              </Marker>
            </React.Fragment>
          ))}
        </MapContainer>
        <div className="gpm-legend">
          {countries.map((c) => (
            <div className="gpm-legend-item" key={c.name}>
              <span className="gpm-legend-dot" style={{ background: c.color }}></span>
              <span>{c.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default GlobalPresenceMap;
