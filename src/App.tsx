import { useEffect, useMemo, useRef, useState } from "react";
import { matchPath, useLocation, useNavigate } from "react-router-dom";
import "./styles/global.css";
import { AdminPage } from "./components/AdminPage";
import { CallConfirmationModal } from "./components/CallConfirmationModal";
import { ContactInfoPage, ContactNumber } from "./components/ContactInfoPage";
import { FacultyPage } from "./components/FacultyPage";
import type { IconName, Resource } from "./types/resource";
import resourceSeedData from "../data/resources.seed.json";

type Page = "home" | "resources" | "detail" | "contact" | "faculty" | "admin" | "notFound";

const guidedOptions: { label: string; type: Resource["type"] }[] = [
  { label: "My mental or emotional health", type: "Mental health" },
  { label: "A physical health concern", type: "Physical health" },
  { label: "Something happened and I need support", type: "Safety & support" },
  { label: "Building healthier habits", type: "Wellbeing" }
];

const iconNames = new Set<IconName>([
  "arrow", "calendar", "chat", "chevron", "clock", "heart", "location",
  "menu", "phone", "search", "shield", "spark", "user", "x"
]);
const resourceTints = new Set<Resource["tint"]>(["lavender", "mint", "peach", "blue"]);

function isIconName(value: string): value is IconName {
  return iconNames.has(value as IconName);
}

function isResourceTint(value: string): value is Resource["tint"] {
  return resourceTints.has(value as Resource["tint"]);
}

const bundledResources: Resource[] = resourceSeedData
  .filter((resource) => resource.isActive)
  .map((resource) => {
    if (!isIconName(resource.icon) || !isResourceTint(resource.tint)) {
      throw new Error(`Bundled resource ${resource.id} has an unsupported icon or tint.`);
    }
    return { ...resource, icon: resource.icon, tint: resource.tint };
  });

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    arrow: (
      <>
        <path d="M5 12h14" />
        <path d="m13 6 6 6-6 6" />
      </>
    ),
    calendar: (
      <>
        <rect x="3" y="5" width="18" height="16" rx="2" />
        <path d="M16 3v4M8 3v4M3 10h18" />
      </>
    ),
    chat: <path d="M21 15a4 4 0 0 1-4 4H8l-5 3V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4Z" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    heart: <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />,
    location: (
      <>
        <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" />
        <circle cx="12" cy="10" r="2.5" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.7 19.7 0 0 1-8.6-3.1 19.3 19.3 0 0 1-6-6A19.7 19.7 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.8.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />,
    search: (
      <>
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-4-4" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
        <path d="m9 12 2 2 4-4" />
      </>
    ),
    spark: <path d="m12 3 1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3ZM5 15l.7 2.3L8 18l-2.3.7L5 21l-.7-2.3L2 18l2.3-.7L5 15Z" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 22a8 8 0 0 1 16 0" />
      </>
    ),
    x: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    )
  };

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
}

function Button({
  children,
  kind = "primary",
  onClick,
  icon
}: {
  children: React.ReactNode;
  kind?: "primary" | "secondary" | "text";
  onClick?: () => void;
  icon?: IconName;
}) {
  return (
    <button className={`btn btn-${kind}`} onClick={onClick}>
      {children}
      {icon && <Icon name={icon} size={18} />}
    </button>
  );
}

function Logo({ onClick }: { onClick: () => void }) {
  return (
    <button className="brand" onClick={onClick} aria-label="Panther Care home">
      <span className="brand-mark"><span>+</span></span>
      <span><b>Panther Care</b><small>FIU Student Health & Wellness</small></span>
    </button>
  );
}

