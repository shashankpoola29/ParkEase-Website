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
  lat?: number;
  lng?: number;
  location?: {
    type?: string;
    coordinates?: [number, number]; // [lng, lat]
  };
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
    pricePerHour: 60,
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
    pricePerHour: 80,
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
    pricePerHour: 30,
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
    pricePerHour: 50,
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
    pricePerHour: 20,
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
const getGoogleMapsNavUrl = (lot: any) => {
  const lat = lot?.lat ?? lot?.location?.coordinates?.[1];
  const lng = lot?.lng ?? lot?.location?.coordinates?.[0];
  const destination =
    lat && lng
      ? `${lat},${lng}`
      : encodeURIComponent(`${lot?.name || lot?.lot || "Parking"}, ${lot?.area || ""}, Bengaluru`);
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=driving`;
};

const getGoogleMapsEmbedUrl = (lot: any) => {
  const lat = lot?.lat ?? lot?.location?.coordinates?.[1];
  const lng = lot?.lng ?? lot?.location?.coordinates?.[0];
  const query =
    lat && lng
      ? `${lat},${lng}`
      : encodeURIComponent(`${lot?.name || "Parking"}, ${lot?.area || ""}, Bengaluru`);
  return `https://maps.google.com/maps?q=${query}&t=&z=16&ie=UTF8&iwloc=&output=embed`;
};

