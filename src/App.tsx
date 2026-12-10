import { useEffect, useMemo, useState } from "react";
import { apiRequest, getTicketDownloadUrl, getToken, setToken } from "./api";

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
  id?: string;
  _id?: string;
  name: string;
  area: string;
  distance: string;
  rating: string;
  slots: number;
  pricePerHour?: number;
  image: string;
  covered: boolean;
  ev: boolean;
};

type BookingItem = {
  id: string;
  _id?: string;
  lot: string;
  area?: string;
  slot: string;
  date: string;
  time: string;
  vehicle?: string;
  status: string;
  tx: string;
};

const photos = [
  "https://images.unsplash.com/photo-1571321871881-529118c9d005?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1655565878596-f909f7862e58?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1755436123319-0c58f586319a?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1662903260958-43ba731d8a7c?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1661592409266-609fbaba5421?auto=format&fit=crop&w=1200&q=82",
  "https://images.unsplash.com/photo-1645685247258-6b56e9e469ed?auto=format&fit=crop&w=1200&q=82",
];

const fallbackLots: Lot[] = [
  {
    name: "Phoenix Marketcity",
    area: "Whitefield Main Road",
    distance: "1.2 km",
    rating: "4.8",
    slots: 42,
    pricePerHour: 40,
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
    pricePerHour: 40,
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
    pricePerHour: 40,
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
    pricePerHour: 40,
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
    pricePerHour: 40,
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
    pricePerHour: 40,
    image: photos[5],
    covered: false,
    ev: false,
  },
];

const fallbackBookings: BookingItem[] = [
  {
    id: "PKG-742891",
    lot: "Phoenix Marketcity",
    area: "Whitefield, Bengaluru",
    slot: "B12",
    date: "24 Jun, 2025",
    time: "10:00 AM – 1:00 PM",
    vehicle: "KA 01 AB 1234",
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
];

function normalizeLot(raw: any, idx: number): Lot {
  const amenities: string[] = Array.isArray(raw.amenities) ? raw.amenities : [];
  return {
    id: raw._id || raw.id,
    _id: raw._id || raw.id,
    name: raw.name || "Parking Lot",
    area: raw.area || raw.address || "Bengaluru",
    distance: raw.distance ? `${raw.distance} km` : raw.distanceText || `${(1.1 + idx * 0.6).toFixed(1)} km`,
    rating: String(raw.rating ?? "4.7"),
    slots: Number(raw.availableSlots ?? raw.slots ?? 24),
    pricePerHour: Number(raw.pricePerHour ?? raw.hourlyRate ?? 40),
    image: raw.image || raw.images?.[0] || photos[idx % photos.length],
    covered: Boolean(raw.covered ?? amenities.some((a) => /cover/i.test(a))),
    ev: Boolean(raw.ev ?? raw.evCharging ?? amenities.some((a) => /ev/i.test(a))),
  };
}

function normalizeBooking(raw: any): BookingItem {
  const lotObj = typeof raw.lot === "object" && raw.lot ? raw.lot : {};
  const slotObj = typeof raw.slot === "object" && raw.slot ? raw.slot : {};
  return {
    id: raw.bookingCode || raw._id || raw.id || "PKG-NEW",
    _id: raw._id || raw.id,
    lot: lotObj.name || raw.lotName || raw.lot || "Phoenix Marketcity",
    area: lotObj.area || lotObj.address || "Bengaluru",
    slot: slotObj.code || slotObj.slotNumber || raw.slotCode || raw.slot || "B12",
    date: raw.date || new Date(raw.startTime || Date.now()).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }),
    time: raw.timeWindow || raw.time || "10:00 AM – 1:00 PM",
    vehicle: raw.vehicleNumber || raw.vehicle || "KA 01 AB 1234",
    status: raw.status ? raw.status.charAt(0).toUpperCase() + raw.status.slice(1).toLowerCase() : "Confirmed",
    tx: raw.transactionId || raw.paymentId || raw.tx || "TXN-MOCK",
  };
}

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
  arrow: <path d="M5 12h14M14 7l5 5-5 5" />,
  check: <path d="m5 12 4 4L19 6" />,
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  x: <path d="m6 6 12 12M18 6 6 18" />,
  ticket: <path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4V6Z" />,
  chevron: <path d="m9 18 6-6-6-6" />,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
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
  download: <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />,
  nav: <path d="m12 21 8-18-18 8 8 3 2 7Z" />,
  plus: <path d="M12 5v14M5 12h14" />,
  trash: <path d="M4 7h16M9 7V4h6v3M7 7l1 14h8l1-14" />,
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
  chart: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  grid: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1" />
      <rect x="14" y="3" width="7" height="7" rx="1" />
      <rect x="3" y="14" width="7" height="7" rx="1" />
      <rect x="14" y="14" width="7" height="7" rx="1" />
    </>
  ),
  logout: <path d="M10 4H4v16h6M14 8l4 4-4 4M8 12h10" />,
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

