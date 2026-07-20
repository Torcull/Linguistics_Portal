import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';

export default function MapView() {
  const [languages, setLanguages] = useState([]);
  const [view, setView] = useState('map');

  useEffect(() => {
    api.get('/languages').then(setLanguages);
  }, []);

  const withCoords = languages.filter((l) => l.latitude != null && l.longitude != null);

  return (
    <div className="map-page">
      <div className="map-page-header">
        <h1>Map of languages</h1>
        {/* Maps are poor for screen readers — list view is a required accessible fallback. */}
        <div className="view-toggle" role="group" aria-label="View mode">
          <button aria-pressed={view === 'map'} onClick={() => setView('map')}>
            Map view
          </button>
          <button aria-pressed={view === 'list'} onClick={() => setView('list')}>
            List view
          </button>
        </div>
      </div>

      {view === 'map' ? (
        <MapContainer center={[-5, -75]} zoom={4} style={{ height: '520px', width: '100%' }}>
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {withCoords.map((lang) => (
            <Marker key={lang._id} position={[lang.latitude, lang.longitude]}>
              <Popup>
                <Link to={`/languages/${lang._id}`}>{lang.name}</Link>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      ) : (
        <ul className="language-list">
          {languages.map((lang) => (
            <li key={lang._id}>
              <Link to={`/languages/${lang._id}`}>{lang.name}</Link>
              {lang.region && <span> — {lang.region}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
