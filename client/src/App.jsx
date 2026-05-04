import { useEffect, useState } from "react";
import { Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import { loadContinents, loadCountries } from "./lib/graphql.js";

const API_LINK = "https://restcountries.com/";
const STEP = 30;

// Formatterer befolkningstal
function formatPopulation(value) {
  return new Intl.NumberFormat("en-US").format(value ?? 0);
}

// Samler lister til tekst
function listText(list) {
  return list && list.length ? list.join(", ") : "Not available";
}

// Modal med detaljer om landet
function CountryModal({ country, onClose }) {
  if (!country) return null;

  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal-card" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true">
        <button className="modal-close" type="button" onClick={onClose}>
          Close
        </button>

        {country.flag ? <img className="modal-flag" src={country.flag} alt={`${country.name} flag`} /> : null}

        <h2>{country.name}</h2>
        <p>{country.officialName}</p>

        <div className="detail-grid">
          <div>
            <span className="detail-label">Code</span>
            <strong>{country.code}</strong>
          </div>
          <div>
            <span className="detail-label">Capital</span>
            <strong>{listText(country.capital)}</strong>
          </div>
          <div>
            <span className="detail-label">Continent</span>
            <strong>{country.continent}</strong>
          </div>
          <div>
            <span className="detail-label">Population</span>
            <strong>{formatPopulation(country.population)}</strong>
          </div>
        </div>

        <div className="detail-section">
          <span className="detail-label">Languages</span>
          <p>{listText(country.languages)}</p>
        </div>

        <div className="detail-section">
          <span className="detail-label">Currencies</span>
          <p>
            {country.currencies && country.currencies.length
              ? country.currencies.map((currency) => currency.name).join(", ")
              : "Not available"}
          </p>
        </div>
      </div>
    </div>
  );
}