const getSlotWayfinding = (slotId: string) => {
  const row = slotId?.charAt(0)?.toUpperCase();
  if (row === "A") return "Level B1 · Turn left immediately after Entry Gate";
  if (row === "B") return "Level B1 · Drive straight down central lane past EV chargers";
  if (row === "C") return "Level B1 · Far lane near Elevator & Mall Lobby";
  return "Level B1 · Follow green overhead bay signs";
};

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
  vehicleType,
  setVehicleType,
}: {
  onSearch: () => void;
  compact?: boolean;
  query: string;
  setQuery: (q: string) => void;
  vehicleType?: string;
  setVehicleType?: (v: string) => void;
}) {
  const [localVehicle, setLocalVehicle] = useState("Car");
  const activeVehicle = vehicleType ?? localVehicle;
  const handleVehicleChange = (v: string) => {
    setLocalVehicle(v);
    if (setVehicleType) setVehicleType(v);
  };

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
              value={activeVehicle}
              onChange={(e) => handleVehicleChange(e.target.value)}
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
  vehicleType,
  setVehicleType,
}: {
  go: (s: Screen) => void;
  lots: Lot[];
  selectLot: (l: Lot) => void;
  query: string;
  setQuery: (q: string) => void;
  user: any;
  onLogout: () => void;
  vehicleType?: string;
  setVehicleType?: (v: string) => void;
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
            <SearchBox
              onSearch={() => go("results")}
              query={query}
              setQuery={setQuery}
              vehicleType={vehicleType}
              setVehicleType={setVehicleType}
            />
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
  vehicleType = "Car",
}: {
  go: (s: Screen) => void;
  lot: Lot;
  user: any;
  onLogout: () => void;
  vehicleType?: string;
}) {
  const [floor, setFloor] = useState("Ground Floor");
  const activeLot = lot || fallbackLots[0];
  const baseRate = activeLot.pricePerHour || 40;
  const vType = (vehicleType || "Car").toLowerCase();
  const bikeRate = Math.max(10, Math.round(baseRate * 0.5));
  const suvRate = Math.round(baseRate * 1.35);
  const evRate = Math.round(baseRate * 1.15);
  const rate =
    vType === "bike"
      ? bikeRate
      : vType === "suv"
      ? suvRate
      : vType === "ev"
      ? evRate
      : baseRate;

  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="container detail-page">
        <button className="back-link" onClick={() => go("results")}>
          ← Back to results
        </button>
        <div className="gallery">
          <img className="gallery-main" src={activeLot.image} alt={`${activeLot.name} parking`} />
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
                    {activeLot.rating} · 426 reviews
                  </span>
                </div>
                <h1>{activeLot.name}</h1>
                <p>
                  <Icon name="pin" size={17} /> {activeLot.area}, Bengaluru · {activeLot.distance}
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
              <div className="block-head">
                <h2>Location & Entry Gate</h2>
                <a
                  href={getGoogleMapsNavUrl(activeLot)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    fontWeight: 600,
                    fontSize: 14,
                    textDecoration: "none",
                  }}
                >
                  Open in Google Maps ↗
                </a>
              </div>
              <iframe
                title={`Map to ${activeLot.name}`}
                width="100%"
                height="240"
                style={{ border: 0, borderRadius: 12, marginTop: 12 }}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={getGoogleMapsEmbedUrl(activeLot)}
              />
              <p style={{ fontSize: 13, opacity: 0.75, marginTop: 8 }}>
                Entry Tip: Follow signs for {activeLot.name} Main Basement Ramp ({activeLot.area}, Bengaluru).
              </p>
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
                  ["Bike", `₹${bikeRate}`, `₹${bikeRate * 4}`],
                  ["Car", `₹${baseRate}`, `₹${baseRate * 8}`],
                  ["SUV", `₹${suvRate}`, `₹${suvRate * 8}`],
                  ["EV", `₹${evRate}`, `₹${evRate * 8}`],
                ].map((r) => (
                  <div key={r[0]}>
                    {r.map((v, idx) => (
                      <span key={`${r[0]}-${idx}`}>{v}</span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <div className="detail-block">
              <div className="block-head">
                <h2>What drivers say</h2>
                <span>
                  {activeLot.rating} <Icon name="star" size={15} />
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
            <span className="kicker">Reserve your space · {vehicleType}</span>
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
                <span>{vehicleType}</span>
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
                <strong>{activeLot.slots} slots available</strong>
                <small>Free cancellation up to 1 hour before</small>
              </div>
            </div>
            <Button className="full" onClick={() => go("slots")}>
              Select a {vehicleType.toLowerCase()} slot <Icon name="arrow" />
            </Button>
            <a
              href={getGoogleMapsNavUrl(activeLot)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn outline full"
              style={{
                marginTop: 10,
                textDecoration: "none",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Icon name="pin" size={16} /> Navigate in Google Maps ↗
            </a>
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
  bookings = [],
  vehicleType = "Car",
  setVehicleType,
}: {
  go: (s: Screen) => void;
  lot: Lot;
  selectedSlot: string;
  setSelectedSlot: (s: string) => void;
  setHoldId: (id: string | null) => void;
  toast: (m: string) => void;
  user: any;
  onLogout: () => void;
  bookings?: BookingItem[];
  vehicleType?: string;
  setVehicleType?: (v: string) => void;
}) {
  const [floor, setFloor] = useState("Ground");
  const [localVehicle, setLocalVehicle] = useState(vehicleType);
  const [liveMap, setLiveMap] = useState<Record<string, { status: string; id?: string }>>({});
  const [holding, setHolding] = useState(false);

  const activeLot = lot || fallbackLots[0];
  const activeVehicle = setVehicleType ? vehicleType : localVehicle;
  const handleVehicleSwitch = (v: string) => {
    setLocalVehicle(v);
    if (setVehicleType) setVehicleType(v);
  };

  const vKey = (activeVehicle || "Car").toLowerCase();
  const baseRate = activeLot.pricePerHour || 40;
  const hourlyRate =
    vKey === "bike"
      ? Math.max(10, Math.round(baseRate * 0.5))
      : vKey === "suv"
      ? Math.round(baseRate * 1.35)
      : vKey === "ev"
      ? Math.round(baseRate * 1.15)
      : baseRate;
  const serviceFee = vKey === "bike" ? 9 : 21;
  const totalAmount = hourlyRate * 3 + serviceFee;

  const baySpec =
    vKey === "bike"
      ? { width: 46, height: 76, label: "BIKE" }
      : vKey === "suv"
      ? { width: 74, height: 108, label: "SUV" }
      : vKey === "ev"
      ? { width: 68, height: 102, label: "EV" }
      : { width: 66, height: 100, label: "CAR" };

  const bookedSet = useMemo(() => {
    const set = new Set<string>();
    bookings.forEach((b) => {
      if (
        b.lot?.toLowerCase() === activeLot.name?.toLowerCase() &&
        b.status?.toLowerCase() !== "cancelled" &&
        b.slot
      ) {
        set.add(b.slot.toUpperCase());
      }
    });
    try {
      const saved = JSON.parse(localStorage.getItem("parkease_booked_slots") || "{}");
      (saved[activeLot.name] || []).forEach((s: string) => set.add(s.toUpperCase()));
    } catch {}
    return set;
  }, [bookings, activeLot.name]);

  useEffect(() => {
    if (!activeLot.id) return;
    apiRequest(`/lots/${activeLot.id}/slots?floor=${encodeURIComponent(floor)}`)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.slots || [];
        const map: Record<string, { status: string; id?: string }> = {};
        list.forEach((s: any) => {
          const code = s.code || s.slotNumber || s.name;
          if (code) {
            const isTaken =
              s.isBooked ||
              ["booked", "occupied", "held", "reserved"].includes(
                String(s.status || "").toLowerCase()
              );
            map[code] = {
              status: isTaken ? "booked" : s.type === "ev" ? "ev" : "available",
              id: s._id || s.id,
            };
          }
        });
        if (Object.keys(map).length) setLiveMap(map);
      })
      .catch(() => {});
  }, [activeLot.id, floor]);

  useEffect(() => {
    const allSlots = ["A", "B", "C"].flatMap((r) =>
      Array.from({ length: 12 }, (_, idx) => `${r}${idx + 1}`)
    );
    const currentStatus =
      bookedSet.has(selectedSlot) ||
      liveMap[selectedSlot]?.status === "booked" ||
      slotStates[selectedSlot] === "booked" ||
      slotStates[selectedSlot] === "disabled";

    if (!selectedSlot || currentStatus) {
      const nextFree = allSlots.find(
        (id) =>
          !bookedSet.has(id) &&
          liveMap[id]?.status !== "booked" &&
          slotStates[id] !== "booked" &&
          slotStates[id] !== "disabled"
      );
      if (nextFree && nextFree !== selectedSlot) {
        setSelectedSlot(nextFree);
      }
    }
  }, [bookedSet, liveMap, selectedSlot, setSelectedSlot]);

  const handleProceed = async () => {
    if (bookedSet.has(selectedSlot) || liveMap[selectedSlot]?.status === "booked") {
      toast(`Slot ${selectedSlot} is already booked. Please choose another slot.`);
      return;
    }
    setHolding(true);
    try {
      const slotInfo = liveMap[selectedSlot];
      const hold = await apiRequest("/slots/hold", {
        method: "POST",
        body: JSON.stringify({
          lotId: activeLot.id,
          slotId: slotInfo?.id || selectedSlot,
          slotCode: selectedSlot,
          floor,
          vehicleType: activeVehicle,
        }),
      });
      setHoldId(hold?._id || hold?.id || hold?.holdId || null);
    } catch {
      setHoldId(null);
    } finally {
      setHolding(false);
      toast(`Slot ${selectedSlot} (${activeVehicle}) held for 10 minutes`);
      go("payment");
    }
  };

  const renderVehicleSilhouette = (type: string) => {
    const t = type.toLowerCase();
    if (t === "bike") {
      return (
        <svg width="16" height="28" viewBox="0 0 16 28" fill="none" aria-hidden="true">
          <rect x="6" y="1" width="4" height="6" rx="2" fill="currentColor" />
          <path d="M2 8H14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <rect x="4" y="7" width="8" height="12" rx="4" fill="currentColor" opacity="0.85" />
          <rect x="6" y="20" width="4" height="7" rx="2" fill="currentColor" />
        </svg>
      );
    }
    if (t === "suv") {
      return (
        <svg width="24" height="34" viewBox="0 0 24 34" fill="none" aria-hidden="true">
          <rect x="3" y="2" width="18" height="30" rx="5" stroke="currentColor" strokeWidth="2" />
          <rect x="5" y="7" width="14" height="6" rx="2" fill="currentColor" opacity="0.35" />
          <rect x="5" y="15" width="14" height="11" rx="2" fill="currentColor" opacity="0.25" />
        </svg>
      );
    }
    return (
      <svg width="22" height="32" viewBox="0 0 22 32" fill="none" aria-hidden="true">
        <rect x="3" y="2" width="16" height="28" rx="6" stroke="currentColor" strokeWidth="2" />
        <rect x="5" y="7" width="12" height="5" rx="2" fill="currentColor" opacity="0.35" />
        <rect x="5" y="20" width="12" height="4" rx="1.5" fill="currentColor" opacity="0.35" />
      </svg>
    );
  };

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
              <h1>Choose your {activeVehicle.toLowerCase()} slot</h1>
              <p>
                {activeLot.name} · Tue, 24 Jun · 10:00 AM – 1:00 PM · ₹{hourlyRate}/hr
              </p>
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
              <div className="floor-select">
                {["Bike", "Car", "SUV", "EV"].map((v) => (
                  <button
                    className={activeVehicle.toLowerCase() === v.toLowerCase() ? "active" : ""}
                    onClick={() => handleVehicleSwitch(v)}
                    key={v}
                  >
                    {v}
                  </button>
                ))}
              </div>
              <div className="floor-select">
                {["Ground", "Level 1", "Level 2"].map((f) => (
                  <button className={floor === f ? "active" : ""} onClick={() => setFloor(f)} key={f}>
                    {f}
                  </button>
                ))}
              </div>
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
              <span>
                {floor.toUpperCase()} FLOOR · {baySpec.label} ZONE A
              </span>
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
                  {Array.from({ length: 12 }, (_, idx) => `${row}${idx + 1}`).map((id, i) => {
                    const isLocallyBooked = bookedSet.has(id);
                    const baseState = isLocallyBooked
                      ? "booked"
                      : liveMap[id]?.status || slotStates[id] || "available";
                    const state = ["booked", "disabled"].includes(baseState)
                      ? baseState
                      : selectedSlot === id
                      ? "selected"
                      : baseState;
                    return (
                      <button
                        disabled={["booked", "disabled"].includes(state)}
                        onClick={() => setSelectedSlot(id)}
                        className={`parking-slot ${state}`}
                        style={{
                          minWidth: baySpec.width,
                          width: baySpec.width,
                          minHeight: baySpec.height,
                          padding: "6px 4px",
                          display: "flex",
                          flexDirection: "column",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                        key={id}
                      >
                        <span style={{ opacity: state === "available" ? 0.45 : 0.9 }}>
                          {state === "ev" ? (
                            <Icon name="bolt" size={14} />
                          ) : (
                            renderVehicleSilhouette(activeVehicle)
                          )}
                        </span>
                        <strong>{id}</strong>
                        <small>{ri === 2 && i === 0 ? "♿" : baySpec.label}</small>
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
                Selected slot
                <strong>
                  {selectedSlot} ({activeVehicle})
                </strong>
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
  onBookingCreated,
  user,
  onLogout,
  vehicleType = "Car",
}: {
  go: (s: Screen) => void;
  toast: (m: string) => void;
  lot: Lot;
  selectedSlot: string;
  holdId: string | null;
  onBookingCreated: (b: BookingItem) => void;
  user: any;
  onLogout: () => void;
  vehicleType?: string;
}) {
  const [method, setMethod] = useState("UPI");
  const [promo, setPromo] = useState("");
  const [discount, setDiscount] = useState(0);
  const [vehicle, setVehicle] = useState("");
  const [processing, setProcessing] = useState(false);

  const activeLot = lot || fallbackLots[0];
  const baseRate = activeLot.pricePerHour || 40;
  const vType = (vehicleType || "Car").toLowerCase();
  const hourlyRate =
    vType === "bike"
      ? Math.max(10, Math.round(baseRate * 0.5))
      : vType === "suv"
      ? Math.round(baseRate * 1.35)
      : vType === "ev"
      ? Math.round(baseRate * 1.15)
      : baseRate;

  const basePrice = hourlyRate * 3;
  const serviceFee = vType === "bike" ? 9 : 21;
  const totalAmount = Math.max(0, basePrice + serviceFee - discount);

  const markSlotAsBookedLocally = (lotName: string, slotCode: string) => {
    try {
      const saved = JSON.parse(localStorage.getItem("parkease_booked_slots") || "{}");
      const current: string[] = saved[lotName] || [];
      if (!current.includes(slotCode.toUpperCase())) {
        saved[lotName] = [...current, slotCode.toUpperCase()];
        localStorage.setItem("parkease_booked_slots", JSON.stringify(saved));
      }
    } catch {}
  };

  const applyPromo = async () => {
    if (!promo.trim()) return;
    try {
      const res = await apiRequest("/promos/validate", {
        method: "POST",
        body: JSON.stringify({ code: promo.trim().toUpperCase(), amount: basePrice }),
      });
      const off = Number(res?.discount ?? res?.discountAmount ?? 20);
      setDiscount(off);
      toast(`Promo applied! ₹${off} off`);
    } catch {
      if (promo.trim().toUpperCase() === "PARK20") {
        setDiscount(20);
        toast("Promo PARK20 applied! ₹20 off");
      } else {
        toast("Invalid promo code");
      }
    }
  };

  const pay = async () => {
    if (!vehicle.trim()) {
      toast("Please enter your vehicle number");
      return;
    }
    setProcessing(true);
    try {
      const created = await apiRequest("/bookings", {
        method: "POST",
        body: JSON.stringify({
          lotId: activeLot.id,
          slotCode: selectedSlot,
          holdId,
          vehicleNumber: vehicle.trim(),
          vehicleType,
          paymentMethod: method,
          promoCode: promo.trim() || undefined,
        }),
      });

      const bookingObj = created?.booking || created;
      const orderObj = created?.order || created?.paymentOrder || {};

      if (bookingObj?._id || bookingObj?.id) {
        await apiRequest("/payments/verify", {
          method: "POST",
          body: JSON.stringify({
            bookingId: bookingObj._id || bookingObj.id,
            orderId: orderObj.id || orderObj.orderId || "mock_order",
            paymentId: `mock_pay_${Date.now()}`,
            signature: "mock_signature",
          }),
        }).catch(() => {});
      }

      markSlotAsBookedLocally(activeLot.name, selectedSlot);

      const normalized = normalizeBooking({
        ...bookingObj,
        lot: bookingObj?.lot || activeLot,
        slot: bookingObj?.slot || { code: selectedSlot },
        vehicleNumber: vehicle.trim(),
        status: "Confirmed",
      });
      onBookingCreated(normalized);
      toast("Booking confirmed!");
      go("confirmation");
    } catch {
      markSlotAsBookedLocally(activeLot.name, selectedSlot);

      const localBooking: BookingItem = {
        id: `PKG-${Math.floor(100000 + Math.random() * 900000)}`,
        lot: activeLot.name,
        area: activeLot.area,
        slot: selectedSlot,
        date: "24 Jun, 2025",
        time: "10:00 AM – 1:00 PM",
        vehicle: vehicle.trim(),
        status: "Confirmed",
        tx: `TXN${Math.floor(1000000 + Math.random() * 9000000)}`,
      };
      onBookingCreated(localBooking);
      toast("Booking confirmed!");
      go("confirmation");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="container payment-page">
        <button className="back-link" onClick={() => go("slots")}>
          ← Back to slot selection
        </button>
        <div className="payment-title">
          <span className="kicker">Secure checkout</span>
          <h1>Complete your booking</h1>
          <p>
            Your slot is held for <strong>09:45</strong> minutes
          </p>
        </div>
        <div className="payment-layout">
          <section>
            <div className="pay-card">
              <h2>Vehicle details</h2>
              <label className="form-label">
                {vehicleType} registration number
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
                      <strong>Pay via any UPI app</strong> (GPay, PhonePe, Paytm)
                    </span>
                  </label>
                </div>
              )}
              {method === "Card" && (
                <div className="method-panel">
                  <label className="form-label">
                    Card number
                    <input placeholder="4532 •••• •••• 8821" />
                  </label>
                </div>
              )}
              {method !== "UPI" && method !== "Card" && (
                <div className="method-panel">
                  <p className="input-hint">Instant redirect to {method} gateway upon confirmation.</p>
                </div>
              )}
            </div>
          </section>
          <aside className="booking-panel">
            <span className="kicker">Booking summary</span>
            <h2>{activeLot.name}</h2>
            <div className="booking-times">
              <div>
                <Icon name="pin" />
                <span>
                  Slot {selectedSlot} · Ground Floor ({vehicleType})
                </span>
              </div>
              <div>
                <Icon name="calendar" />
                <span>Tue, 24 June · 10:00 AM – 1:00 PM</span>
              </div>
            </div>
            <div className="promo-row" style={{ display: "flex", gap: "8px", margin: "14px 0" }}>
              <input
                value={promo}
                onChange={(e) => setPromo(e.target.value)}
                placeholder="Promo code (try PARK20)"
                style={{ flex: 1, padding: "10px 12px", borderRadius: "10px", border: "1px solid #d1d5db" }}
              />
              <Button variant="outline" onClick={applyPromo}>
                Apply
              </Button>
            </div>
            <div className="price-breakdown" style={{ display: "grid", gap: "8px", margin: "14px 0" }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>
                  {vehicleType} Parking (3 hrs × ₹{hourlyRate})
                </span>
                <strong>₹{basePrice}</strong>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <span>Platform & GST</span>
                <strong>₹{serviceFee}</strong>
              </div>
              {discount > 0 && (
                <div style={{ display: "flex", justifyContent: "space-between", color: "#16a34a" }}>
                  <span>Promo discount</span>
                  <strong>-₹{discount}</strong>
                </div>
              )}
              <hr />
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: "1.15rem" }}>
                <strong>Total payable</strong>
                <strong>₹{totalAmount}</strong>
              </div>
            </div>
            <Button className="full" onClick={pay} disabled={processing}>
              {processing ? "Processing payment..." : `Pay ₹${totalAmount}`} <Icon name="arrow" />
            </Button>
          </aside>
        </div>
      </main>
    </>
  );
}
function Confirmation({
  go,
  booking,
  toast,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  booking: BookingItem;
  toast: (m: string) => void;
  user: any;
  onLogout: () => void;
}) {
  const handleDownload = () => {
    const mapsUrl = getGoogleMapsNavUrl(booking);
    const bayGuide = getSlotWayfinding(booking.slot);
    const qrData = encodeURIComponent(
      `PARKEASE|${booking.id}|${booking.lot}|SLOT:${booking.slot}|${booking.vehicle || ""}`
    );

    const ticketHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>ParkEase E-Ticket - ${booking.id}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #f1f5f9; padding: 32px 16px; color: #0f172a; }
    .ticket { max-width: 440px; margin: 0 auto; background: #ffffff; border-radius: 20px; padding: 28px; box-shadow: 0 10px 25px rgba(15,23,42,0.08); border: 1px solid #e2e8f0; }
    .brand { font-size: 20px; font-weight: 800; color: #1d4ed8; margin-bottom: 4px; }
    .badge { display: inline-block; background: #dcfce7; color: #15803d; font-size: 12px; font-weight: 700; padding: 4px 10px; border-radius: 999px; margin-bottom: 16px; }
    .qr { text-align: center; margin: 16px 0; padding: 14px; background: #f8fafc; border-radius: 14px; }
    .row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #f1f5f9; font-size: 14px; }
    .row span { color: #64748b; }
    .guide { margin-top: 16px; padding: 12px; background: #eff6ff; border-radius: 12px; font-size: 13px; color: #1e40af; }
    .footer { margin-top: 18px; text-align: center; font-size: 12px; color: #64748b; }
    @media print { body { background: #fff; padding: 0; } .ticket { box-shadow: none; border: 1px solid #cbd5e1; } }
  </style>
</head>
<body>
  <div class="ticket">
    <div class="brand">ParkEase E-Ticket</div>
    <div class="badge">CONFIRMED · PAID</div>
    <div class="qr">
      <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${qrData}" alt="Entry QR Code" width="150" height="150" />
      <div style="font-size:12px;color:#475569;margin-top:8px;">Scan at Entry Boom Barrier</div>
    </div>
    <div class="row"><span>Booking ID</span><strong>${booking.id}</strong></div>
    <div class="row"><span>Parking Lot</span><strong>${booking.lot}</strong></div>
    <div class="row"><span>Slot</span><strong>${booking.slot}</strong></div>
    <div class="row"><span>Date & Time</span><strong>${booking.date} · ${booking.time}</strong></div>
    <div class="row"><span>Vehicle</span><strong>${booking.vehicle || "KA 01 AB 1234"}</strong></div>
    <div class="row"><span>Transaction ID</span><strong>${booking.tx}</strong></div>
    <div class="guide"><strong>Indoor Bay Guide (${booking.slot}):</strong> ${bayGuide}</div>
    <div class="footer">
      <p>Entry Gate Directions: <a href="${mapsUrl}">${mapsUrl}</a></p>
      <p>Press Ctrl+P / Cmd+P to save as PDF</p>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([ticketHtml], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ParkEase-Ticket-${booking.id}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast(`E-Ticket ${booking.id} downloaded!`);
  };

  const handleWhatsAppShare = () => {
    const mapsUrl = getGoogleMapsNavUrl(booking);
    const bayGuide = getSlotWayfinding(booking.slot);
    const message = [
      `*ParkEase Parking E-Ticket*`,
      `Status: Confirmed`,
      ``,
      `*Booking ID:* ${booking.id}`,
      `*Parking Lot:* ${booking.lot}`,
      `*Slot:* ${booking.slot}`,
      `*Date & Time:* ${booking.date} · ${booking.time}`,
      `*Vehicle:* ${booking.vehicle || "KA 01 AB 1234"}`,
      `*Transaction ID:* ${booking.tx}`,
      ``,
      `*Bay Guide:* ${bayGuide}`,
      `*Navigate to Gate:* ${mapsUrl}`,
    ].join("\n");

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="container" style={{ padding: "48px 16px", maxWidth: "640px" }}>
        <div className="pay-card" style={{ textAlign: "center", padding: "36px 28px" }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "#dcfce7",
              color: "#16a34a",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              marginBottom: 16,
            }}
          >
            <Icon name="check" size={28} />
          </div>
          <span className="kicker">Payment successful</span>
          <h1>Spot reserved!</h1>
          <p>Show this e-ticket QR or booking ID at the entry gate.</p>

          <div
            style={{
              background: "#f8fafc",
              borderRadius: 16,
              padding: 20,
              margin: "24px 0",
              textAlign: "left",
              display: "grid",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Booking ID</span>
              <strong>{booking.id}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Parking Lot</span>
              <strong>{booking.lot}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Slot</span>
              <strong>{booking.slot}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Date & Time</span>
              <strong>
                {booking.date} · {booking.time}
              </strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Vehicle</span>
              <strong>{booking.vehicle || "KA 01 AB 1234"}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>Transaction ID</span>
              <strong>{booking.tx}</strong>
            </div>
            <div
              style={{
                marginTop: 6,
                paddingTop: 12,
                borderTop: "1px dashed #cbd5e1",
                fontSize: 13,
                color: "#334155",
              }}
            >
              <strong>Indoor Bay Guide ({booking.slot}):</strong>{" "}
              {getSlotWayfinding(booking.slot)}
            </div>
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <a
              href={getGoogleMapsNavUrl(booking)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn outline"
              style={{
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <Icon name="pin" size={18} /> Navigate in Google Maps ↗
            </a>
            <Button onClick={handleDownload}>
              <Icon name="download" size={18} /> Download E-Ticket
            </Button>
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="btn"
              style={{
                background: "#16a34a",
                color: "#ffffff",
                border: "none",
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                cursor: "pointer",
              }}
            >
              <Icon name="phone" size={18} /> Share on WhatsApp
            </button>
            <Button variant="outline" onClick={() => go("bookings")}>
              View My Bookings
            </Button>
          </div>
        </div>
      </main>
    </>
  );
}

function Bookings({
  go,
  bookings,
  onCancel,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  bookings: BookingItem[];
  onCancel: (id: string) => void;
  user: any;
  onLogout: () => void;
}) {
  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="container" style={{ padding: "40px 16px" }}>
        <div className="section-head">
          <div>
            <span className="kicker">Your passes</span>
            <h1>My Bookings</h1>
          </div>
          <Button onClick={() => go("results")}>
            <Icon name="plus" size={18} /> New Booking
          </Button>
        </div>

        <div style={{ display: "grid", gap: 16 }}>
          {bookings.map((b) => (
            <div
              key={b.id}
              className="pay-card"
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 16,
              }}
            >
              <div>
                <div style={{ display: "flex", gap: 10, alignItems: "center", marginBottom: 6 }}>
                  <strong>{b.id}</strong>
                  <span
                    className="open-badge"
                    style={{
                      background:
                        b.status === "Confirmed"
                          ? "#dcfce7"
                          : b.status === "Cancelled"
                          ? "#fee2e2"
                          : "#e2e8f0",
                      color:
                        b.status === "Confirmed"
                          ? "#166534"
                          : b.status === "Cancelled"
                          ? "#991b1b"
                          : "#334155",
                    }}
                  >
                    {b.status}
                  </span>
                </div>
                <h3 style={{ margin: "4px 0" }}>{b.lot}</h3>
                <p style={{ margin: 0, opacity: 0.8 }}>
                  Slot <strong>{b.slot}</strong> · {b.date} · {b.time}
                </p>
              </div>
              <div style={{ display: "flex", gap: 10 }}>
                {b._id && (
                  <Button
                    variant="outline"
                    onClick={() => window.open(getTicketDownloadUrl(b._id!), "_blank")}
                  >
                    <Icon name="download" size={16} /> Ticket
                  </Button>
                )}
                {b.status === "Confirmed" && (
                  <Button variant="danger" onClick={() => onCancel(b.id)}>
                    Cancel
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}

function Login({
  go,
  onLoginSuccess,
  toast,
}: {
  go: (s: Screen) => void;
  onLoginSuccess: (u: any) => void;
  toast: (m: string) => void;
}) {
  const [name, setName] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [demoHint, setDemoHint] = useState("123456");
  const [step, setStep] = useState<"send" | "verify">("send");
  const [busy, setBusy] = useState(false);

  const sendOtp = async () => {
    if (!identifier.trim()) {
      toast("Enter your email or mobile number");
      return;
    }
    setBusy(true);
    const trimmed = identifier.trim();
    const displayName =
      name.trim() ||
      (trimmed.includes("@") ? trimmed.split("@")[0] : `Driver ${trimmed.slice(-4)}`);

    try {
      const payload = trimmed.includes("@")
        ? { email: trimmed, name: displayName }
        : { phone: trimmed, name: displayName };
      const res = await apiRequest("/auth/send-otp", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      const serverOtp = res?.otp || res?.devOtp || res?.code || res?.data?.otp;
      if (serverOtp) {
        setDemoHint(String(serverOtp));
        setOtp(String(serverOtp));
        toast(`OTP generated: ${serverOtp}`);
      } else {
        setDemoHint("123456");
        toast("OTP sent! Use 123456 if testing without SMS");
      }
      setStep("verify");
    } catch {
      setDemoHint("123456");
      setOtp("123456");
      toast("Demo mode active — use OTP 123456 to sign in");
      setStep("verify");
    } finally {
      setBusy(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp.trim()) {
      toast("Enter the 6-digit OTP");
      return;
    }
    setBusy(true);
    const trimmed = identifier.trim();
    const displayName =
      name.trim() ||
      (trimmed.includes("@") ? trimmed.split("@")[0] : `Driver ${trimmed.slice(-4)}`);

    try {
      const payload = trimmed.includes("@")
        ? { email: trimmed, otp: otp.trim(), name: displayName }
        : { phone: trimmed, otp: otp.trim(), name: displayName };
      const res = await apiRequest("/auth/verify-otp", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res?.token || res?.accessToken) {
        setToken(res.token || res.accessToken);
      }
      onLoginSuccess(
        res?.user || {
          name: displayName,
          email: trimmed.includes("@") ? trimmed : undefined,
          phone: !trimmed.includes("@") ? trimmed : undefined,
        }
      );
      toast(`Welcome, ${displayName}!`);
      go("home");
    } catch (err: any) {
      if (otp.trim() === demoHint || otp.trim() === "123456") {
        const localUser = {
          id: `user_${Date.now()}`,
          name: displayName,
          email: trimmed.includes("@") ? trimmed : undefined,
          phone: !trimmed.includes("@") ? trimmed : undefined,
        };
        try {
          localStorage.setItem("parkease_user", JSON.stringify(localUser));
        } catch {}
        onLoginSuccess(localUser);
        toast(`Signed in as ${displayName}`);
        go("home");
      } else {
        toast(err.message || `Invalid OTP (try ${demoHint})`);
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="container" style={{ padding: "60px 16px", maxWidth: "440px" }}>
      <div style={{ marginBottom: 24, textAlign: "center" }}>
        <Logo onClick={() => go("home")} />
      </div>
      <div className="pay-card" style={{ padding: 28 }}>
        <span className="kicker">Welcome back</span>
        <h1>Sign in to ParkEasy</h1>
        <p style={{ opacity: 0.75 }}>Manage bookings, e-tickets, and saved vehicles.</p>

        {step === "send" ? (
          <>
            <label className="form-label" style={{ marginTop: 16 }}>
              Your Name (optional for new accounts)
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Shashank Poola"
              />
            </label>
            <label className="form-label" style={{ marginTop: 12 }}>
              Email or Mobile Number
              <input
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="you@example.com or +919876543210"
              />
            </label>
            <Button className="full" onClick={sendOtp} disabled={busy}>
              {busy ? "Sending OTP..." : "Send OTP"} <Icon name="arrow" />
            </Button>
          </>
        ) : (
          <>
            <div
              style={{
                background: "#eff6ff",
                color: "#1e40af",
                padding: "10px 12px",
                borderRadius: 10,
                fontSize: 13,
                marginTop: 14,
              }}
            >
              Test / Dev OTP: <strong>{demoHint}</strong>
            </div>
            <label className="form-label" style={{ marginTop: 14 }}>
              Enter OTP sent to {identifier}
              <input
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
              />
            </label>
            <Button className="full" onClick={verifyOtp} disabled={busy}>
              {busy ? "Verifying..." : "Verify & Continue"} <Icon name="check" />
            </Button>
            <button
              className="back-link"
              style={{ marginTop: 12 }}
              onClick={() => setStep("send")}
            >
              Change email / phone
            </button>
          </>
        )}
      </div>
    </main>
  );
}

function Admin({
  go,
  lots,
  bookings,
  user,
  onLogout,
}: {
  go: (s: Screen) => void;
  lots: Lot[];
  bookings: BookingItem[];
  user: any;
  onLogout: () => void;
}) {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    apiRequest("/admin/overview")
      .then((data) => setStats(data))
      .catch(() => {});
  }, []);

  const totalLots = stats?.totalLots ?? lots.length;
  const totalBookings = stats?.totalBookings ?? bookings.length;
  const revenue = stats?.totalRevenue ?? bookings.length * 141;

  return (
    <>
      <Header go={go} user={user} onLogout={onLogout} />
      <main className="container" style={{ padding: "40px 16px" }}>
        <div className="section-head">
          <div>
            <span className="kicker">Partner Portal</span>
            <h1>Admin Overview</h1>
          </div>
          <Button variant="outline" onClick={() => go("home")}>
            Back to Driver View
          </Button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: 16,
            marginBottom: 28,
          }}
        >
          <div className="pay-card">
            <span>Active Lots</span>
            <h2>{totalLots}</h2>
          </div>
          <div className="pay-card">
            <span>Total Bookings</span>
            <h2>{totalBookings}</h2>
          </div>
          <div className="pay-card">
            <span>Total Revenue</span>
            <h2>₹{revenue.toLocaleString("en-IN")}</h2>
          </div>
        </div>

        <div className="pay-card">
          <h2>Recent Bookings</h2>
          <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
            {(stats?.recentBookings || bookings).slice(0, 6).map((b: any, idx: number) => (
              <div
                key={b.id || b._id || idx}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  paddingBottom: 10,
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <span>
                  <strong>{b.id || b.bookingCode || `PKG-${idx + 1}`}</strong> ·{" "}
                  {b.lot?.name || b.lot || "Phoenix Marketcity"}
                </span>
                <span>{b.status || "Confirmed"}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [lots, setLots] = useState<Lot[]>(fallbackLots);
  const [loadingLots, setLoadingLots] = useState<boolean>(false);
  const [selectedLot, setSelectedLot] = useState<Lot>(fallbackLots[0]);
  const [selectedSlot, setSelectedSlot] = useState<string>("B12");
  const [vehicleType, setVehicleType] = useState<string>("Car");
  const [holdId, setHoldId] = useState<string | null>(null);
  const [query, setQuery] = useState<string>("Bengaluru");
  const [bookings, setBookings] = useState<BookingItem[]>(fallbackBookings);
  const [user, setUser] = useState<any>(null);
  const [toastMsg, setToastMsg] = useState<string>("");

  const toast = (m: string) => {
    setToastMsg(m);
    setTimeout(() => setToastMsg(""), 3200);
  };

  const fetchLots = () => {
    setLoadingLots(true);
    apiRequest("/lots")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.lots || [];
        if (list.length) {
          const normalized = list.map(normalizeLot);
          setLots(normalized);
          setSelectedLot((prev) => normalized.find((n: Lot) => n.name === prev.name) || normalized[0]);
        }
      })
      .catch(() => {})
      .finally(() => setLoadingLots(false));
  };

  useEffect(() => {
    fetchLots();
    apiRequest("/auth/me")
      .then((u) => {
        if (u && (u._id || u.id || u.email || u.phone)) setUser(u);
      })
      .catch(() => {});
    apiRequest("/bookings")
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.bookings || [];
        if (list.length) setBookings(list.map(normalizeBooking));
      })
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    setToken(null);
    setUser(null);
    toast("Logged out");
  };

  const handleCancelBooking = (id: string) => {
    const target = bookings.find((b) => b.id === id);
    if (target) {
      try {
        const saved = JSON.parse(localStorage.getItem("parkease_booked_slots") || "{}");
        if (saved[target.lot]) {
          saved[target.lot] = saved[target.lot].filter(
            (s: string) => s !== target.slot.toUpperCase()
          );
          localStorage.setItem("parkease_booked_slots", JSON.stringify(saved));
        }
      } catch {}
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: "Cancelled" } : b))
    );
    toast(`Booking ${id} cancelled`);
  };

  return (
    <>
      {screen === "home" && (
        <Home
          go={setScreen}
          lots={lots}
          selectLot={setSelectedLot}
          query={query}
          setQuery={setQuery}
          user={user}
          onLogout={handleLogout}
          vehicleType={vehicleType}
          setVehicleType={setVehicleType}
        />
      )}
      {screen === "results" && (
        <Results
          go={setScreen}
          lots={lots}
          loading={loadingLots}
          selectLot={setSelectedLot}
          query={query}
          setQuery={setQuery}
          onRefresh={fetchLots}
          user={user}
          onLogout={handleLogout}
        />
      )}
      {screen === "details" && (
        <Details
          go={setScreen}
          lot={selectedLot}
          user={user}
          onLogout={handleLogout}
          vehicleType={vehicleType}
        />
      )}
      {screen === "slots" && (
        <Slots
          go={setScreen}
          lot={selectedLot}
          selectedSlot={selectedSlot}
          setSelectedSlot={setSelectedSlot}
          setHoldId={setHoldId}
          toast={toast}
          user={user}
          onLogout={handleLogout}
          bookings={bookings}
          vehicleType={vehicleType}
          setVehicleType={setVehicleType}
        />
      )}
      {screen === "payment" && (
        <Payment
          go={setScreen}
          toast={toast}
          lot={selectedLot}
          selectedSlot={selectedSlot}
          holdId={holdId}
          onBookingCreated={(b) => setBookings((prev) => [b, ...prev])}
          user={user}
          onLogout={handleLogout}
          vehicleType={vehicleType}
        />
      )}
      {screen === "confirmation" && (
        <Confirmation
          go={setScreen}
          booking={bookings[0]}
          toast={toast}
          user={user}
          onLogout={handleLogout}
        />
      )}
      {screen === "bookings" && (
        <Bookings
          go={setScreen}
          bookings={bookings}
          onCancel={handleCancelBooking}
          user={user}
          onLogout={handleLogout}
        />
      )}
      {screen === "login" && (
        <Login go={setScreen} onLoginSuccess={(u) => setUser(u)} toast={toast} />
      )}
      {screen === "admin" && (
        <Admin
          go={setScreen}
          lots={lots}
          bookings={bookings}
          user={user}
          onLogout={handleLogout}
        />
      )}
      {toastMsg && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            right: 24,
            background: "#0f172a",
            color: "#fff",
            padding: "12px 18px",
            borderRadius: 12,
            boxShadow: "0 10px 25px rgba(0,0,0,0.2)",
            zIndex: 9999,
          }}
        >
          {toastMsg}
        </div>
      )}
    </>
  );
}
