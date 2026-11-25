import { useEffect, useMemo, useState } from "react";

type Screen =
  | "home"
  | "results"
  | "details"
  | "slots"
  | "payment"
  | "confirmation"
  | "bookings"
  | "login"
  | "admin";

type Lot = {
  name: string;
  area: string;
  distance: string;
  rating: string;
  slots: number;
  image: string;
  covered: boolean;
  ev: boolean;
};

const photos = [
  "https://images.unsplash.com/photo-1571321871881-529118c9d005?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1655565878596-f909f7862e58?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1755436123319-0c58f586319a?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1662903260958-43ba731d8a7c?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1661592409266-609fbaba5421?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1645685247258-6b56e9e469ed?auto=format&fit=crop&w=1200&q=82",
];

const lots: Lot[] = [
  {
    name: "Phoenix Marketcity",
    area: "Whitefield Main Road",
    distance: "1.2 km",
    rating: "4.8",
    slots: 42,
    image: photos[0],
    covered: true,
    ev: true,
  },
  {
    name: "Kempegowda Airport T1",
    area: "Devanahalli",
    distance: "3.8 km",
    rating: "4.7",
    slots: 68,
    image: photos[1],
    covered: true,
    ev: true,
  },
  {
    name: "MG Road Metro Parking",
    area: "Mahatma Gandhi Road",
    distance: "0.6 km",
    rating: "4.6",
    slots: 19,
    image: photos[2],
    covered: false,
    ev: false,
  },
  {
    name: "Manipal Hospital",
    area: "Old Airport Road",
    distance: "2.1 km",
    rating: "4.5",
    slots: 27,
    image: photos[3],
    covered: true,
    ev: true,
  },
  {
    name: "Orion Mall",
    area: "Rajajinagar",
    distance: "4.2 km",
    rating: "4.8",
    slots: 53,
    image: photos[4],
    covered: true,
    ev: true,
  },
  {
    name: "Indiranagar Street Parking",
    area: "100 Feet Road",
    distance: "0.9 km",
    rating: "4.3",
    slots: 12,
    image: photos[5],
    covered: false,
    ev: false,
  },
];

const bookings = [
  {
    id: "PKG-742891",
    lot: "Phoenix Marketcity",
    slot: "B12",
    date: "24 Jun, 2025",
    time: "10:00 AM – 1:00 PM",
    status: "Confirmed",
    tx: "TXN8421913",
  },
  {
    id: "PKG-629145",
    lot: "MG Road Metro Parking",
    slot: "A08",
    date: "18 Jun, 2025",
    time: "2:00 PM – 5:00 PM",
    status: "Completed",
    tx: "TXN7712408",
  },
  {
    id: "PKG-510284",
    lot: "Orion Mall",
    slot: "C17",
    date: "08 Jun, 2025",
    time: "5:00 PM – 8:00 PM",
    status: "Cancelled",
    tx: "TXN6209411",
  },
  {
    id: "PKG-492014",
    lot: "Manipal Hospital",
    slot: "A21",
    date: "01 Jun, 2025",
    time: "9:00 AM – 11:00 AM",
    status: "Completed",
    tx: "TXN5927401",
  },
  {
    id: "PKG-382942",
    lot: "Kempegowda Airport T1",
    slot: "B05",
    date: "21 May, 2025",
    time: "6:00 AM – 2:00 PM",
    status: "Completed",
    tx: "TXN4890127",
  },
  {
    id: "PKG-291057",
    lot: "Indiranagar Street Parking",
    slot: "A03",
    date: "14 May, 2025",
    time: "7:00 PM – 9:00 PM",
    status: "Cancelled",
    tx: "TXN3910284",
  },
  {
    id: "PKG-187429",
    lot: "Phoenix Marketcity",
    slot: "C08",
    date: "02 May, 2025",
    time: "11:00 AM – 3:00 PM",
    status: "Completed",
    tx: "TXN2821075",
  },
  {
    id: "PKG-091284",
    lot: "Orion Mall",
    slot: "B18",
    date: "26 Apr, 2025",
    time: "1:00 PM – 4:00 PM",
    status: "Completed",
    tx: "TXN1284092",
  },
  {
    id: "PKG-081924",
    lot: "MG Road Metro Parking",
    slot: "A11",
    date: "18 Apr, 2025",
    time: "8:00 AM – 10:00 AM",
    status: "Cancelled",
    tx: "TXN0918274",
  },
  {
    id: "PKG-071298",
    lot: "Manipal Hospital",
    slot: "C04",
    date: "05 Apr, 2025",
    time: "4:00 PM – 7:00 PM",
    status: "Completed",
    tx: "TXN0819240",
  },
];

