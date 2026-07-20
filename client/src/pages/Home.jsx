import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="home-page">
      <section className="home-banner">
        <h1>Archival Linguistics Portal</h1>
        <p>
          Cataloguing archival linguistic and related materials — beginning with South American
          languages in Peru and Ecuador. This portal describes, links to, and in some cases hosts
          archival material for researchers, students, and communities with a connection to the
          languages represented.
        </p>
      </section>
      <section className="home-links">
        <Link to="/browse" className="home-link-card">
          Browse the catalogue
        </Link>
        <Link to="/map" className="home-link-card">
          Explore the map
        </Link>
      </section>
    </div>
  );
}