function Header({
  go,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  user: any;
  onLogout: () => void;
}) {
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
          {user ? (
            <Button
              variant="outline"
              onClick={() => {
                onLogout();
                setOpen(false);
              }}
            >
              <Icon name="user" size={17} /> {user.name || user.email || user.phone || "Account"} (Logout)
            </Button>
          ) : (
            <Button
              variant="outline"
              onClick={() => {
                go("login");
                setOpen(false);
              }}
            >
              <Icon name="user" size={17} /> Login
            </Button>
          )}
        </nav>
        <button className="menu-btn" onClick={() => setOpen(!open)} aria-label="Toggle menu">
          <Icon name={open ? "x" : "menu"} />
        </button>
      </div>
    </header>
  );
}

function SearchBox({
  onSearch,
  compact = false,
  query,
  setQuery,
}: {
  onSearch: () => void;
  compact?: boolean;
  query: string;
  setQuery: (q: string) => void;
}) {
  const [vehicle, setVehicle] = useState("Car");
  return (
    <div className={`search-box ${compact ? "compact" : ""}`}>
      <label>
        <span>Location</span>
        <div>
          <Icon name="pin" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Bengaluru, Whitefield, MG Road..."
            aria-label="Location"
          />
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
            <strong>₹{lot.pricePerHour || 40}</strong>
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

function Home({
  go,
  lots,
  selectLot,
  query,
  setQuery,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  lots: Lot[];
  selectLot: (l: Lot) => void;
  query: string;
  setQuery: (q: string) => void;
  user: any;
  onLogout: () => void;
}) {
  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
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
            <SearchBox onSearch={() => go("results")} query={query} setQuery={setQuery} />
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
              <LotCard
                key={l.id || l.name}
                lot={l}
                onClick={() => {
                  selectLot(l);
                  go("details");
                }}
              />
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

function Results({
  go,
  lots,
  loading,
  selectLot,
  query,
  setQuery,
  onRefresh,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  lots: Lot[];
  loading: boolean;
  selectLot: (l: Lot) => void;
  query: string;
  setQuery: (q: string) => void;
  onRefresh: () => void;
  user: any;
  onLogout: () => void;
}) {
  const [filterOpen, setFilterOpen] = useState(false);
  const [map, setMap] = useState(false);
  const [sort, setSort] = useState("Recommended");

  const visibleLots = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered =
      !q || q === "bengaluru"
        ? lots
        : lots.filter(
            (l) => l.name.toLowerCase().includes(q) || l.area.toLowerCase().includes(q)
          );
    return filtered.length ? filtered : lots;
  }, [lots, query]);

  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <div className="sub-search">
        <div className="container">
          <SearchBox compact onSearch={onRefresh} query={query} setQuery={setQuery} />
        </div>
      </div>
      <main className="container results-page">
        <div className="results-title">
          <div>
            <span className="kicker">{query || "Bengaluru"} · Live Inventory</span>
            <h1>Parking near you</h1>
            <p>{visibleLots.length} parking lots available from 10:00 AM to 1:00 PM</p>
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
                Showing <strong>{visibleLots.length} results</strong>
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
                  if (visibleLots[0]) selectLot(visibleLots[0]);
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
              visibleLots.map((l) => (
                <LotCard
                  key={l.id || l.name}
                  lot={l}
                  horizontal
                  onClick={() => {
                    selectLot(l);
                    go("details");
                  }}
                />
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

function Details({
  go,
  lot,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  lot: Lot;
  user: any;
  onLogout: () => void;
}) {
  const [floor, setFloor] = useState("Ground Floor");
  const rate = lot.pricePerHour || 40;
  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="container detail-page">
        <button className="back-link" onClick={() => go("results")}>
          ← Back to results
        </button>
        <div className="gallery">
          <img className="gallery-main" src={lot.image} alt={`${lot.name} parking`} />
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
                    {lot.rating} · 426 reviews
                  </span>
                </div>
                <h1>{lot.name}</h1>
                <p>
                  <Icon name="pin" size={17} /> {lot.area}, Bengaluru · {lot.distance}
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
                  ["Bike", `₹${Math.round(rate / 2)}`, `₹${rate * 4}`],
                  ["Car / SUV", `₹${rate}`, `₹${rate * 8}`],
                  ["EV", `₹${rate}`, `₹${rate * 8}`],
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
                  {lot.rating} <Icon name="star" size={15} />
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
              ₹{rate} <small>/ hour</small>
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
                <strong>{lot.slots} slots available</strong>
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

function Slots({
  go,
  lot,
  selectedSlot,
  setSelectedSlot,
  setHoldId,
  toast,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  lot: Lot;
  selectedSlot: string;
  setSelectedSlot: (s: string) => void;
  setHoldId: (id: string | null) => void;
  toast: (m: string) => void;
  user: any;
  onLogout: () => void;
}) {
  const [floor, setFloor] = useState("Ground");
  const [liveMap, setLiveMap] = useState<Record<string, { status: string; id?: string }>>({});
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    if (!lot.id) return;
    apiRequest(`/lots/${lot.id}/slots?floor=${encodeURIComponent(floor)}`)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.slots || [];
        const map: Record<string, { status: string; id?: string }> = {};
        list.forEach((s: any) => {
          const code = s.code || s.slotNumber || s.name;
          if (code) {
            map[code] = {
              status: s.isBooked || s.status === "booked" ? "booked" : s.type === "ev" ? "ev" : "available",
              id: s._id || s.id,
            };
          }
        });
        if (Object.keys(map).length) setLiveMap(map);
      })
      .catch(() => {});
  }, [lot.id, floor]);

  const handleProceed = async () => {
    setHolding(true);
    try {
      const slotInfo = liveMap[selectedSlot];
      const hold = await apiRequest("/slots/hold", {
        method: "POST",
        body: JSON.stringify({
          lotId: lot.id,
          slotId: slotInfo?.id || selectedSlot,
          slotCode: selectedSlot,
          floor,
        }),
      });
      setHoldId(hold?._id || hold?.id || hold?.holdId || null);
    } catch {
      setHoldId(null);
    } finally {
      setHolding(false);
      toast(`Slot ${selectedSlot} held for 10 minutes`);
      go("payment");
    }
  };

  const totalAmount = (lot.pricePerHour || 40) * 3 + 21;

  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="slot-page">
        <div className="container">
          <div className="slot-head">
            <div>
              <button className="back-link" onClick={() => go("details")}>
                ← Back to lot details
              </button>
              <h1>Choose your parking slot</h1>
              <p>{lot.name} · Tue, 24 Jun · 10:00 AM – 1:00 PM</p>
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
              <span>{floor.toUpperCase()} FLOOR · ZONE A</span>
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
                    const baseState = liveMap[id]?.status || slotStates[id] || "available";
                    const state = selectedSlot === id ? "selected" : baseState;
                    return (
                      <button
                        disabled={["booked", "disabled"].includes(state)}
                        onClick={() => setSelectedSlot(id)}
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
                Selected slot<strong>{selectedSlot}</strong>
              </span>
              <span>
                Time<strong>10:00 AM – 1:00 PM</strong>
              </span>
              <span>
                Duration<strong>3 hours</strong>
              </span>
              <span>
                Total<strong>₹{totalAmount}</strong>
              </span>
            </div>
            <Button onClick={handleProceed} disabled={holding}>
              {holding ? "Holding slot..." : "Proceed to pay"} <Icon name="arrow" />
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}

function Payment({
  go,
  toast,
  lot,
  selectedSlot,
  holdId,