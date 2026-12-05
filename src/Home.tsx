import { ArrowUpRight, History, MapPin, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router';
import { Masthead } from './components';
import { restaurant } from './restaurants';
import { katzName, katzStorefront } from './katz-data';
import { loadVenueSearch, venueProfilePath, type VenueSearchEntry } from './venue-data';
import './home.css';

const featured = {
  name: restaurant.name,
  area: 'Greenpoint',
  photo: restaurant.photo.url,
  path: '/rule-of-thirds',
};

const moreRestaurants = [
  { name: katzName, area: 'Lower East Side', photo: katzStorefront, path: '/katz' },
  { name: 'IRION', area: 'Long Island City', photo: '/images/irion/dinner.webp', path: '/irion' },
  { name: 'Atomix', area: 'NoMad', photo: '/images/atomix/lounge.webp', path: '/atomix' },
];

const searchHistory = [featured, ...moreRestaurants];

function normalizeSearch(text: string) {
  return text.trim().toLowerCase().replace(/[’']/g, '');
}

export function Home() {
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [catalog, setCatalog] = useState<readonly VenueSearchEntry[] | null>(null);
  const [catalogError, setCatalogError] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const searchTerm = normalizeSearch(query);
  const matches = searchTerm && catalog ? catalog
    .filter(({ name, aliases }) => [name, ...aliases].some((label) => normalizeSearch(label).includes(searchTerm)))
    .map((venue) => ({
      name: venue.name, area: venue.neighborhood, path: venueProfilePath(venue),
    })) : searchHistory.filter(({ name }) => normalizeSearch(name).includes(searchTerm));

  useEffect(() => { document.title = 'Gather'; }, []);
  useEffect(() => {
    if (!searchOpen || catalog) return;
    let active = true;
    loadVenueSearch().then((entries) => {
      if (active) {
        setCatalog(entries);
        setCatalogError(false);
      }
    }, () => {
      if (active) setCatalogError(true);
    });
    return () => { active = false; };
  }, [searchOpen, catalog]);

  return (
    <div className="frame irion-cover gather-home">
      <Masthead step="Find a restaurant" />
      <main>
        <form
          className="home-search"
          role="search"
          aria-label="Restaurant profiles"
          onBlur={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false);
          }}
          onKeyDown={(event) => {
            if (event.key !== 'Escape' || !searchOpen) return;
            event.preventDefault();
            input.current?.focus();
            setSearchOpen(false);
          }}
          onSubmit={(event) => {
            event.preventDefault();
            if (searchOpen && matches.length === 1) results.current?.querySelector('a')?.click();
          }}
        >
          <label className="home-search-field">
            <Search aria-hidden="true" />
            <input
              ref={input}
              type="search"
              name="restaurant"
              aria-label="Find a restaurant"
              aria-controls="home-search-results"
              autoComplete="off"
              placeholder="Find a restaurant"
              value={query}
              onFocus={() => setSearchOpen(true)}
              onClick={() => setSearchOpen(true)}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
            />
          </label>
          <div className="home-search-results" id="home-search-results" hidden={!searchOpen}>
            <p role="status">{!searchTerm ? 'Search history' : matches.length ? 'Matching profiles' :
              catalogError ? 'Restaurant catalog unavailable' : !catalog ? 'Searching restaurants…' : 'No matching restaurants'}</p>
            <ul ref={results}>
              {matches.map((profile) => (
                <li key={profile.path}>
                  <Link to={profile.path} className="home-result">
                    {searchTerm ? <Search aria-hidden="true" /> : <History aria-hidden="true" />}
                    {profile.name}
                    {searchTerm && <small className="home-result-area">{profile.area}</small>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </form>

        <div className="home-intro">
          <h1>Find a table worth trying</h1>
          <p>Explore menus, signature dishes, and restaurant twins.</p>
        </div>

        <section className="cover-story home-feature" aria-labelledby="home-feature-name">
          <div className="cover-photo">
            <img src={featured.photo} alt={restaurant.photo.caption} />
            <span className="area-sticker"><MapPin aria-hidden="true" />{featured.area}</span>
          </div>
          <div className="home-feature-caption">
            <div>
              <h2 id="home-feature-name">{featured.name}</h2>
              <p>Japanese izakaya · Brooklyn</p>
            </div>
            <Link to={featured.path} className="primary home-profile-link">
              Open profile <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section className="home-more" aria-labelledby="home-more-title">
          <h2 id="home-more-title">More from Gather</h2>
          {moreRestaurants.map((profile) => (
            <Link key={profile.path} to={profile.path} className="home-other-profile">
              <img src={profile.photo} alt="" />
              <span><strong>{profile.name}</strong><small>{profile.area}</small></span>
              <ArrowUpRight aria-hidden="true" />
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}