// Forside med søgning og lande
function HomePage({ onSelectCountry }) {
  const [search, setSearch] = useState("");
  const [countries, setCountries] = useState([]);
  const [continents, setContinents] = useState([]);
  const [visible, setVisible] = useState(STEP);
  const [loadingCountries, setLoadingCountries] = useState(true);
  const [loadingContinents, setLoadingContinents] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadContinents()
      .then((data) => setContinents(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoadingContinents(false));
  }, []);

  useEffect(() => {
    setLoadingCountries(true);
    setError("");

    loadCountries({ search })
      .then((data) => {
        setCountries(data);
        setVisible(STEP);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadingCountries(false));
  }, [search]);

  useEffect(() => {
    const onScroll = () => {
      const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 220;
      if (nearBottom) {
        setVisible((old) => Math.min(old + STEP, countries.length));
      }
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [countries.length]);

  return (
    <div className="page-stack">
      <section className="section-block">
        <h1>Countries</h1>
        <label className="search-field" htmlFor="search">
          Search by country name
          <input
            id="search"
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Type a country"
          />
        </label>
        <p className="muted-text">Showing {countries.length} countries</p>
      </section>

      <section className="section-block">
        <div className="section-heading">
          <h2>Continents</h2>
          <Link className="text-link" to="/continents">See all</Link>
        </div>

        {loadingContinents ? <p>Loading continents...</p> : null}
        {!loadingContinents ? (
          <div className="continent-strip">
            {continents.map((continent) => (
              <Link key={continent.name} className="continent-chip" to={`/continents/${encodeURIComponent(continent.name)}`}>
                {continent.name} ({continent.countryCount})
              </Link>
            ))}
          </div>
        ) : null}
      </section>

      <section className="section-block">
        <h2>Country list</h2>

        {error ? <p>{error}</p> : null}
        {loadingCountries ? <p>Loading countries...</p> : null}

        {!loadingCountries && !error && countries.length === 0 ? <p>No countries found.</p> : null}

        {!loadingCountries && !error && countries.length > 0 ? (
          <>
            <div className="country-grid">
              {countries.slice(0, visible).map((country) => (
                <button key={country.code} className="country-card" type="button" onClick={() => onSelectCountry(country)}>
                  {country.flag ? <img className="country-flag" src={country.flag} alt={`${country.name} flag`} /> : null}
                  <h3>{country.name}</h3>
                  <p>{country.continent}</p>
                  <p>Capital: {listText(country.capital)}</p>
                </button>
              ))}
            </div>
            {visible < countries.length ? <p className="muted-text">Scroll for more...</p> : null}
          </>
        ) : null}
      </section>
    </div>
  );
}

// Side med alle kontinenter
function ContinentsPage() {
  const [continents, setContinents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadContinents()
      .then((data) => setContinents(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-stack">
      <section className="section-block">
        <div className="section-heading">
          <h1>Continents</h1>
          <Link className="text-link" to="/">Back</Link>
        </div>

        {error ? <p>{error}</p> : null}
        {loading ? <p>Loading...</p> : null}

        {!loading && !error ? (
          <div className="continent-grid">
            {continents.map((continent) => (
              <Link key={continent.name} className="continent-card" to={`/continents/${encodeURIComponent(continent.name)}`}>
                <h2>{continent.name}</h2>
                <p>{continent.countryCount} countries</p>
              </Link>
            ))}
          </div>
        ) : null}
      </section>
    </div>
  );
}

// Side med lande for valgt kontinent
function ContinentPage({ onSelectCountry }) {
  const { continentName } = useParams();
  let continent = continentName ?? "";

  try {
    continent = decodeURIComponent(continentName ?? "");
  } catch {
    continent = continentName ?? "";
  }

  const [countries, setCountries] = useState([]);
  const [visible, setVisible] = useState(STEP);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");

    loadCountries({ continent })
      .then((data) => {
        setCountries(data);
        setVisible(STEP);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [continent]);

  useEffect(() => {
    const onScroll = () => {
      const nearBottom = window.innerHeight + window.scrollY >= document.body.offsetHeight - 220;
      if (nearBottom) {
        setVisible((old) => Math.min(old + STEP, countries.length));
      }
    };

    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [countries.length]);

  return (
    <div className="page-stack">
      <section className="section-block">
        <div className="section-heading">
          <h1>{continent}</h1>
          <Link className="text-link" to="/continents">Back</Link>
        </div>

        {error ? <p>{error}</p> : null}
        {loading ? <p>Loading countries...</p> : null}

        {!loading && !error && countries.length === 0 ? <p>No countries found.</p> : null}

        {!loading && !error && countries.length > 0 ? (
          <>
            <div className="country-grid">
              {countries.slice(0, visible).map((country) => (
                <button key={country.code} className="country-card" type="button" onClick={() => onSelectCountry(country)}>
                  {country.flag ? <img className="country-flag" src={country.flag} alt={`${country.name} flag`} /> : null}
                  <h3>{country.name}</h3>
                  <p>{country.continent}</p>
                  <p>Capital: {listText(country.capital)}</p>
                </button>
              ))}
            </div>
            {visible < countries.length ? <p className="muted-text">Scroll for more...</p> : null}
          </>
        ) : null}
      </section>
    </div>
  );
}

// Appens hovedlayout og routes
export default function App() {
  const [selectedCountry, setSelectedCountry] = useState(null);

  return (
    <div className="app-shell">
      <header className="site-header">
        <h1 className="app-title">Countries Project</h1>
        <nav className="site-nav">
          <Link to="/">Countries</Link>
          <Link to="/continents">Continents</Link>
        </nav>
      </header>

      <main className="site-main">
        <Routes>
          <Route path="/" element={<HomePage onSelectCountry={setSelectedCountry} />} />
          <Route path="/continents" element={<ContinentsPage />} />
          <Route path="/continents/:continentName" element={<ContinentPage onSelectCountry={setSelectedCountry} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      <footer className="site-footer">
        <p>Made by Jakob</p>
        <a href={API_LINK} target="_blank" rel="noreferrer">REST Countries API</a>
      </footer>

      <CountryModal country={selectedCountry} onClose={() => setSelectedCountry(null)} />
    </div>
  );
}