function ResourceCard({
  resource,
  onOpen,
  showStats = false
}: {
  resource: Resource;
  onOpen: () => void;
  showStats?: boolean;
}) {
  return (
    <article className="resource-card">
      <div className={`resource-icon ${resource.tint}`}>
        <Icon name={resource.icon} size={25} />
      </div>
      <span className="eyebrow">{resource.type}</span>
      <h3>{resource.title}</h3>
      <p>{resource.blurb}</p>
      <div className="meta">
        <span><Icon name="location" size={16} />{resource.location}</span>
        <span><Icon name="clock" size={16} />{resource.availability}</span>
        {showStats && <span>{resource.viewCount ?? 0} views · {resource.searchCount ?? 0} searches</span>}
      </div>
      <button className="card-link" onClick={onOpen}>
        View resource <Icon name="arrow" size={17} />
      </button>
    </article>
  );
}

function App() {
  const location = useLocation();
  const navigate = useNavigate();
  const [resources, setResources] = useState<Resource[]>(bundledResources);
  const [resourcesLoading, setResourcesLoading] = useState(true);
  const pendingViews = useRef(new Set<number>());
  const resourceMatch = matchPath("/resources/:resourceId", location.pathname);
  const selected = resources.find(
    (resource) => resource.id === Number(resourceMatch?.params.resourceId)
  );
  const page: Page =
    location.pathname === "/"
      ? "home"
      : location.pathname === "/resources"
        ? "resources"
        : location.pathname === "/contact"
          ? "contact"
          : location.pathname === "/faculty"
            ? "faculty"
            : location.pathname === "/admin"
              ? "admin"
          : resourceMatch
            ? "detail"
            : "notFound";
  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("q") ?? "";
  const requestedFilter = queryParams.get("type");
  const filter: "All" | Resource["type"] =
    guidedOptions.some((option) => option.type === requestedFilter)
      ? requestedFilter as Resource["type"]
      : "All";
  const [guide, setGuide] = useState(false);
  const [menu, setMenu] = useState(false);
  const [callModal, setCallModal] = useState<{ isOpen: boolean; phone: string; title?: string; isEmergency?: boolean }>({
    isOpen: false,
    phone: "",
    title: undefined,
    isEmergency: false,
  });

  const contactNumbers: ContactNumber[] = [
    {
      number: "305-348-2277",
      title: "General Support",
      description: "Counseling & Psychological Services, Student Health Clinics, and general FIU health questions.",
      available: "During business hours",
    },
    {
      number: "305-348-2401",
      title: "Student Health Clinics",
      description: "Schedule appointments for primary care, immunizations, and lab services.",
      available: "Monday - Friday",
    },
    {
      number: "305-348-3050",
      title: "Victim Empowerment Program",
      description: "Free, confidential support and advocacy for students in crisis.",
      isEmergency: false,
      available: "24/7 support available",
    },
    {
      number: "305-348-2797",
      title: "Healthy Living Program",
      description: "Wellness coaching, nutrition planning, and stress-management support.",
      available: "Weekdays",
    },
    {
      number: "988",
      title: "Crisis Support Line",
      description: "National Suicide & Crisis Lifeline. Free, confidential support for anyone in distress.",
      isEmergency: true,
      available: "24/7 - Call or text",
    },
  ];

  const filtered = useMemo(
    () =>
      resources.filter((r) =>
        (filter === "All" || r.type === filter) &&
        `${r.title} ${r.type} ${r.category} ${r.blurb} ${r.location} ${r.services.join(" ")} ${(r.keywords ?? []).join(" ")}`
          .toLowerCase()
          .includes(search.toLowerCase())
      ),
    [resources, search, filter]
  );
  const popularResources = useMemo(
    () => [...resources]
      .sort((left, right) => (right.viewCount ?? 0) - (left.viewCount ?? 0) || left.title.localeCompare(right.title))
      .slice(0, 3),
    [resources]
  );

  useEffect(() => {
    if (page === "admin" || page === "contact") return;
    const controller = new AbortController();

    fetch("/api/resources", { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Resource API returned HTTP ${response.status}`);
        }
        return response.json() as Promise<Resource[]>;
      })
      .then((items) => {
        if (!Array.isArray(items)) {
          throw new Error("Resource API returned an invalid response.");
        }
        if (items.length === 0) {
          setResources(bundledResources);
          console.warn("Resource API returned no active records; using bundled resources.");
        } else {
          setResources(items);
        }
        setResourcesLoading(false);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) return;
        console.error("Unable to load resources; using bundled fallback:", error);
        setResources(bundledResources);
        setResourcesLoading(false);
      });

    return () => controller.abort();
  }, [page]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [location.pathname]);

  useEffect(() => {
    if (page !== "detail" || !selected || pendingViews.current.has(selected.id)) return;
    pendingViews.current.add(selected.id);

    fetch(`/api/resources/${selected.id}/view`, { method: "POST" })
      .then((response) => {
        if (!response.ok) throw new Error(`View tracking returned HTTP ${response.status}`);
        return response.json() as Promise<{ viewCount: number }>;
      })
      .then(({ viewCount }) => {
        setResources((current) => current.map((resource) =>
          resource.id === selected.id ? { ...resource, viewCount } : resource
        ));
      })
      .catch((error: unknown) => {
        console.error("Unable to record resource view:", error);
      })
      .finally(() => {
        pendingViews.current.delete(selected.id);
      });
  }, [page, selected?.id]);

  const navigateTo = (path: string) => {
    setMenu(false);
    navigate(path);
  };

  const trackSearch = (value: string) => {
    const normalized = value.trim().toLowerCase();
    if (!normalized) return;
    const matchedIds = resources
      .filter((resource) =>
        `${resource.title} ${resource.type} ${resource.category} ${resource.blurb} ${resource.location} ${resource.services.join(" ")} ${(resource.keywords ?? []).join(" ")}`
          .toLowerCase()
          .includes(normalized)
      )
      .map((resource) => resource.id);
    if (matchedIds.length === 0) return;

    fetch("/api/resources/search-count", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resourceIds: matchedIds })
    }).then((response) => {
      if (!response.ok) throw new Error(`Search tracking returned HTTP ${response.status}`);
    }).catch((error: unknown) => {
      console.error("Unable to record resource search counts:", error);
    });
  };

  const updateResourceQuery = (
    updates: { search?: string; type?: string },
    replace = false
  ) => {
    const params = new URLSearchParams(location.search);
    if (updates.search !== undefined) {
      if (updates.search) params.set("q", updates.search);
      else params.delete("q");
    }
    if (updates.type !== undefined) {
      if (updates.type === "All") params.delete("type");
      else params.set("type", updates.type);
    }
    const query = params.toString();
    navigate(
      { pathname: "/resources", search: query ? `?${query}` : "" },
      { replace }
    );
  };

  const resourcesPath = () => {
    const params = new URLSearchParams();
    if (search) params.set("q", search);
    if (filter !== "All") params.set("type", filter);
    const query = params.toString();
    return `/resources${query ? `?${query}` : ""}`;
  };

  useEffect(() => {
    if (!guide) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setGuide(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [guide]);

  const openGuide = () => {
    setGuide(true);
    setMenu(false);
  };

  const selectNeed = (type: Resource["type"]) => {
    setGuide(false);
    navigateTo(`/resources?type=${encodeURIComponent(type)}`);
  };

  const openResource = (resource: Resource) => {
    navigateTo(`/resources/${resource.id}`);
  };

  const handleCallClick = (phoneNumber: string, isEmergency: boolean = false, title?: string) => {
    setCallModal({
      isOpen: true,
      phone: phoneNumber,
      title: title,
      isEmergency: isEmergency,
    });
  };

  const handleCallConfirm = () => {
    window.location.href = `tel:${callModal.phone}`;
    setCallModal({ isOpen: false, phone: "", title: undefined, isEmergency: false });
  };

  const handleCallCancel = () => {
    setCallModal({ isOpen: false, phone: "", title: undefined, isEmergency: false });
  };

  return (
    <div className="app-shell">
      <div className="urgent-bar">
        <span>Need help right now?</span>
        <button 
          onClick={() => handleCallClick("305-348-2277", false, "General Support")}
          style={{ background: 'none', border: 'none', color: 'white', textDecoration: 'underline', cursor: 'pointer' }}
        >
          Call 305-348-2277
        </button>
        <span className="divider">or</span>
        <button 
          onClick={() => handleCallClick("988", true, "Crisis Support Line")}
          style={{ background: 'none', border: 'none', color: 'var(--gold)', textDecoration: 'underline', cursor: 'pointer' }}
        >
          Get crisis support
        </button>
      </div>

      <header>
        <Logo onClick={() => navigateTo("/")} />
        <nav className={menu ? "open" : ""}>
          <button className={page === "home" ? "active" : ""} onClick={() => navigateTo("/")}>Home</button>
          <button className={page === "resources" ? "active" : ""} onClick={() => navigateTo(resourcesPath())}>Find care</button>
          <button className={page === "contact" ? "active" : ""} onClick={() => navigateTo("/contact")}>Contact numbers</button>
          <button className={page === "faculty" ? "active" : ""} onClick={() => navigateTo("/faculty")}>Faculty</button>
          <button className={page === "admin" ? "active" : ""} onClick={() => navigateTo("/admin")}>Admin</button>
          <button onClick={openGuide}>Not sure where to start?</button>
        </nav>
        <div className="header-actions">
          <button className="icon-button" aria-label="Search" onClick={() => navigateTo(resourcesPath())}><Icon name="search" /></button>
        </div>
        <button className="mobile-menu" aria-label="Open menu" onClick={() => setMenu(!menu)}>
          <Icon name={menu ? "x" : "menu"} />
        </button>
      </header>

      {page === "home" && (
        <main>
          <section className="hero">
            <div className="hero-copy">
              <span className="kicker"><Icon name="spark" size={16} /> Care for every part of you</span>
              <h1>Your wellbeing,<br /><em>all in one place.</em></h1>
              <p>
                Explore free and low-cost health resources available to you as an FIU student.
                Simple, confidential, and here when you need it.
              </p>
              <div className="hero-actions">
                <Button icon="arrow" onClick={() => navigateTo(resourcesPath())}>Find a resource</Button>
                <button className="btn btn-secondary" onClick={openGuide}>
                  Help me choose
                </button>
              </div>
              <div className="trust-row">
                <span><Icon name="shield" size={17} /> Confidential</span>
                <span>No referral needed</span>
                <span>Made for FIU students</span>
              </div>
            </div>
            <div className="hero-visual">
              <img src="https://images.unsplash.com/photo-1619512673224-91cfb2688284?auto=format&fit=crop&w=1000&q=85" alt="University students spending time together on campus" />
              <div className="float-card">
                <div className="float-icon"><Icon name="heart" /></div>
                <div>
                  <b>You don’t have to figure it out alone.</b>
                  <span>We’ll help you find the right next step.</span>
                </div>
              </div>
              <div className="shape shape-one" />
              <div className="shape shape-two" />
            </div>
          </section>

          <section className="quick-find">
            <div>
              <span className="section-label">START HERE</span>
              <h2>What can we help with?</h2>
            </div>
            <div className="quick-grid">
              {[
                ["I’m feeling anxious or overwhelmed", "chat", "Mental health"],
                ["I don’t feel well", "heart", "Physical health"],
                ["I need support after something happened", "shield", "Safety & support"],
                ["I want to feel healthier", "spark", "Wellbeing"]
              ].map(([label, icon, type]) => (
                <button key={label} className="quick-card" onClick={() => selectNeed(type as Resource["type"])}>
                  <span><Icon name={icon as IconName} /></span>
                  <b>{label}</b>
                  <small>{type}</small>
                </button>
              ))}
            </div>
          </section>

          <section className="emergency-section" aria-labelledby="emergency-heading">
            <div>
              <span className="section-label">IMMEDIATE SUPPORT</span>
              <h2 id="emergency-heading">Need help right now?</h2>
              <p>
                If someone is in immediate danger or needs urgent medical help, call 911.
                For emotional crisis support, call or text 988, available 24/7.
              </p>
            </div>
            <div className="emergency-actions">
              <a className="btn btn-primary" href="tel:911">Call 911</a>
              <button
                className="btn btn-secondary"
                type="button"
                onClick={() => handleCallClick("988", true, "Crisis Support Line")}
              >
                Call or text 988
              </button>
            </div>
          </section>

          <section className="featured">
            <div className="section-heading">
              <div>
                <span className="section-label">STUDENT ACTIVITY</span>
                <h2>Most viewed resources</h2>
              </div>
              <button onClick={() => navigateTo(resourcesPath())}>View all resources <Icon name="chevron" size={16} /></button>
            </div>
            <div className="resource-grid">
              {resourcesLoading && resources.length === 0 ? (
                <p>Loading resources…</p>
              ) : resources.length === 0 ? (
                <p>No resources are available yet.</p>
              ) : (
                popularResources.map((r) => (
                  <ResourceCard key={r.id} resource={r} onOpen={() => openResource(r)} showStats />
                ))
              )}
            </div>
          </section>

          <section className="guided">
            <div className="guided-art" aria-hidden="true">
              <div className="orbit orbit-a" />
              <div className="orbit orbit-b" />
              <div className="guided-icon"><Icon name="spark" size={38} /></div>
            </div>
            <div>
              <span className="section-label">A LITTLE GUIDANCE</span>
              <h2>Not sure where to start?</h2>
              <p>
                Choose what feels most important right now. We’ll point you toward
                resources that may be a good fit. Your answers aren’t saved.
              </p>
              <Button icon="arrow" onClick={openGuide}>Help me find support</Button>
            </div>
          </section>
        </main>
      )}

      {page === "resources" && (
        <main className="listing-page">
          <section className="listing-head">
            <span className="section-label">RESOURCE DIRECTORY</span>
            <h1>Find the care that fits.</h1>
            <p>Search support available to all currently enrolled FIU students.</p>
            <form className="search-box" role="search" aria-label="Search resources" onSubmit={(event) => {
              event.preventDefault();
              trackSearch(search);
            }}>
              <Icon name="search" />
              <input
                type="search"
                aria-label="Search by need, service, or keyword"
                value={search}
                onChange={(e) => updateResourceQuery({ search: e.target.value }, true)}
                placeholder="Search by need, service, or keyword"
              />
              <span>⌘ K</span>
            </form>
          </section>
          <section className="listing-content">
            <div className="filters">
              <b>Filter by</b>
              {["All", "Mental health", "Physical health", "Safety & support", "Wellbeing"].map((type) => (
                <button
                  key={type}
                  className={filter === type ? "selected" : ""}
                  onClick={() => updateResourceQuery({ type })}
                >
                  {type}
                </button>
              ))}
            </div>
            <div className="results">
              <div className="results-head">
                <h2>{filtered.length} resources</h2>
                <span>Available to FIU students</span>
              </div>
              <div className="resource-grid">
                {resourcesLoading && resources.length === 0 ? (
                  <p>Loading resources…</p>
                ) : resources.length === 0 ? (
                  <p>No resources are available yet.</p>
                ) : filtered.length === 0 ? (
                  <p>No resources match your search.</p>
                ) : (
                  filtered.map((r) => (
                    <ResourceCard key={r.id} resource={r} onOpen={() => openResource(r)} />
                  ))
                )}
              </div>
            </div>
          </section>
        </main>
      )}

      {page === "detail" && (
        <main className="detail-page">
          {resourcesLoading && resources.length === 0 ? (
            <p>Loading resource…</p>
          ) : (
            <>
              {!selected ? (
                <section className="section">
                  <h1>Resource not found</h1>
                  <button className="btn btn-secondary" onClick={() => navigateTo("/resources")}>Browse all resources</button>
                </section>
              ) : (
                <>
              <button className="back-link" onClick={() => navigateTo(resourcesPath())}>← Back to all resources</button>
              <div className="detail-layout">
                <article className="detail-main">
                  <div className={`resource-icon large ${selected.tint}`}>
                    <Icon name={selected.icon} size={30} />
                  </div>
                  <span className="eyebrow">{selected.type}</span>
                  <h1>{selected.title}</h1>
                  <p className="lead">{selected.blurb}</p>
                  <hr />
                  <h3>Services</h3>
                  <ul>
                    {selected.services.map((service) => <li key={service}>{service}</li>)}
                  </ul>
                  <h3>Location and hours</h3>
                  <dl className="detail-info">
                    <dt>Location</dt>
                    <dd>{selected.location || "Contact the service for location details."}</dd>
                    <dt>Hours</dt>
                    <dd>{selected.hours || "Check the official website for current hours."}</dd>
                    {selected.availability && (
                      <>
                        <dt>Availability</dt>
                        <dd>{selected.availability}</dd>
                      </>
                    )}
                  </dl>
                </article>
                <aside className="action-card">
                  <span className="status-dot">Accepting appointments</span>
                  <h2>Ready to connect?</h2>
                  <button
                    onClick={() => handleCallClick(selected.phone, false, selected.title)}
                    className="btn btn-primary"
                    aria-label={`Call ${selected.title} at ${selected.phone}`}
                  >
                    📞 Call to schedule
                  </button>
                  <a
                    href={selected.website}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary"
                  >
                    🌐 Visit website
                  </a>
                </aside>
              </div>
                </>
              )}
            </>
          )}
        </main>
      )}

      {page === "notFound" && (
        <main className="section">
          <h1>Page not found</h1>
          <button className="btn btn-secondary" onClick={() => navigateTo("/")}>Return home</button>
        </main>
      )}

      {page === "contact" && (
        <ContactInfoPage
          numbers={contactNumbers}
          onCall={handleCallClick}
          onBack={() => navigateTo("/")}
        />
      )}

      {page === "faculty" && (
        <FacultyPage
          resources={resources}
          loading={resourcesLoading}
        />
      )}

      {page === "admin" && <AdminPage />}

      {guide && (
        <div
          className="modal-backdrop"
          onClick={(event) => {
            if (event.target === event.currentTarget) setGuide(false);
          }}
        >
          <section
            className="guide-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-title"
          >
            <button
              className="modal-close"
              onClick={() => setGuide(false)}
              aria-label="Close guided discovery"
              autoFocus
            >
              <Icon name="x" />
            </button>
            <span className="kicker"><Icon name="spark" size={16} /> Let’s find a good starting point</span>
            <h2 id="guide-title">What feels most important right now?</h2>
            <p>Choose the option that comes closest. There’s no wrong answer.</p>
            <div className="guide-options">
              {guidedOptions.map((option, index) => (
                <button key={option.type} onClick={() => selectNeed(option.type)}>
                  <span>{String.fromCharCode(65 + index)}</span>
                  {option.label}
                  <Icon name="chevron" />
                </button>
              ))}
            </div>
            <small><Icon name="shield" size={15} /> Your answers are private and aren’t saved.</small>
          </section>
        </div>
      )}

      <CallConfirmationModal
        isOpen={callModal.isOpen}
        phoneNumber={callModal.phone}
        serviceTitle={callModal.title}
        isEmergency={callModal.isEmergency}
        onConfirm={handleCallConfirm}
        onCancel={handleCallCancel}
        onViewAllNumbers={() => {
          handleCallCancel();
          navigateTo("/contact");
        }}
      />
    </div>
  );
}

export default App;