const iconPaths: Record<string, React.ReactNode> = {
  pin: (
    <>
      <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  calendar: (
    <>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M16 3v4M8 3v4M3 10h18" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  car: (
    <>
      <path d="m5 11 2-5h10l2 5M3 14h18v5H3zM6 19v2M18 19v2" />
      <circle cx="7" cy="15" r="1" />
      <circle cx="17" cy="15" r="1" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m16 16 5 5" />
    </>
  ),
  star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z" />,
  shield: <path d="M12 3 5 6v5c0 4.6 2.9 8 7 10 4.1-2 7-5.4 7-10V6l-7-3Z" />,
  bolt: <path d="m13 2-7 12h6l-1 8 7-12h-6l1-8Z" />,
  camera: (
    <>
      <rect x="3" y="6" width="18" height="14" rx="2" />
      <path d="m8 6 1.5-3h5L16 6" />
      <circle cx="12" cy="13" r="3" />
    </>
  ),
  arrow: (
    <>
      <path d="M5 12h14M14 7l5 5-5 5" />
    </>
  ),
  check: <path d="m5 12 4 4L19 6" />,
  menu: (
    <>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </>
  ),
  x: (
    <>
      <path d="m6 6 12 12M18 6 6 18" />
    </>
  ),
  ticket: <path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Z" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  filter: (
    <>
      <path d="M4 6h16M7 12h10M10 18h4" />
    </>
  ),
  map: (
    <>
      <path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z" />
      <path d="M9 3v15M15 6v15" />
    </>
  ),
  card: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="M3 10h18" />
    </>
  ),
  phone: <path d="M7 3h3l1 5-2 1c1 3 3 5 6 6l1-2 5 1v3c0 2-2 4-4 4A14 14 0 0 1 3 7c0-2 2-4 4-4Z" />,
  download: (
    <>
      <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
    </>
  ),
  nav: (
    <>
      <path d="m12 21 8-18-18 8 8 3 2 7Z" />
    </>
  ),
  plus: (
    <>
      <path d="M12 5v14M5 12h14" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14" />
    </>
  ),
  user: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
  home: (
    <>
      <path d="m3 11 9-8 9 8" />
      <path d="M5 10v11h14V10M9 21v-7h6v7" />
    </>
  ),
  chart: (
    <>
      <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  logout: (
    <>
      <path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10" />
    </>
  ),
};

function Icon({
  name,
  size = 20,
  className = "",
}: {
  name: string;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {iconPaths[name]}
    </svg>
  );
}

function Button({
  children,
  onClick,
  variant = "primary",
  className = "",
  disabled = false,
  type = "button",
}: React.PropsWithChildren<{
  onClick?: () => void;
  variant?: "primary" | "outline" | "ghost" | "danger";
  className?: string;
  disabled?: boolean;
  type?: "button" | "submit";
}>) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`btn btn-${variant} ${className}`}
    >
      {children}
    </button>
  );
}

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="logo" aria-label="ParkEasy home">
      <span className="logo-mark">
        <Icon name="car" size={19} />
      </span>
      <span>
        Park<span>Easy</span>
      </span>
    </button>
  );
}

function Header({ go }: { go: (s: Screen) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="header">
      <div className="container header-inner">
        <Logo onClick={() => go("home")} />
        <nav className={open ? "nav open" : "nav"}>
          <button
            onClick={() => {
              go("bookings");
              setOpen(false);
            }}
          >
            <Icon name="ticket" size={18} /> My Bookings
          </button>
          <Button
            variant="outline"
            onClick={() => {
              go("login");
              setOpen(false);
            }}
          >
            <Icon name="user" size={17} /> Login
          </Button>
        </nav>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          <Icon name={open ? "x" : "menu"} />
        </button>
      </div>
    </header>
  );
}

function SearchBox({ onSearch, compact = false }: { onSearch: () => void; compact?: boolean }) {
  const [vehicle, setVehicle] = useState("Car");
  return (
    <div className={`search-box ${compact ? "compact" : ""}`}>
      <label>
        <span>Location</span>
        <div>
          <Icon name="pin" />
          <input defaultValue="Bengaluru" aria-label="Location" />
        </div>
      </label>
      <label>
        <span>Date</span>
        <div>
          <Icon name="calendar" />
          <input type="date" defaultValue="2025-06-24" aria-label="Date" />
        </div>
      </label>
      <label>
        <span>Entry</span>
        <div>
          <Icon name="clock" />
          <input type="time" defaultValue="10:00" aria-label="Entry time" />
        </div>
      </label>
      <label>
        <span>Exit</span>
        <div>
          <Icon name="clock" />
          <input type="time" defaultValue="13:00" aria-label="Exit time" />
        </div>
      </label>
      {!compact && (
        <label>
          <span>Vehicle</span>
          <div>
            <Icon name="car" />
            <select
              value={vehicle}
              onChange={(e) => setVehicle(e.target.value)}
              aria-label="Vehicle type"
            >
              <option>Bike</option>
              <option>Car</option>
              <option>SUV</option>
              <option>EV</option>
            </select>
          </div>
        </label>
      )}
      <Button onClick={onSearch}>
        <Icon name="search" size={19} /> Find Parking
      </Button>
    </div>
  );
}

function LotCard({
  lot,
  onClick,
  horizontal = false,
}: {
  lot: Lot;
  onClick: () => void;
  horizontal?: boolean;
}) {
  return (
    <article className={`lot-card ${horizontal ? "horizontal" : ""}`}>
      <div className="lot-image">
        <img src={lot.image} alt={`${lot.name} parking`} />
        <span className="rating">
          <Icon name="star" size={13} />
          {lot.rating}
        </span>
        {lot.covered && <span className="covered">Covered</span>}
      </div>
      <div className="lot-body">
        <div>
          <h3>{lot.name}</h3>
          <p>
            <Icon name="pin" size={15} />
            {lot.area} · {lot.distance}
          </p>
        </div>
        <div className="amenity-row">
          <span>
            <Icon name="shield" size={14} /> CCTV
          </span>
          {lot.ev && (
            <span>
              <Icon name="bolt" size={14} /> EV charging
            </span>
          )}
        </div>
        <div className="lot-bottom">
          <div>
            <strong>₹40</strong>
            <span>/hr</span>
            <small>{lot.slots} slots left</small>
          </div>
          <Button onClick={onClick}>
            Book Now <Icon name="arrow" size={17} />
          </Button>
        </div>
      </div>
    </article>
  );
}

function Home({ go }: { go: (s: Screen) => void }) {
  return (
    <>
      <Header go={go} />
      <main>
        <section className="hero">
          <div className="hero-orb orb-one" />
          <div className="hero-orb orb-two" />
          <div className="container hero-copy">
            <span className="eyebrow">
              <span /> Smart parking across Bengaluru
            </span>
            <h1>
              Park smarter.
              <br />
              <em>Go further.</em>
            </h1>
            <p>
              Find and reserve secure parking spots in seconds. No circling, no stress, no
              surprises.
            </p>
            <SearchBox onSearch={() => go("results")} />
            <div className="hero-trust">
              <div className="avatars">
                <span>A</span>
                <span>R</span>
                <span>S</span>
              </div>
              <strong>10,000+ happy drivers</strong>
              <span>·</span>
              <span className="stars">★★★★★</span>
              <span>4.8 average</span>
            </div>
          </div>
        </section>
        <section className="section container">
          <div className="section-head">
            <div>
              <span className="kicker">Top picks near you</span>
              <h2>Popular parking lots</h2>
            </div>
            <button onClick={() => go("results")}>
              View all <Icon name="arrow" size={18} />
            </button>
          </div>
          <div className="lot-grid">
            {lots.slice(0, 3).map((l) => (
              <LotCard key={l.name} lot={l} onClick={() => go("details")} />
            ))}
          </div>
        </section>
        <section className="how">
          <div className="container">
            <div className="center-head">
              <span className="kicker">Simple & seamless</span>
              <h2>From search to parked in 3 steps</h2>
              <p>Your guaranteed spot is only a few taps away.</p>
            </div>
            <div className="steps">
              {[
                [
                  "search",
                  "01",
                  "Find your spot",
                  "Search parking by location, date and vehicle type.",
                ],
                [
                  "grid",
                  "02",
                  "Choose your slot",
                  "Pick the perfect space from our live visual map.",
                ],
                ["ticket", "03", "Park & go", "Pay securely and show your e-ticket at entry."],
              ].map(([icon, num, title, text], i) => (
                <div className="step" key={title}>
                  <div className="step-icon">
                    <Icon name={icon} size={28} />
                    <span>{num}</span>
                  </div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  {i < 2 && <div className="step-line" />}
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer go={go} />
    </>
  );
}

function Footer({ go }: { go: (s: Screen) => void }) {
  return (
    <footer>
      <div className="container footer-grid">
        <div>
          <Logo onClick={() => go("home")} />
          <p>Making city parking effortless, reliable and stress-free.</p>
        </div>
        <div>
          <h4>Explore</h4>
          <button onClick={() => go("results")}>Find parking</button>
          <button onClick={() => go("bookings")}>My bookings</button>
        </div>
        <div>
          <h4>Company</h4>
          <button>About us</button>
          <button onClick={() => go("admin")}>Partner dashboard</button>
        </div>
        <div>
          <h4>Support</h4>
          <button>Help center</button>
          <button>Contact us</button>
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© 2025 ParkEasy. All rights reserved.</span>
        <span>Made for better city journeys</span>
      </div>
    </footer>
  );
}

function Results({ go }: { go: (s: Screen) => void }) {
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [map, setMap] = useState(false);
  const [sort, setSort] = useState("Recommended");
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 650);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <Header go={go} />
      <div className="sub-search">
        <div className="container">
          <SearchBox
            compact
            onSearch={() => {
              setLoading(true);
              setTimeout(() => setLoading(false), 600);
            }}
          />
        </div>
      </div>
      <main className="container results-page">
        <div className="results-title">
          <div>
            <span className="kicker">Bengaluru · 24 June</span>
            <h1>Parking near you</h1>
            <p>{lots.length} parking lots available from 10:00 AM to 1:00 PM</p>
          </div>
          <div className="results-actions">
            <Button variant="outline" className="filter-mobile" onClick={() => setFilterOpen(true)}>
              <Icon name="filter" /> Filters
            </Button>
            <Button variant={map ? "primary" : "outline"} onClick={() => setMap(!map)}>
              <Icon name="map" /> {map ? "List view" : "Map view"}
            </Button>
          </div>
        </div>
        <div className="results-layout">
          <Filters open={filterOpen} close={() => setFilterOpen(false)} />
          <section className="result-list">
            <div className="sort-row">
              <span>
                Showing <strong>6 results</strong>
              </span>
              <label>
                Sort by{" "}
                <select value={sort} onChange={(e) => setSort(e.target.value)}>
                  <option>Recommended</option>
                  <option>Price: low to high</option>
                  <option>Distance</option>
                  <option>Rating</option>
                </select>
              </label>
            </div>
            {map ? (
              <MapMock
                onChoose={() => {
                  setMap(false);
                  go("details");
                }}
              />
            ) : loading ? (
              [1, 2, 3].map((i) => (
                <div className="skeleton-card" key={i}>
                  <span />
                  <div>
                    <i />
                    <i />
                    <i />
                  </div>
                </div>
              ))
            ) : (
              lots.map((l) => (
                <LotCard key={l.name} lot={l} horizontal onClick={() => go("details")} />
              ))
            )}
          </section>
        </div>
      </main>
    </>
  );
}

function Filters({ open, close }: { open: boolean; close: () => void }) {
  return (
    <aside className={`filters ${open ? "open" : ""}`}>
      <div className="filter-head">
        <h3>Filters</h3>
        <button onClick={close}>
          <Icon name="x" />
        </button>
      </div>
      <div className="filter-section">
        <h4>Price per hour</h4>
        <input type="range" min="20" max="100" defaultValue="60" />
        <div className="range-label">
          <span>₹20</span>
          <span>₹100+</span>
        </div>
      </div>
      <div className="filter-section">
        <h4>Amenities</h4>
        {["Covered parking", "EV charging", "CCTV security"].map((x, i) => (
          <label className="check-row" key={x}>
            <input type="checkbox" defaultChecked={i === 2} />
            <span>{x}</span>
          </label>
        ))}
      </div>
      <div className="filter-section">
        <h4>Distance</h4>
        {["Under 1 km", "1 – 3 km", "3 – 5 km"].map((x, i) => (
          <label className="radio-row" key={x}>
            <input name="distance" type="radio" defaultChecked={i === 1} />
            <span>{x}</span>
          </label>
        ))}
      </div>
      <Button className="apply-filter" onClick={close}>
        Apply filters
      </Button>
    </aside>
  );
}

function MapMock({ onChoose }: { onChoose: () => void }) {
  return (
    <div className="map-mock">
      <div className="road r1" />
      <div className="road r2" />
      <div className="road r3" />
      {[
        [22, 20],
        [55, 28],
        [73, 55],
        [34, 69],
        [83, 80],
        [15, 50],
      ].map((p, i) => (
        <button key={i} style={{ left: `${p[0]}%`, top: `${p[1]}%` }} onClick={onChoose}>
          ₹40
        </button>
      ))}
      <div className="map-label l1">MG ROAD</div>
      <div className="map-label l2">INDIRANAGAR</div>
    </div>
  );
}

function Details({ go }: { go: (s: Screen) => void }) {
  const [floor, setFloor] = useState("Ground Floor");
  return (
    <>
      <Header go={go} />
      <main className="container detail-page">
        <button className="back-link" onClick={() => go("results")}>
          ← Back to results
        </button>
        <div className="gallery">
          <img className="gallery-main" src={photos[0]} alt="Phoenix Marketcity parking" />
          <img src={photos[2]} alt="Parking entry" />
          <img src={photos[3]} alt="Covered parking" />
          <button>
            <Icon name="camera" /> View all photos
          </button>
        </div>
        <div className="detail-layout">
          <section>
            <div className="detail-heading">
              <div>
                <div className="badge-row">
                  <span className="open-badge">Open 24 hours</span>
                  <span className="rating">
                    <Icon name="star" size={13} />
                    4.8 · 426 reviews
                  </span>
                </div>
                <h1>Phoenix Marketcity</h1>
                <p>
                  <Icon name="pin" size={17} /> Whitefield Main Road, Mahadevapura, Bengaluru · 1.2
                  km
                </p>
              </div>
            </div>
            <div className="detail-block">
              <h2>Amenities</h2>
              <div className="amenities">
                {[
                  ["shield", "24/7 security"],
                  ["camera", "CCTV"],
                  ["bolt", "EV charging"],
                  ["car", "Covered"],
                  ["ticket", "FASTag entry"],
                  ["user", "Attendant"],
                ].map(([i, t]) => (
                  <div key={t}>
                    <Icon name={i} />
                    <span>{t}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="detail-block">
              <h2>Pricing</h2>
              <div className="pricing-table">
                <div>
                  <span>Vehicle</span>
                  <span>Hourly</span>
                  <span>Daily max</span>
                </div>
                {[
                  ["Bike", "₹20", "₹180"],
                  ["Car / SUV", "₹40", "₹350"],
                  ["EV", "₹40", "₹350"],
                ].map((r) => (
                  <div key={r[0]}>
                    {r.map((v) => (
                      <span key={v}>{v}</span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="detail-block">
              <div className="block-head">
                <h2>What drivers say</h2>
                <span>
                  4.8 <Icon name="star" size={15} />
                </span>
              </div>
              <div className="review">
                <div className="review-avatar">AK</div>
                <div>
                  <strong>Arjun K.</strong>
                  <span>★★★★★</span>
                  <p>
                    Easy to find, spacious bays and a very smooth entry. The location pin was spot
                    on.
                  </p>
                </div>
              </div>
            </div>
          </section>
          <aside className="booking-panel">
            <span className="kicker">Reserve your space</span>
            <h2>
              ₹40 <small>/ hour</small>
            </h2>
            <div className="booking-times">
              <div>
                <Icon name="calendar" />
                <span>Tue, 24 June</span>
              </div>
              <div>
                <Icon name="clock" />
                <span>10:00 AM – 1:00 PM</span>
              </div>
              <div>
                <Icon name="car" />
                <span>Car</span>
              </div>
            </div>
            <label>Choose floor</label>
            <div className="floor-tabs">
              {["Ground Floor", "Level 1", "Level 2"].map((x) => (
                <button className={floor === x ? "active" : ""} onClick={() => setFloor(x)} key={x}>
                  {x}
                </button>
              ))}
            </div>
            <div className="available-callout">
              <span>
                <Icon name="check" />
              </span>
              <div>
                <strong>42 slots available</strong>
                <small>Free cancellation up to 1 hour before</small>
              </div>
            </div>
            <Button className="full" onClick={() => go("slots")}>
              Select a slot <Icon name="arrow" />
            </Button>
            <p className="safe-note">
              <Icon name="shield" size={15} /> Secure booking. No payment yet.
            </p>
          </aside>
        </div>
      </main>
    </>
  );
}

const slotStates: Record<string, string> = {
  A2: "booked",
  A5: "ev",
  A8: "disabled",
  A10: "booked",
  B1: "booked",
  B4: "ev",
  B7: "booked",
  B9: "disabled",
  C3: "booked",
  C6: "ev",
  C8: "booked",
  C10: "disabled",
};

function Slots({ go }: { go: (s: Screen) => void }) {
  const [selected, setSelected] = useState("B12");
  const [floor, setFloor] = useState("Ground");
  return (
    <>
      <Header go={go} />
      <main className="slot-page">
        <div className="container">
          <div className="slot-head">
            <div>
              <button className="back-link" onClick={() => go("details")}>
                ← Back to lot details
              </button>
              <h1>Choose your parking slot</h1>
              <p>Phoenix Marketcity · Tue, 24 Jun · 10:00 AM – 1:00 PM</p>
            </div>
            <div className="floor-select">
              {["Ground", "Level 1", "Level 2"].map((f) => (
                <button className={floor === f ? "active" : ""} onClick={() => setFloor(f)} key={f}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          <div className="legend">
            {[
              ["available", "Available"],
              ["booked", "Booked"],
              ["selected", "Selected"],
              ["disabled", "Disabled"],
              ["ev", "EV charging"],
            ].map(([c, t]) => (
              <span key={c}>
                <i className={c}>{c === "ev" && <Icon name="bolt" size={12} />}</i>
                {t}
              </span>
            ))}
          </div>
          <div className="parking-map">
            <div className="map-top">
              <span className="entry">
                ENTRY <Icon name="arrow" size={16} />
              </span>
              <span>GROUND FLOOR · ZONE A</span>
              <span className="exit">
                EXIT <Icon name="arrow" size={16} />
              </span>
            </div>
            <div className="parking-lane-label">
              DRIVEWAY <span>→</span>
            </div>
            {["A", "B", "C"].map((row, ri) => (
              <div className="slot-row-wrap" key={row}>
                <span className="row-label">{row}</span>
                <div className="slot-row">
                  {Array.from({ length: 12 }, (_, i) => `${row}${i + 1}`).map((id) => {
                    const state = selected === id ? "selected" : slotStates[id] || "available";
                    return (
                      <button
                        disabled={["booked", "disabled"].includes(state)}
                        onClick={() => setSelected(id)}
                        className={`parking-slot ${state}`}
                        key={id}
                      >
                        <span>{state === "ev" && <Icon name="bolt" size={14} />}</span>
                        <strong>{id}</strong>
                        <small>{ri === 2 && i === 0 ? "♿" : "CAR"}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
            <div className="parking-lane-label bottom">
              DRIVEWAY <span>←</span>
            </div>
          </div>
        </div>
        <div className="slot-summary">
          <div className="container slot-summary-inner">
            <div>
              <span>
                Selected slot<strong>{selected}</strong>
              </span>
              <span>
                Time<strong>10:00 AM – 1:00 PM</strong>
              </span>
              <span>
                Duration<strong>3 hours</strong>
              </span>
              <span>
                Total<strong>₹141</strong>
              </span>
            </div>
            <Button onClick={() => go("payment")}>
              Proceed to pay <Icon name="arrow" />
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}

function Payment({ go, toast }: { go: (s: Screen) => void; toast: (m: string) => void }) {
  const [method, setMethod] = useState("UPI");
  const [promo, setPromo] = useState("");
  const [vehicle, setVehicle] = useState("");
  const [processing, setProcessing] = useState(false);
  const pay = () => {
    if (!vehicle.trim()) {
      toast("Please enter your vehicle number");
      return;
    }
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      go("confirmation");
    }, 1100);
  };
  return (
    <>
      <Header go={go} />
      <main className="container payment-page">
        <button className="back-link" onClick={() => go("slots")}>
          ← Back to slot selection
        </button>
        <div className="payment-title">
          <span className="kicker">Secure checkout</span>
          <h1>Complete your booking</h1>
          <p>
            Your slot is held for <strong>08:42</strong> minutes
          </p>
        </div>
        <div className="payment-layout">
          <section>
            <div className="pay-card">
              <h2>Vehicle details</h2>
              <label className="form-label">
                Vehicle registration number
                <input
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value.toUpperCase())}
                  placeholder="e.g. KA 01 AB 1234"
                />
              </label>
              <p className="input-hint">This helps the parking attendant identify your vehicle.</p>
            </div>
            <div className="pay-card">
              <h2>Choose payment method</h2>
              <div className="payment-methods">
                {["UPI", "Card", "NetBanking", "Wallet"].map((m) => (
                  <button
                    className={method === m ? "active" : ""}
                    onClick={() => setMethod(m)}
                    key={m}
                  >
                    <Icon name={m === "Card" ? "card" : m === "UPI" ? "phone" : "shield"} />
                    {m}
                  </button>
                ))}
              </div>
              {method === "UPI" && (
                <div className="method-panel">
                  <label className="radio-row">
                    <input type="radio" name="upi" defaultChecked />
                    <span>
                      <strong>Pay via any UPI app</strong>
                      <small>Google Pay, PhonePe, Paytm or BHIM</small>
                    </span>
                  </label>
                  <label className="form-label">
                    UPI ID
                    <div className="input-action">
                      <input placeholder="name@bank" />
                      <Button variant="outline">Verify</Button>
                    </div>
                  </label>
                </div>
              )}
              {method === "Card" && (
                <div className="method-panel card-fields">
                  <label className="form-label">
                    Card number
                    <input placeholder="0000 0000 0000 0000" />
                  </label>
                  <label className="form-label">
                    Expiry
                    <input placeholder="MM / YY" />
                  </label>
                  <label className="form-label">
                    CVV
                    <input placeholder="•••" />
                  </label>
                </div>
              )}
              {["NetBanking", "Wallet"].includes(method) && (
                <div className="method-panel empty-method">
                  <Icon name="shield" size={30} />
                  <p>
                    Select your preferred {method === "Wallet" ? "wallet" : "bank"} after
                    continuing.
                  </p>
                </div>
              )}
            </div>
          </section>
          <aside className="pay-card order-summary">
            <h2>Booking summary</h2>
            <div className="summary-lot">
              <img src={photos[0]} alt="Phoenix Marketcity" />
              <div>
                <strong>Phoenix Marketcity</strong>
                <span>Whitefield, Bengaluru</span>
                <small>Slot B12 · Ground Floor</small>
              </div>
            </div>
            <div className="summary-time">
              <div>
                <Icon name="calendar" />
                <span>Tue, 24 June 2025</span>
              </div>
              <div>
                <Icon name="clock" />
                <span>10:00 AM – 1:00 PM · 3 hrs</span>
              </div>
            </div>
            <div className="promo">
              <input
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="Promo code"
              />
              <Button
                variant="outline"
                onClick={() => toast(promo ? "Promo code applied" : "Enter a promo code first")}
              >
                Apply
              </Button>
            </div>
            <div className="price-lines">
              <p>
                <span>Parking fee</span>
                <span>₹120</span>
              </p>
              <p>
                <span>GST (18%)</span>
                <span>₹18</span>
              </p>
              <p>
                <span>Convenience fee</span>
                <span>₹3</span>
              </p>
              <p className="total">
                <span>Total payable</span>
                <span>₹141</span>
              </p>
            </div>
            <Button className="full pay-now" onClick={pay} disabled={processing}>
              {processing ? (
                <>
                  <span className="spinner" /> Processing...
                </>
              ) : (
                <>
                  Pay ₹141 securely <Icon name="shield" />
                </>
              )}
            </Button>
            <small className="secure-pay">Payments are encrypted and 100% secure</small>
          </aside>
        </div>
      </main>
    </>
  );
}

function Confirmation({ go, toast }: { go: (s: Screen) => void; toast: (m: string) => void }) {
  const [cancel, setCancel] = useState(false);
  return (
    <>
      <Header go={go} />
      <main className="confirmation-page container">
        <div className="success-mark">
          <Icon name="check" size={38} />
          <i />
          <i />
        </div>
        <span className="kicker">Booking confirmed</span>
        <h1>Your spot is ready!</h1>
        <p>We’ve sent the e-ticket to your mobile and email.</p>
        <div className="ticket">
          <div className="ticket-top">
            <Logo onClick={() => go("home")} />
            <span>ENTRY PASS</span>
          </div>
          <div className="ticket-main">
            <div className="ticket-info">
              <span className="ticket-label">PARKING AT</span>
              <h2>Phoenix Marketcity</h2>
              <p>
                <Icon name="pin" size={16} /> Whitefield, Bengaluru
              </p>
              <div className="ticket-grid">
                <div>
                  <span>DATE</span>
                  <strong>24 Jun 2025</strong>
                </div>
                <div>
                  <span>TIME</span>
                  <strong>10:00 AM – 1:00 PM</strong>
                </div>
                <div>
                  <span>SLOT</span>
                  <strong className="slot-big">B12</strong>
                </div>
                <div>
                  <span>VEHICLE</span>
                  <strong>KA 01 AB 1234</strong>
                </div>
              </div>
            </div>
            <div className="qr">
              <div>
                {Array.from({ length: 81 }, (_, i) => (
                  <i key={i} className={(i * 7 + (i % 4)) % 5 < 2 ? "dark" : ""} />
                ))}
              </div>
              <span>Scan at entry</span>
            </div>
          </div>
          <div className="ticket-bottom">
            <span>
              Booking ID <strong>PKG-742891</strong>
            </span>
            <span>
              Transaction <strong>TXN8421913</strong>
            </span>
          </div>
        </div>
        <div className="confirm-actions">
          <Button onClick={() => toast("E-ticket downloaded")}>
            <Icon name="download" /> Download
          </Button>
          <Button variant="outline" onClick={() => toast("Opening navigation…")}>
            <Icon name="nav" /> Navigate
          </Button>
          <Button variant="outline" onClick={() => toast("Extension options opened")}>
            <Icon name="plus" /> Extend
          </Button>
          <Button variant="ghost" className="cancel-link" onClick={() => setCancel(true)}>
            <Icon name="trash" /> Cancel
          </Button>
        </div>
        <button className="back-home" onClick={() => go("home")}>
          Back to home
        </button>
        {cancel && (
          <Modal title="Cancel booking?" onClose={() => setCancel(false)}>
            <p>
              You’ll receive a full refund because you’re cancelling more than one hour before
              entry.
            </p>
            <div className="modal-actions">
              <Button variant="outline" onClick={() => setCancel(false)}>
                Keep booking
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  setCancel(false);
                  toast("Booking cancelled successfully");
                }}
              >
                Cancel booking
              </Button>
            </div>
          </Modal>
        )}
      </main>
    </>
  );
}

function MyBookings({ go, toast }: { go: (s: Screen) => void; toast: (m: string) => void }) {
  const [tab, setTab] = useState("Upcoming");
  const filtered = bookings.filter((b) =>
    tab === "Upcoming" ? b.status === "Confirmed" : b.status === tab.slice(0, -1),
  );
  return (
    <>
      <Header go={go} />
      <main className="container bookings-page">
        <div className="page-heading">
          <span className="kicker">Your journeys</span>
          <h1>My bookings</h1>
          <p>Manage upcoming reservations and view past parking.</p>
        </div>
        <div className="tabs">
          {["Upcoming", "Completed", "Cancelled"].map((x) => (
            <button className={tab === x ? "active" : ""} onClick={() => setTab(x)} key={x}>
              {x}
              <span>
                {
                  bookings.filter((b) =>
                    x === "Upcoming" ? b.status === "Confirmed" : b.status === x.slice(0, -1),
                  ).length
                }
              </span>
            </button>
          ))}
        </div>
        <div className="booking-list">
          {filtered.length ? (
            filtered.map((b, i) => (
              <article className="booking-item" key={b.id}>
                <img src={photos[i % photos.length]} alt={b.lot} />
                <div className="booking-info">
                  <div>
                    <span className={`status ${b.status.toLowerCase()}`}>{b.status}</span>
                    <h3>{b.lot}</h3>
                    <p>
                      <Icon name="calendar" size={15} />
                      {b.date} · {b.time}
                    </p>
                  </div>
                  <div className="booking-meta">
                    <span>
                      Slot <strong>{b.slot}</strong>
                    </span>
                    <span>
                      Booking ID <strong>{b.id}</strong>
                    </span>
                    <span>
                      Transaction <strong>{b.tx}</strong>
                    </span>
                  </div>
                </div>
                <div className="booking-actions">
                  {b.status === "Confirmed" ? (
                    <>
                      <Button onClick={() => go("confirmation")}>View ticket</Button>
                      <Button variant="outline" onClick={() => toast("Navigation ready")}>
                        Navigate
                      </Button>
                    </>
                  ) : (
                    <Button variant="outline" onClick={() => toast("Receipt downloaded")}>
                      <Icon name="download" /> Receipt
                    </Button>
                  )}
                </div>
              </article>
            ))
          ) : (
            <div className="empty-state">
              <span>
                <Icon name="ticket" size={36} />
              </span>
              <h2>No {tab.toLowerCase()} bookings</h2>
              <p>Your bookings will show up here when available.</p>
              <Button onClick={() => go("home")}>Find parking</Button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

function Login({ go, toast }: { go: (s: Screen) => void; toast: (m: string) => void }) {
  const [step, setStep] = useState<"input" | "otp">("input");
  const [value, setValue] = useState("");
  return (
    <main className="login-page">
      <section className="login-visual">
        <Logo onClick={() => go("home")} />
        <div>
          <span className="eyebrow">
            <span /> Parking made effortless
          </span>
          <h1>
            Your city.
            <br />
            Your spot.
            <br />
            <em>Reserved.</em>
          </h1>
          <p>Join thousands of drivers who park smarter every day.</p>
        </div>
        <small>Secure · Reliable · Everywhere</small>
      </section>
      <section className="login-form">
        <button className="login-close" onClick={() => go("home")}>
          <Icon name="x" />
        </button>
        <div className="login-card">
          <div className="mobile-logo">
            <Logo onClick={() => go("home")} />
          </div>
          <span className="kicker">Welcome to ParkEasy</span>
          <h2>{step === "input" ? "Login or create an account" : "Enter verification code"}</h2>
          <p>
            {step === "input"
              ? "We’ll send a one-time password to verify you."
              : `We sent a 6-digit code to ${value || "your phone"}`}
          </p>
          {step === "input" ? (
            <>
              <label className="form-label">
                Phone number or email
                <input
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="+91 98765 43210"
                />
              </label>
              <Button
                className="full"
                onClick={() => {
                  if (value) {
                    setStep("otp");
                    toast("OTP sent successfully");
                  } else toast("Enter your phone or email");
                }}
              >
                Continue <Icon name="arrow" />
              </Button>
              <div className="or">
                <span />
                or
                <span />
              </div>
              <Button
                variant="outline"
                className="full google"
                onClick={() => toast("Google sign-in connected")}
              >
                <strong>G</strong> Continue with Google
              </Button>
            </>
          ) : (
            <>
              <div className="otp-inputs">
                {Array.from({ length: 6 }, (_, i) => (
                  <input key={i} maxLength={1} inputMode="numeric" autoFocus={i === 0} />
                ))}
              </div>
              <p className="resend">
                Didn’t receive it?{" "}
                <button onClick={() => toast("A new OTP was sent")}>Resend code</button>
              </p>
              <Button
                className="full"
                onClick={() => {
                  toast("Login successful");
                  go("home");
                }}
              >
                Verify & continue
              </Button>
              <Button variant="ghost" className="full" onClick={() => setStep("input")}>
                Change phone or email
              </Button>
            </>
          )}
          <small className="terms">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </small>
        </div>
      </section>
    </main>
  );
}

function Admin({ go, toast }: { go: (s: Screen) => void; toast: (m: string) => void }) {
  const [section, setSection] = useState("Overview");
  const [slots, setSlots] = useState(() =>
    Array.from({ length: 24 }, (_, i) => ![2, 6, 9, 14, 20].includes(i)),
  );
  const toggle = (i: number) => setSlots((s) => s.map((v, x) => (x === i ? !v : v)));
  return (
    <main className="admin-page">
      <aside className="admin-side">
        <Logo onClick={() => go("home")} />
        <div className="admin-lot">
          <span>PM</span>
          <div>
            <strong>Phoenix Marketcity</strong>
            <small>Whitefield</small>
          </div>
        </div>
        <nav>
          {[
            ["Overview", "home"],
            ["Bookings", "ticket"],
            ["Parking slots", "grid"],
            ["Analytics", "chart"],
            ["Customers", "user"],
          ].map(([x, i]) => (
            <button onClick={() => setSection(x)} className={section === x ? "active" : ""} key={x}>
              <Icon name={i} />
              {x}
            </button>
          ))}
        </nav>
        <button className="admin-logout" onClick={() => go("home")}>
          <Icon name="logout" /> Exit dashboard
        </button>
      </aside>
      <section className="admin-main">
        <header>
          <div>
            <span>Tuesday, 24 June 2025</span>
            <h1>{section}</h1>
          </div>
          <div className="admin-user">
            <span>SK</span>
            <div>
              <strong>Shruti Kumar</strong>
              <small>Lot manager</small>
            </div>
          </div>
        </header>
        {section === "Overview" ? (
          <>
            <div className="kpi-grid">
              {[
                ["ticket", "Total bookings", "1,284", "+12.5%"],
                ["card", "Revenue", "₹1.86L", "+8.2%"],
                ["grid", "Occupancy", "78%", "+5.4%"],
                ["user", "Active users", "892", "+18.9%"],
              ].map(([i, t, v, c]) => (
                <div className="kpi" key={t}>
                  <span>
                    <Icon name={i} />
                  </span>
                  <div>
                    <small>{t}</small>
                    <strong>{v}</strong>
                    <em>{c} this month</em>
                  </div>
                </div>
              ))}
            </div>
            <div className="chart-grid">
              <div className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Bookings per day</h2>
                    <p>Last 7 days</p>
                  </div>
                  <select>
                    <option>This week</option>
                    <option>Last week</option>
                  </select>
                </div>
                <div className="bar-chart">
                  {[55, 72, 64, 90, 76, 48, 68].map((h, i) => (
                    <div key={i}>
                      <span style={{ height: `${h}%` }}>
                        <i>{Math.round(h * 1.8)}</i>
                      </span>
                      <small>{["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"][i]}</small>
                    </div>
                  ))}
                </div>
              </div>
              <div className="admin-card">
                <div className="admin-card-head">
                  <div>
                    <h2>Peak hours</h2>
                    <p>Today’s occupancy</p>
                  </div>
                </div>
                <div className="line-chart">
                  <div className="line-fill" />
                  {[20, 35, 60, 42, 68, 85, 78, 55].map((h, i) => (
                    <i key={i} style={{ left: `${i * 13.5 + 3}%`, bottom: `${h}%` }} />
                  ))}
                  <div className="line-labels">
                    <span>6am</span>
                    <span>10am</span>
                    <span>2pm</span>
                    <span>6pm</span>
                    <span>10pm</span>
                  </div>
                </div>
              </div>
            </div>
            <RecentTable />
          </>
        ) : section === "Parking slots" ? (
          <div className="admin-card slot-manager">
            <div className="admin-card-head">
              <div>
                <h2>Slot availability</h2>
                <p>Tap a slot to toggle its status in this mock dashboard.</p>
              </div>
              <div className="slot-stats">
                <span>
                  <i className="available" /> {slots.filter(Boolean).length} available
                </span>
                <span>
                  <i className="booked" /> {slots.filter((x) => !x).length} unavailable
                </span>
              </div>
            </div>
            <div className="admin-slot-grid">
              {slots.map((on, i) => (
                <button
                  onClick={() => {
                    toggle(i);
                    toast(
                      `Slot ${String.fromCharCode(65 + Math.floor(i / 8))}${(i % 8) + 1} updated`,
                    );
                  }}
                  className={on ? "on" : "off"}
                  key={i}
                >
                  <Icon name="car" />
                  <strong>
                    {String.fromCharCode(65 + Math.floor(i / 8))}
                    {(i % 8) + 1}
                  </strong>
                  <small>{on ? "Available" : "Booked"}</small>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <EmptyAdmin section={section} />
        )}
      </section>
    </main>
  );
}

function RecentTable() {
  return (
    <div className="admin-card recent">
      <div className="admin-card-head">
        <div>
          <h2>Recent bookings</h2>
          <p>Latest parking activity</p>
        </div>
        <button>View all</button>
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Booking</th>
              <th>Customer</th>
              <th>Slot</th>
              <th>Time</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["PKG-742891", "Aarav Mehta", "B12", "10:00 – 13:00", "₹141", "Confirmed"],
              ["PKG-742812", "Nisha Rao", "A04", "09:30 – 12:30", "₹141", "Confirmed"],
              ["PKG-742790", "Vikram Shah", "C08", "08:00 – 10:00", "₹94", "Completed"],
              ["PKG-742716", "Sara Khan", "B03", "07:30 – 11:30", "₹188", "Cancelled"],
            ].map((r) => (
              <tr key={r[0]}>
                {r.map((c, i) => (
                  <td key={c}>
                    {i === 5 ? (
                      <span className={`status ${c.toLowerCase()}`}>{c}</span>
                    ) : i === 0 ? (
                      <strong>{c}</strong>
                    ) : (
                      c
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function EmptyAdmin({ section }: { section: string }) {
  return (
    <div className="admin-card admin-empty">
      <span>
        <Icon
          name={section === "Analytics" ? "chart" : section === "Customers" ? "user" : "ticket"}
          size={38}
        />
      </span>
      <h2>{section} workspace</h2>
      <p>Detailed {section.toLowerCase()} tools are ready for your connected data.</p>
      <Button>Explore {section.toLowerCase()}</Button>
    </div>
  );
}

function Modal({
  title,
  children,
  onClose,
}: React.PropsWithChildren<{ title: string; onClose: () => void }>) {
  return (
    <div className="modal-backdrop" onMouseDown={onClose}>
      <div className="modal" onMouseDown={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button onClick={onClose}>
            <Icon name="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="toast">
      <span>
        <Icon name="check" size={16} />
      </span>
      {message}
    </div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [toastMessage, setToastMessage] = useState("");
  const go = (next: Screen) => {
    setScreen(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toast = (message: string) => setToastMessage(message);
  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(""), 2600);
    return () => clearTimeout(t);
  }, [toastMessage]);
  const page = useMemo(() => {
    if (screen === "home") return <Home go={go} />;
    if (screen === "results") return <Results go={go} />;
    if (screen === "details") return <Details go={go} />;
    if (screen === "slots") return <Slots go={go} />;
    if (screen === "payment") return <Payment go={go} toast={toast} />;
    if (screen === "confirmation") return <Confirmation go={go} toast={toast} />;
    if (screen === "bookings") return <MyBookings go={go} toast={toast} />;
    if (screen === "login") return <Login go={go} toast={toast} />;
    return <Admin go={go} toast={toast} />;
  }, [screen]);
  return (
    <>
      {page}
      {toastMessage && <Toast message={toastMessage} />}
    </>
  );
}
