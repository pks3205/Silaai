import { Capacitor } from "@capacitor/core";
import { deviceApi } from "./deviceStore";
import { exportText, exportBlob } from "./fileExport";
const isDeviceApp = Capacitor.isNativePlatform();
import { svgPattern, exportPatternPDF } from "./patternExport";
import { FitTools } from "./FitTools";
import { garments, steps } from "./content";
import { GarmentArt } from "./GarmentArt";
import React, { useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import {
  Home,
  Sparkles,
  Ruler,
  Scissors,
  FolderOpen,
  Users,
  BookOpen,
  Calculator,
  Settings,
  Bell,
  Search,
  ArrowUpRight,
  ArrowRight,
  Plus,
  ChevronRight,
  X,
  Menu,
  Upload,
  Check,
  Download,
  LogOut,
  Trash2,
  Copy,
  Shirt,
  SlidersHorizontal,
  CircleHelp,
  CheckCircle2,
  Clock,
  LayoutGrid,
  Send,
  ChevronLeft,
  Flower2,
  Grid2X2,
  BriefcaseBusiness,
} from "lucide-react";
import {
  circleSkirt,
  layout,
  calculators,
  calculate,
  extractText,
} from "./engine.js";
import "./style.css";
type RecordData = { id: string; name: string; [key: string]: any };
const api = async (path: string, options: any = {}) => {
  if (isDeviceApp) return deviceApi(path, options);
  const r = await fetch("/api" + path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
  const d = await r.json();
  if (!r.ok) throw Error(d.error || "Request failed");
  return d;
};
function download(name: string, content: string, type = "application/json") {
  void exportText(name, content, type).catch((e: Error) =>
    window.alert("Export could not finish: " + e.message),
  );
}
function App() {
  const [page, setPage] = useState(
      decodeURIComponent(location.hash.slice(1)) || "Home",
    ),
    [mode, setMode] = useState(localStorage.getItem("mode") || "Beginner"),
    [language, setLanguage] = useState("English"),
    [user, setUser] = useState<any>(null),
    [ready, setReady] = useState(false),
    [mobile, setMobile] = useState(false),
    [toast, setToast] = useState(""),
    [modal, setModal] = useState(""),
    [authReturn, setAuthReturn] = useState(""),
    [authMode, setAuthMode] = useState("register"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  useEffect(() => {
    const onHash = () =>
      setPage(decodeURIComponent(location.hash.slice(1)) || "Home");
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  useEffect(() => {
    if (decodeURIComponent(location.hash.slice(1)) !== page)
      location.hash = encodeURIComponent(page);
  }, [page]);
  useEffect(() => {
    if (!modal) return;
    const previous = document.activeElement as HTMLElement;
    const timer = setTimeout(
      () =>
        document
          .querySelector<HTMLElement>(".modal input, .modal button")
          ?.focus(),
      30,
    );
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModal("");
      if (e.key === "Tab") {
        const nodes = Array.from(
          document.querySelectorAll<HTMLElement>(
            ".modal button:not(:disabled),.modal input:not(:disabled),.modal select,.modal textarea",
          ),
        ).filter((n) => n.offsetParent !== null);
        if (!nodes.length) return;
        const i = nodes.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          nodes[nodes.length - 1].focus();
        } else if (!e.shiftKey && i === nodes.length - 1) {
          e.preventDefault();
          nodes[0].focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, [modal]);
  const [profiles, setProfiles] = useState<RecordData[]>([]),
    [projects, setProjects] = useState<RecordData[]>([]),
    [customers, setCustomers] = useState<RecordData[]>([]),
    [orders, setOrders] = useState<RecordData[]>([]),
    [search, setSearch] = useState("");
  const [profile, setProfile] = useState<any>({
      name: "",
      values: { waist: 76, length: 60 },
      confirmed: false,
    }),
    [source, setSource] = useState(""),
    [preview, setPreview] = useState(""),
    [fileName, setFileName] = useState("");
  const [selectedGarment, setSelectedGarment] = useState("Full-circle skirt"),
    [profileId, setProfileId] = useState(""),
    [config, setConfig] = useState({
      waist: 76,
      length: 60,
      ease: 2,
      seam: 1,
      hem: 2,
    }),
    [pattern, setPattern] = useState<any>(null),
    [fabricWidth, setFabricWidth] = useState(150),
    [zoom, setZoom] = useState(1),
    [showGrid, setShowGrid] = useState(true);
  const [activeProject, setActiveProject] = useState<any>(null),
    [step, setStep] = useState(0),
    [calc, setCalc] = useState("Circle skirt"),
    [calcValues, setCalcValues] = useState<number[]>([76, 60]),
    [calcResult, setCalcResult] = useState(""),
    [chat, setChat] = useState<{ role: string; text: string }[]>([]),
    [message, setMessage] = useState(""),
    [filter, setFilter] = useState("All garments");
  const notify = (s: string) => {
    setToast(s);
    setTimeout(() => setToast(""), 4500);
  };
  const navigate = (p: string) => {
    setPage(p);
    setMobile(false);
    setError("");
    setSearch("");
    window.scrollTo(0, 0);
  };
  const refresh = async () => {
    const values = await Promise.all(
      ["profiles", "projects", "customers", "orders"].map((k) =>
        api("/records/" + k),
      ),
    );
    setProfiles(values[0]);
    setProjects(values[1]);
    setCustomers(values[2]);
    setOrders(values[3]);
  };
  useEffect(() => {
    api("/me")
      .then((u) => {
        setUser(u);
        refresh().catch(() => {});
      })
      .catch(() => {})
      .finally(() => setReady(true));
  }, []);
  const save = async (kind: string, data: any) => {
    if (!user) {
      setAuthReturn(modal);
      setModal("auth");
      throw Error(
        "Sign in first to save private records. Your entries will be kept.",
      );
    }
    const r = await api("/records/" + kind, {
      method: "POST",
      body: JSON.stringify(data),
    });
    await refresh();
    return r;
  };
  const run = async (fn: () => any) => {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const newProject = () => {
    setSelectedGarment("Full-circle skirt");
    setModal("project");
  };
  const generate = () => {
    try {
      const p = circleSkirt(config);
      setPattern(p);
      setPage("Pattern workspace");
      notify("Draft calculated · verify a test garment before cutting.");
    } catch (e: any) {
      setError(e.message);
    }
  };
  const remove = async (kind: string, id: string) => {
    if (confirm("Permanently delete this record?"))
      run(async () => {
        await api("/records/" + kind + "/" + id, { method: "DELETE" });
        await refresh();
        notify("Record deleted");
      });
  };
  const pdf = () =>
    run(async () => {
      await exportPatternPDF(pattern);
      notify("PDF exported. Physically verify the calibration square.");
    });
  const nav = [
    {
      section: "YOUR WORKSPACE",
      items: [
        ["Home", Home],
        ["AI Sewing Guru", Sparkles],
        ["Measurement Book", Ruler],
        ["Garment Library", Shirt],
        ["Pattern Studio", Scissors],
        ["My Projects", FolderOpen],
      ],
    },
    {
      section: "LEARN & GROW",
      items: [
        ["Learning Academy", BookOpen],
        ["Sewing Calculators", Calculator],
        ["Fabric & Fit", SlidersHorizontal],
        ["Tailor Business", BriefcaseBusiness],
      ],
    },
  ];
  const pageTitle = page === "Home" ? "Your creative workspace" : page;
  const field = (
    label: string,
    value: any,
    onChange: (v: string) => void,
    type = "text",
  ) => (
    <label className="field">
      {label}
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
    </label>
  );
  const patternPanel = () =>
    pattern ? (
      <div className={"patternCanvas " + (showGrid ? "gridded" : "")}>
        <div
          style={{
            transform: `scale(${zoom})`,
            transformOrigin: "top left",
            width: "100%",
          }}
          dangerouslySetInnerHTML={{ __html: svgPattern(pattern) }}
        />
      </div>
    ) : (
      <div className="empty">
        <Scissors size={40} />
        <h3>Your next pattern starts here</h3>
        <p>
          Choose a measurement profile and configure the circle-skirt draft.
        </p>
        <button className="primary" onClick={() => navigate("Pattern Studio")}>
          Configure a pattern <ArrowRight size={16} />
        </button>
      </div>
    );
  return (
    <div className="app">
      <aside className={mobile ? "sidebar open" : "sidebar"}>
        <a
          className="brand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            navigate("Home");
          }}
        >
          <span className="brandMark">
            <Scissors size={27} />
          </span>
          <span>
            SilaiGuru<span className="ai"> AI</span>
            <small>MEASURE. CREATE. MASTER.</small>
          </span>
        </a>
        <div className="workspaceTag">
          <span className="avatar small">
            {user ? user.name[0].toUpperCase() : "S"}
          </span>
          <div>
            {user ? user.name + "’s studio" : "Your personal studio"}
            <small>Made for your next masterpiece</small>
          </div>
        </div>
        {nav.map((group) => (
          <div className="navGroup" key={group.section}>
            <label>{group.section}</label>
            {group.items.map(([name, Icon]: any) => (
              <button
                key={name}
                className={
                  "navItem " +
                  (page === name ||
                  (name === "Pattern Studio" && page === "Pattern workspace")
                    ? "active"
                    : "")
                }
                onClick={() => navigate(name)}
              >
                <Icon size={19} />
                {name}
                {name === "AI Sewing Guru" && <span className="new">AI</span>}
                {name === "My Projects" && projects.length > 0 && (
                  <span className="count">{projects.length}</span>
                )}
              </button>
            ))}
          </div>
        ))}
        <div className="sidebarBottom">
          <div className="studioNote">
            <Flower2 size={22} />
            <strong>
              A little practice.
              <br />A beautiful possibility.
            </strong>
            <p>Make something uniquely yours.</p>
            <button onClick={() => navigate("Learning Academy")}>
              Explore the academy <ArrowUpRight size={15} />
            </button>
          </div>
          <button
            className="navItem"
            onClick={() => navigate("Help & Settings")}
          >
            <CircleHelp size={18} />
            Help & settings
          </button>
          <button
            className="userRow"
            onClick={() => (user ? navigate("Profile") : setModal("auth"))}
          >
            <span className="avatar">
              {user ? user.name[0].toUpperCase() : "G"}
            </span>
            <span>
              <strong>{user ? user.name : "Welcome, maker"}</strong>
              <small>
                {user ? "Personal workspace" : "Sign in to save your work"}
              </small>
            </span>
            <ChevronRight size={16} />
          </button>
        </div>
      </aside>
      {mobile && <div className="scrim" onClick={() => setMobile(false)} />}
      <div className="mainShell">
        <header className="topbar">
          <button
            className="icon mobileMenu"
            aria-label="Open menu"
            onClick={() => setMobile(true)}
          >
            <Menu />
          </button>
          <div className="breadcrumb">
            Workspace <ChevronRight size={13} />
            <strong>{page === "Home" ? "Overview" : page}</strong>
          </div>
          <div className="topActions">
            <div className="globalSearch">
              <Search size={16} />
              <input
                aria-label="Search workspace"
                placeholder="Search anything…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <kbd>⌘ K</kbd>
              {search && (
                <div className="searchResults">
                  {[
                    ...nav.flatMap((g) => g.items.map((i) => i[0] as string)),
                    "Profile",
                    "Help & Settings",
                  ]
                    .filter((p) =>
                      p.toLowerCase().includes(search.toLowerCase()),
                    )
                    .map((p) => (
                      <button key={p} onClick={() => navigate(p)}>
                        {p}
                        <ArrowUpRight size={14} />
                      </button>
                    ))}
                </div>
              )}
            </div>
            <select
              aria-label="Language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option>English</option>
              <option>हिन्दी</option>
            </select>
            <button
              className="icon notification"
              aria-label="Notifications"
              onClick={() => navigate("Notifications")}
            >
              <Bell size={19} />
              <i />
            </button>
            <button
              className="avatar small"
              onClick={() => (user ? navigate("Profile") : setModal("auth"))}
            >
              {user ? user.name[0].toUpperCase() : "G"}
            </button>
          </div>
        </header>
        <main>
          {isDeviceApp && (
            <div className="infoBanner" role="status">
              Android testing build · Device-only mode. Records stay in this
              app’s storage, not the cloud. No cloud login or AI service is
              connected. Export important records; uninstalling or clearing app
              data removes them. This is not an encrypted customer-data vault.
            </div>
          )}
          <div className="pageHeading">
            <div>
              <div className="eyebrow">
                {page === "Home"
                  ? "A LITTLE INSPIRATION. ENDLESS POSSIBILITIES."
                  : "FROM MEASUREMENT TO MASTERPIECE"}
              </div>
              <h1>
                {page === "Home"
                  ? (language === "हिन्दी"
                      ? "नमस्ते, रचनाकार"
                      : `Hello, ${user ? user.name.split(" ")[0] : "maker"}`) +
                    ""
                  : pageTitle}
              </h1>
              <p>
                {page === "Home"
                  ? "Bring your ideas to life, one thoughtful stitch at a time."
                  : language === "हिन्दी"
                    ? "अपने अगले परिधान को आकार दें।"
                    : "A considered space for every part of your sewing journey."}
              </p>
            </div>
            <div className="headingAction">
              <span className="modeLabel">YOUR MODE</span>
              <div className="modeSwitch">
                {["Beginner", "Professional"].map((m) => (
                  <button
                    className={mode === m ? "selected" : ""}
                    key={m}
                    onClick={() => {
                      setMode(m);
                      localStorage.setItem("mode", m);
                      notify(m + " mode enabled");
                    }}
                  >
                    {m === "Beginner" && <Flower2 size={14} />}
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {error && (
            <div className="alert error" role="alert">
              {error}
              <button
                className="icon"
                aria-label="Dismiss error"
                onClick={() => setError("")}
              >
                <X size={16} />
              </button>
            </div>
          )}
          {page === "Home" && (
            <>
              <section className="hero">
                <div className="heroText">
                  <span className="pill">
                    <Sparkles size={13} /> YOUR PERSONAL SEWING COMPANION
                  </span>
                  <h2>
                    From measurement
                    <br />
                    to <em>masterpiece.</em>
                  </h2>
                  <p>
                    A little guidance. A perfect fit. Your ideas deserve
                    <br className="desktop" /> to become something beautiful.
                  </p>
                  <div className="heroButtons">
                    <button className="primary" onClick={newProject}>
                      <Plus size={17} />
                      Start a new project
                    </button>
                    <button
                      className="textButton"
                      onClick={() => navigate("AI Sewing Guru")}
                    >
                      Meet your AI Guru <ArrowUpRight size={16} />
                    </button>
                  </div>
                  <div className="heroFoot">
                    <span>
                      <CheckCircle2 size={14} />
                      Guided at every step
                    </span>
                    <span>
                      <CheckCircle2 size={14} />
                      Made to your measurements
                    </span>
                  </div>
                </div>
                <div className="heroImage">
                  <img
                    src="/atelier.svg"
                    alt="Original illustration of a burgundy skirt on an atelier dress form with drafting paper and tools"
                  />
                  <div className="imageBadge">
                    <span className="badgeIcon">
                      <Scissors size={18} />
                    </span>
                    <span>
                      Thoughtfully made.<small>Beautifully yours.</small>
                    </span>
                  </div>
                </div>
              </section>
              <div className="quickActions">
                {[
                  [
                    Upload,
                    "Upload measurements",
                    "From paper to your digital book",
                    "Measurement Book",
                  ],
                  [
                    Scissors,
                    "Create a pattern",
                    "Draft with your measurements",
                    "Pattern Studio",
                  ],
                  [
                    Shirt,
                    "Explore garments",
                    "Find your next make",
                    "Garment Library",
                  ],
                  [
                    Calculator,
                    "Sewing calculators",
                    "The little details, calculated",
                    "Sewing Calculators",
                  ],
                ].map(([Icon, title, desc, target]: any) => (
                  <button
                    key={title}
                    onClick={() => {
                      navigate(target);
                      if (title === "Upload measurements") {
                        setProfile({
                          name: "",
                          values: { waist: 76, length: 60 },
                          confirmed: false,
                        });
                        setModal("measurement");
                      }
                    }}
                  >
                    <span className="quickIcon">
                      <Icon size={22} />
                    </span>
                    <strong>{title}</strong>
                    <small>{desc}</small>
                    <ArrowUpRight className="quickArrow" size={16} />
                  </button>
                ))}
              </div>
              <div className="dashboardColumns">
                <div className="dashboardMain">
                  <section className="section">
                    <div className="sectionHead">
                      <h2>
                        Pick up where you left off <span className="tinyDot" />
                      </h2>
                      <button
                        className="link"
                        onClick={() => navigate("My Projects")}
                      >
                        All projects <ArrowRight size={15} />
                      </button>
                    </div>
                    {projects.length ? (
                      <div className="continueCard">
                        <div className="continueArt sand">
                          <GarmentArt />
                        </div>
                        <div className="continueInfo">
                          <span className="overline">IN THE MAKING</span>
                          <h3>{projects[0].name}</h3>
                          <p>
                            Full-circle skirt ·{" "}
                            {projects[0].completed?.length || 0} of 8 steps
                            complete
                          </p>
                          <div className="progress">
                            <span
                              style={{
                                width:
                                  ((projects[0].completed?.length || 0) / 8) *
                                    100 +
                                  "%",
                              }}
                            />
                          </div>
                          <button
                            className="link"
                            onClick={() => {
                              setActiveProject(projects[0]);
                              setStep(0);
                              navigate("Stitching guide");
                            }}
                          >
                            Continue project <ArrowRight size={15} />
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="continueCard">
                        <div className="continueArt sand">
                          <GarmentArt />
                        </div>
                        <div className="continueInfo">
                          <span className="overline">YOUR NEXT CHAPTER</span>
                          <h3>Your first handmade favourite</h3>
                          <p>
                            A full-circle skirt. A few measurements. A lovely
                            place to begin.
                          </p>
                          <div className="miniTags">
                            <span>
                              <Clock size={12} />8 guided steps
                            </span>
                            <span>Beginner friendly</span>
                          </div>
                          <button className="link" onClick={newProject}>
                            Let’s make it yours <ArrowRight size={15} />
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                  <section className="section">
                    <div className="sectionHead">
                      <h2>What will you create?</h2>
                      <button
                        className="link"
                        onClick={() => navigate("Garment Library")}
                      >
                        View library <ArrowRight size={15} />
                      </button>
                    </div>
                    <div className="garmentGrid homeGarments">
                      {garments.slice(0, 4).map((g) => (
                        <button
                          className="garmentCard"
                          key={g.name}
                          onClick={() => {
                            setSelectedGarment(g.name);
                            navigate("Garment details");
                          }}
                        >
                          <div className={"garmentImage " + g.color}>
                            <span className="garmentLevel">{g.level}</span>
                            <GarmentArt shape={g.shape} />
                          </div>
                          <h3>{g.name}</h3>
                          <p>
                            {g.category}’s wear <ArrowUpRight size={15} />
                          </p>
                        </button>
                      ))}
                    </div>
                  </section>
                </div>
                <aside className="dashboardAside">
                  <section className="guruCard">
                    <div className="guruTitle">
                      <span className="guruIcon">
                        <Sparkles size={21} />
                      </span>
                      <span>
                        <h3>A little help from your Guru</h3>
                        <small>YOUR AI SEWING ASSISTANT</small>
                      </span>
                    </div>
                    <p>
                      Stuck on a stitch? Wondering where to start? Let’s figure
                      it out together.
                    </p>
                    {[
                      "How much fabric do I need?",
                      "Help me with a tight armhole",
                      "Why is my thread breaking?",
                    ].map((q) => (
                      <button
                        className="suggestion"
                        key={q}
                        onClick={() => {
                          setMessage(q);
                          navigate("AI Sewing Guru");
                        }}
                      >
                        {q}
                        <ArrowUpRight size={14} />
                      </button>
                    ))}
                    <button
                      className="askInput"
                      onClick={() => navigate("AI Sewing Guru")}
                    >
                      Ask anything about sewing…
                      <span>
                        <ArrowRight size={15} />
                      </span>
                    </button>
                    <small className="providerNote">
                      AI requires a configured provider
                    </small>
                  </section>
                  <section className="learningCard">
                    <span className="overline">
                      A SMALL LESSON, A BIG DIFFERENCE
                    </span>
                    <div className="lessonIllustration">
                      <svg viewBox="0 0 250 100">
                        <path
                          d="M30 80q80-110 185-25M40 88q80-110 185-25"
                          fill="none"
                          stroke="#ab8e67"
                          strokeWidth="2"
                        />
                        <path
                          d="m85 36 4 12m15-22 4 13m17-18 2 13m19-13 1 13m19-8-1 14"
                          stroke="#705d47"
                        />
                        <path
                          d="m167 72 48-53m-1 2-3 8"
                          stroke="#70263f"
                          strokeWidth="2"
                        />
                        <path
                          d="M170 70q-35 25-59 4"
                          stroke="#70263f"
                          fill="none"
                        />
                      </svg>
                    </div>
                    <h3>
                      Good fit starts with
                      <br />
                      great measurements.
                    </h3>
                    <p>
                      Learn the essentials of taking accurate body measurements.
                    </p>
                    <button
                      className="link"
                      onClick={() => navigate("Learning Academy")}
                    >
                      Learn something new <ArrowRight size={15} />
                    </button>
                    <span className="lessonDuration">
                      <Clock size={12} /> 5 min read · Beginner
                    </span>
                  </section>
                </aside>
              </div>
              <div className="bottomNote">
                <Flower2 size={18} />
                <span>Made with patience. Worn with pride.</span>
                <span>Your next masterpiece starts with a single stitch.</span>
              </div>
            </>
          )}
          {page === "Measurement Book" && (
            <>
              <div className="toolbar">
                <span>{profiles.length} private measurement profiles</span>
                <button
                  className="primary"
                  onClick={() => {
                    setProfile({
                      name: "",
                      values: { waist: 76, length: 60 },
                      confirmed: false,
                    });
                    setSource("");
                    setPreview("");
                    setFileName("");
                    setModal("measurement");
                  }}
                >
                  <Plus size={16} />
                  Add measurements
                </button>
              </div>
              <div className="infoBanner">
                <Ruler />
                All measurements are stored in centimetres. Imported values must
                be reviewed and confirmed before saving.
              </div>
              {!profiles.length ? (
                <div className="empty card">
                  <Ruler size={40} />
                  <h2>A good fit begins here</h2>
                  <p>
                    Upload a reference sheet, paste measurement text, or enter
                    measurements by hand.
                    <br />
                    Your private measurement book is only visible after sign-in.
                  </p>
                  <button
                    className="primary"
                    onClick={() => {
                      setProfile({
                        name: "",
                        values: { waist: 76, length: 60 },
                        confirmed: false,
                      });
                      setModal("measurement");
                    }}
                  >
                    Create a measurement profile
                  </button>
                </div>
              ) : (
                <div className="recordGrid">
                  {profiles.map((p) => (
                    <div className="card" key={p.id}>
                      <div className="sectionHead">
                        <span className="avatar">{p.name[0]}</span>
                        <span className="status">Confirmed</span>
                      </div>
                      <h3>{p.name}</h3>
                      <p>
                        {p.category || "Women"} · Updated{" "}
                        {new Date(p.updated).toLocaleDateString()}
                      </p>
                      <div className="measurementList">
                        {Object.entries(p.values).map(([k, v]: any) => (
                          <div key={k}>
                            <span>{k}</span>
                            <strong>
                              {v} <small>cm</small>
                            </strong>
                          </div>
                        ))}
                      </div>
                      <div className="actions">
                        <button
                          className="secondary"
                          onClick={() => {
                            setProfile({ ...p, confirmed: false });
                            setModal("measurement");
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="icon"
                          aria-label="Duplicate profile"
                          onClick={() =>
                            run(async () => {
                              await save("profiles", {
                                ...p,
                                id: undefined,
                                name: p.name + " (copy)",
                              });
                              notify("Profile duplicated");
                            })
                          }
                        >
                          <Copy size={17} />
                        </button>
                        <button
                          className="icon"
                          aria-label="Export profile"
                          onClick={() =>
                            download(
                              p.name + ".json",
                              JSON.stringify(p, null, 2),
                            )
                          }
                        >
                          <Download size={17} />
                        </button>
                        <button
                          className="icon danger"
                          aria-label="Delete profile"
                          onClick={() => remove("profiles", p.id)}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
          {page === "Garment Library" && (
            <>
              <div className="toolbar">
                <div className="filters">
                  {["All garments", "Women", "Men", "Kids"].map((f) => (
                    <button
                      className={filter === f ? "selected" : ""}
                      key={f}
                      onClick={() => setFilter(f)}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <span>
                  {
                    garments.filter(
                      (g) => filter === "All garments" || g.category === filter,
                    ).length
                  }{" "}
                  garment guides
                </span>
              </div>
              <div className="garmentGrid library">
                {garments
                  .filter(
                    (g) => filter === "All garments" || g.category === filter,
                  )
                  .map((g) => (
                    <button
                      className="garmentCard card"
                      key={g.name}
                      onClick={() => {
                        setSelectedGarment(g.name);
                        navigate("Garment details");
                      }}
                    >
                      <div className={"garmentImage " + g.color}>
                        <span className="garmentLevel">{g.level}</span>
                        <GarmentArt shape={g.shape} />
                      </div>
                      <h3>{g.name}</h3>
                      <p>
                        {g.fabric}
                        <ArrowUpRight size={16} />
                      </p>
                      <span
                        className={g.shape === "skirt" ? "status" : "mutedTag"}
                      >
                        {g.shape === "skirt"
                          ? "Drafting available"
                          : "Drafting not yet available"}
                      </span>
                    </button>
                  ))}
              </div>
            </>
          )}
          {page === "Garment details" &&
            (() => {
              const g =
                garments.find((g) => g.name === selectedGarment) || garments[2];
              return (
                <div className="detailGrid">
                  <div className={"largeArt " + g.color}>
                    <GarmentArt shape={g.shape} />
                  </div>
                  <div className="card">
                    <span className="overline">
                      {g.category}’S WEAR · {g.level}
                    </span>
                    <h2>{g.name}</h2>
                    <p>
                      Suggested fabrics: {g.fabric}. Confirm fabric behaviour
                      with a washed test swatch.
                    </p>
                    <h3>Required measurements</h3>
                    <p>
                      {g.shape === "skirt"
                        ? "Natural waist circumference and waist-to-hem length."
                        : "A garment-specific measurement and drafting guide is pending."}
                    </p>
                    <div className="infoBanner">
                      {g.shape === "skirt"
                        ? "Four quarter-circle panels with separate waistband and closure. Geometry is deterministic; construction requires a test fitting."
                        : "This garment is in the reference library only. We will not substitute an inaccurate generated pattern."}
                    </div>
                    {g.shape === "skirt" && (
                      <button
                        className="primary"
                        onClick={() => navigate("Pattern Studio")}
                      >
                        Create this pattern <ArrowRight size={17} />
                      </button>
                    )}
                    <button
                      className="secondary"
                      onClick={() => navigate("Garment Library")}
                    >
                      Back to library
                    </button>
                  </div>
                </div>
              );
            })()}
          {page === "Pattern Studio" && (
            <div className="detailGrid">
              <div className="card">
                <span className="overline">
                  DETERMINISTIC DRAFT · VERSION 1.0
                </span>
                <h2>Full-circle skirt</h2>
                <p>
                  Four quarter panels. Stable woven fabric. A separate waistband
                  and closure are required.
                </p>
                <label className="field">
                  Measurement profile
                  <select
                    value={profileId}
                    onChange={(e) => {
                      setProfileId(e.target.value);
                      const p = profiles.find((p) => p.id === e.target.value);
                      if (p)
                        setConfig({
                          ...config,
                          waist: p.values.waist || 0,
                          length: p.values.length || 0,
                        });
                    }}
                  >
                    <option value="">Enter measurements manually</option>
                    {profiles.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="formGrid">
                  {Object.entries(config).map(([key, value]) =>
                    field(
                      key.charAt(0).toUpperCase() + key.slice(1) + " (cm)",
                      value,
                      (v) => setConfig({ ...config, [key]: Number(v) }),
                      "number",
                    ),
                  )}
                </div>
                <div className="infoBanner">
                  Ease is extra room for comfort. Seam allowance joins panels.
                  Hem allowance finishes the bottom edge. Values shown are
                  examples until you enter or select your measurements.
                </div>
                <button className="primary" onClick={generate}>
                  <Scissors size={17} />
                  Calculate pattern
                </button>
              </div>
              <div className="card formulaCard">
                <GarmentArt />
                <h3>Math, not guesswork.</h3>
                {mode === "Professional" && (
                  <div className="infoBanner">
                    Professional detail: four quarter-annulus panels. Stitching
                    axes are offset from cut panel edges by the configured seam
                    allowance. Allowance intersections are solved geometrically.
                  </div>
                )}
                <p>
                  Waist radius = (waist + ease) ÷ 2π
                  <br />
                  Hem seam-line radius = waist radius + length
                  <br />
                  Waist cut radius = waist radius − seam allowance
                  <br />
                  Hem cut radius = hem radius + hem allowance
                </p>
                <div className="alert">
                  Not a professional fit certification. Check a toile before
                  cutting final fabric. No automated blouse, sleeve or trouser
                  drafting is offered.
                </div>
              </div>
            </div>
          )}
          {(page === "Pattern workspace" || page === "Cutting layout") && (
            <>
              <div className="toolbar">
                <div className="filters">
                  <button
                    className={page === "Pattern workspace" ? "selected" : ""}
                    onClick={() => setPage("Pattern workspace")}
                  >
                    Pattern preview
                  </button>
                  <button
                    className={page === "Cutting layout" ? "selected" : ""}
                    onClick={() => setPage("Cutting layout")}
                  >
                    Cutting layout
                  </button>
                </div>
                <div className="actions">
                  <button
                    className="secondary"
                    disabled={!pattern}
                    onClick={() =>
                      download(
                        "circle-skirt.svg",
                        svgPattern(pattern),
                        "image/svg+xml",
                      )
                    }
                  >
                    <Download size={15} />
                    SVG
                  </button>
                  <button className="primary" disabled={!pattern} onClick={pdf}>
                    <Download size={15} />
                    A4 PDF
                  </button>
                </div>
              </div>
              {page === "Pattern workspace" ? (
                <div className="detailGrid patternDetail">
                  <div className="card">
                    <div className="toolbar">
                      <span>Quarter panel · cut 4 · cm</span>
                      <div className="actions">
                        <button
                          className="icon"
                          aria-label="Zoom out"
                          onClick={() => setZoom(Math.max(0.5, zoom - 0.2))}
                        >
                          −
                        </button>
                        <span>{Math.round(zoom * 100)}%</span>
                        <button
                          className="icon"
                          aria-label="Zoom in"
                          onClick={() => setZoom(Math.min(2, zoom + 0.2))}
                        >
                          +
                        </button>
                        <button
                          className="icon"
                          aria-label="Toggle grid"
                          onClick={() => setShowGrid(!showGrid)}
                        >
                          <Grid2X2 size={16} />
                        </button>
                      </div>
                    </div>
                    {patternPanel()}
                  </div>
                  <div className="card">
                    <h3>Draft details</h3>
                    {pattern ? (
                      <>
                        <div className="measurementList">
                          {[
                            ["Waist radius", pattern.radius],
                            ["Finished hem radius", pattern.outer],
                            ["Cutting radius", pattern.cutOuter],
                          ].map(([label, n]: any) => (
                            <div key={label}>
                              <span>{label}</span>
                              <strong>{n.toFixed(2)} cm</strong>
                            </div>
                          ))}
                        </div>
                        <p>
                          Solid: cutting line
                          <br />
                          Dashed: waist & hem stitching arcs
                          <br />
                          Straight panel edge: grain direction
                        </p>
                        <div className="alert">
                          Screen previews are not physical scale. Verify the
                          PDF’s 10 cm calibration square using a ruler.
                        </div>
                        <button
                          className="primary"
                          onClick={() =>
                            run(async () => {
                              await save("patterns", {
                                name: "Circle-skirt pattern",
                                inputs: pattern.inputs,
                              });
                              notify("Pattern inputs and version saved");
                            })
                          }
                        >
                          Save pattern version
                        </button>
                        <button
                          className="secondary"
                          onClick={() => setPage("Cutting layout")}
                        >
                          Plan fabric layout <ArrowRight size={15} />
                        </button>
                        <button
                          className="link"
                          onClick={() => navigate("Pattern Studio")}
                        >
                          Edit measurements & allowances
                        </button>
                      </>
                    ) : (
                      <p>Generate a pattern to see dimensions.</p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="card">
                  {field(
                    "Fabric width (cm)",
                    fabricWidth,
                    (v) => setFabricWidth(Number(v)),
                    "number",
                  )}
                  {pattern &&
                    (() => {
                      try {
                        const l = layout(pattern, fabricWidth);
                        return l.fits ? (
                          <>
                            <div className="stats">
                              <div>
                                <small>Panel fabric length</small>
                                <h2>{(l.length / 100).toFixed(2)} m</h2>
                              </div>
                              <div>
                                <small>Area utilization estimate</small>
                                <h2>{l.utilization.toFixed(1)}%</h2>
                              </div>
                              <div>
                                <small>Quarter panels</small>
                                <h2>4</h2>
                              </div>
                            </div>
                            <div
                              className="fabricLayout"
                              style={{
                                gridTemplateColumns: `repeat(${Math.min(l.across || 1, 4)},1fr)`,
                              }}
                            >
                              {[1, 2, 3, 4].map((n) => (
                                <div key={n} className="layoutPiece">
                                  <span>Panel {n} · single layer</span>
                                  <div
                                    dangerouslySetInnerHTML={{
                                      __html: svgPattern(pattern),
                                    }}
                                  />
                                </div>
                              ))}
                            </div>
                            <div className="infoBanner">
                              Conservative shelf packing of bounding squares,
                              not an optimized nesting algorithm. No rotation.
                              Grain runs along a straight panel edge, parallel
                              to selvage. Layout excludes waistband, closure,
                              shrinkage, matching prints and defects. Cut
                              singly; add extra fabric as needed.
                            </div>
                            <button
                              className="primary"
                              onClick={() => {
                                setStep(0);
                                navigate("Stitching guide");
                              }}
                            >
                              Continue to stitching <ArrowRight size={16} />
                            </button>
                          </>
                        ) : (
                          <div className="alert error">
                            A quarter panel does not fit this fabric width. Use
                            wider fabric or obtain a professionally revised
                            panel draft.
                          </div>
                        );
                      } catch (e: any) {
                        return <div className="alert error">{e.message}</div>;
                      }
                    })()}
                  {!pattern && patternPanel()}
                </div>
              )}
            </>
          )}
          {page === "My Projects" && (
            <>
              <div className="toolbar">
                <span>
                  {projects.filter((p) => !p.archived).length} active projects ·
                  autosaved to your account
                </span>
                <button className="primary" onClick={newProject}>
                  <Plus size={17} />
                  New project
                </button>
              </div>
              {projects.length ? (
                <div className="recordGrid">
                  {projects.map((p) => (
                    <div className="card" key={p.id}>
                      <div className="projectThumb sand">
                        <GarmentArt />
                      </div>
                      <span className="overline">
                        {p.archived ? "ARCHIVED" : "FULL-CIRCLE SKIRT"}
                      </span>
                      <h3>{p.name}</h3>
                      <p>{p.completed?.length || 0} / 8 steps completed</p>
                      <div className="progress">
                        <span
                          style={{
                            width: ((p.completed?.length || 0) / 8) * 100 + "%",
                          }}
                        />
                      </div>
                      <div className="actions">
                        <button
                          className="primary"
                          onClick={() => {
                            setActiveProject(p);
                            setStep(p.step || 0);
                            if (p.config) {
                              setConfig(p.config);
                              setPattern(circleSkirt(p.config));
                            }
                            navigate("Stitching guide");
                          }}
                        >
                          Resume
                        </button>
                        <button
                          className="icon"
                          aria-label="Duplicate project"
                          onClick={() =>
                            run(async () => {
                              await save("projects", {
                                ...p,
                                id: undefined,
                                name: p.name + " (copy)",
                              });
                              notify("Project duplicated");
                            })
                          }
                        >
                          <Copy size={16} />
                        </button>
                        <button
                          className="secondary"
                          onClick={() =>
                            run(async () => {
                              await save("projects", {
                                ...p,
                                archived: !p.archived,
                              });
                              notify(p.archived ? "Restored" : "Archived");
                            })
                          }
                        >
                          {p.archived ? "Restore" : "Archive"}
                        </button>
                        <button
                          className="icon danger"
                          aria-label="Delete project"
                          onClick={() => remove("projects", p.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty card">
                  <FolderOpen size={40} />
                  <h2>A space for things you’ll be proud of</h2>
                  <p>
                    Save measurements, pattern settings, notes and stitching
                    progress together.
                  </p>
                  <button className="primary" onClick={newProject}>
                    Start your first project
                  </button>
                </div>
              )}
            </>
          )}
          {page === "Stitching guide" && (
            <div className="detailGrid">
              <div className="card">
                <span className="overline">
                  {activeProject?.name || "FULL-CIRCLE SKIRT GUIDE"}
                </span>
                <h2>Your making journey</h2>
                {steps.map((s, i) => (
                  <button
                    className={"stepLink " + (step === i ? "selected" : "")}
                    key={s[0]}
                    onClick={() => setStep(i)}
                  >
                    <span>
                      {activeProject?.completed?.includes(i) ? (
                        <Check size={15} />
                      ) : (
                        i + 1
                      )}
                    </span>
                    {s[0]}
                  </button>
                ))}
              </div>
              <div className="card lessonBody">
                <div className="sectionHead">
                  <span className="pill">STEP {step + 1} OF 8</span>
                  <span>
                    {Math.round(
                      ((activeProject?.completed?.length || 0) / 8) * 100,
                    )}
                    % complete
                  </span>
                </div>
                <div className="stepArt sand">
                  <GarmentArt />
                </div>
                <h2>{steps[step][0]}</h2>
                <p>{steps[step][1]}</p>
                <h4>Tools to have ready</h4>
                <p>{steps[step][2]}</p>
                <div className="infoBanner">
                  <CheckCircle2 />
                  <span>
                    <strong>Quality checkpoint</strong>
                    <br />
                    {steps[step][3]}
                  </span>
                </div>
                <label className="field">
                  Project notes
                  <textarea
                    value={activeProject?.notes || ""}
                    onChange={(e) =>
                      setActiveProject({
                        ...activeProject,
                        notes: e.target.value,
                      })
                    }
                  />
                </label>
                <div className="actions">
                  <button
                    className="secondary"
                    disabled={step === 0}
                    onClick={() => setStep(step - 1)}
                  >
                    <ChevronLeft size={16} />
                    Previous
                  </button>
                  <button
                    className="primary"
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const data = {
                          ...activeProject,
                          name: activeProject?.name || "My circle skirt",
                          config,
                          completed: [
                            ...new Set([
                              ...(activeProject?.completed || []),
                              step,
                            ]),
                          ],
                          step: Math.min(7, step + 1),
                        };
                        const p = await save("projects", data);
                        setActiveProject(p);
                        if (step < 7) setStep(step + 1);
                        notify(
                          step === 7
                            ? "All steps complete — lovely work!"
                            : "Progress saved",
                        );
                      })
                    }
                  >
                    <Check size={16} />
                    {busy
                      ? "Saving…"
                      : step === 7
                        ? "Complete & save"
                        : "Complete & next"}
                  </button>
                </div>
              </div>
            </div>
          )}
          {page === "Sewing Calculators" && (
            <div className="detailGrid">
              <div className="card">
                <h3>Your sewing toolkit</h3>
                {Object.keys(calculators).map((name) => (
                  <button
                    className={
                      "calculatorLink " + (calc === name ? "selected" : "")
                    }
                    key={name}
                    onClick={() => {
                      setCalc(name);
                      setCalcValues((calculators as any)[name].defaults);
                      setCalcResult("");
                      setError("");
                    }}
                  >
                    <Calculator size={17} />
                    {name}
                    <ChevronRight size={15} />
                  </button>
                ))}
              </div>
              <div className="card">
                <span className="overline">
                  DETERMINISTIC CALCULATOR · CENTIMETRES UNLESS STATED
                </span>
                <h2>{calc}</h2>
                {(calculators as any)[calc].fields.map(
                  (f: string, i: number) => (
                    <React.Fragment key={f}>
                      {field(
                        f,
                        calcValues[i] ?? "",
                        (v) =>
                          setCalcValues(
                            calcValues.map((n, j) => (i === j ? Number(v) : n)),
                          ),
                        "number",
                      )}
                    </React.Fragment>
                  ),
                )}
                <div className="actions">
                  <button
                    className="primary"
                    onClick={() => {
                      try {
                        setCalcResult(calculate(calc, calcValues));
                        setError("");
                      } catch (e: any) {
                        setError(e.message);
                      }
                    }}
                  >
                    Calculate <ArrowRight size={16} />
                  </button>
                  <button
                    className="secondary"
                    onClick={() => {
                      setCalcValues((calculators as any)[calc].defaults);
                      setCalcResult("");
                    }}
                  >
                    Reset to example
                  </button>
                </div>
                {calcResult && (
                  <div className="result">
                    <span>YOUR RESULT</span>
                    <h2>{calcResult}</h2>
                  </div>
                )}
                <h4>How it works</h4>
                <p>{(calculators as any)[calc].formula}</p>
                <div className="infoBanner">
                  The initial inputs are a worked example. Replace them with
                  your actual measurements. Check fabric stretch and
                  construction before cutting.
                </div>
              </div>
            </div>
          )}
          {page === "AI Sewing Guru" && (
            <div className="chatLayout">
              <section className="card chat">
                <div className="guruTitle">
                  <span className="guruIcon">
                    <Sparkles />
                  </span>
                  <div>
                    <h3>Your sewing thinking partner</h3>
                    <small>Text assistance · provider-dependent</small>
                  </div>
                </div>
                <div className="chatMessages">
                  {!chat.length && (
                    <div className="empty">
                      <Sparkles size={40} />
                      <h2>Every great make starts with a question.</h2>
                      <p>
                        Ask about construction, fabric or fit. Never upload
                        sensitive customer information without consent.
                      </p>
                      <div className="suggestionRow">
                        {[
                          "Help me plan a circle skirt",
                          "Why does my thread break?",
                          "How do I measure my waist?",
                        ].map((q) => (
                          <button
                            className="secondary"
                            onClick={() => setMessage(q)}
                            key={q}
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  {chat.map((m, i) => (
                    <div className={"chatBubble " + m.role} key={i}>
                      <strong>{m.role === "user" ? "You" : "SilaiGuru"}</strong>
                      <p>{m.text}</p>
                    </div>
                  ))}
                  {busy && (
                    <p className="muted">Thinking through your question…</p>
                  )}
                </div>
                <form
                  className="chatInput"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = message.trim();
                    if (!text) return;
                    setChat([...chat, { role: "user", text }]);
                    setMessage("");
                    run(async () => {
                      const d = await api("/ai", {
                        method: "POST",
                        body: JSON.stringify({
                          message: [
                            ...chat
                              .slice(-8)
                              .map((c) => c.role + ": " + c.text),
                            text,
                          ].join("\n"),
                        }),
                      });
                      setChat((c) => [
                        ...c,
                        { role: "assistant", text: d.answer },
                      ]);
                    });
                  }}
                >
                  <input
                    aria-label="Message the sewing assistant"
                    placeholder="What would you like to make or solve?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    maxLength={4000}
                  />
                  <button
                    className="primary"
                    disabled={busy || !message.trim()}
                    aria-label="Send message"
                  >
                    <Send size={18} />
                  </button>
                </form>
              </section>
              <aside className="card">
                <h3>Precision comes first.</h3>
                <p>
                  The assistant can explain techniques. It cannot certify fit or
                  invent missing measurements.
                </p>
                <div className="infoBanner">
                  If no AI provider is configured, you’ll see a setup notice
                  rather than a simulated response.
                </div>
                <h4>Available without AI</h4>
                {[
                  "Measurement Book",
                  "Pattern Studio",
                  "Sewing Calculators",
                ].map((p) => (
                  <button
                    className="calculatorLink"
                    onClick={() => navigate(p)}
                    key={p}
                  >
                    {p}
                    <ArrowUpRight size={16} />
                  </button>
                ))}
                <h4>Machine safety</h4>
                <p>
                  Disconnect power before changing a needle or clearing a jam.
                  Internal electrical repairs belong with a qualified
                  technician.
                </p>
              </aside>
            </div>
          )}
          {page === "Fabric & Fit" && <FitTools />}
          {page === "Learning Academy" && (
            <div className="recordGrid">
              {[
                [
                  "Accurate measurements",
                  "A good fit begins with a level tape and a relaxed posture.",
                  "Tape should be level, snug but not tight. Measure natural waist while breathing normally. Record units and the date. Repeat each measurement twice. Practise with a helper and compare readings.",
                ],
                [
                  "Meet the circle skirt",
                  "Understand the relationship between circumference and radius.",
                  "A circle circumference is 2πr. Divide finished waist circumference by 2π to find the waist radius. Adding skirt length gives the hem radius. Test the calculation in the calculator and draw a small paper sample.",
                ],
                [
                  "Machine care & safety",
                  "Build a safer habit before your next stitch.",
                  "Switch off and unplug before changing needles, cleaning lint or clearing a jam. Follow the manufacturer’s manual. Never open electrical housings. Practise threading with the power disconnected.",
                ],
              ].map(([name, desc, text], i) => (
                <div className="card" key={name}>
                  <div className={"courseArt " + ["sage", "sand", "rose"][i]}>
                    {i === 0 ? (
                      <Ruler size={60} />
                    ) : i === 1 ? (
                      <Scissors size={60} />
                    ) : (
                      <Shirt size={60} />
                    )}
                  </div>
                  <span className="overline">
                    BEGINNER · ORIGINAL TEXT LESSON
                  </span>
                  <h3>{name}</h3>
                  <p>{desc}</p>
                  <button
                    className="link"
                    onClick={() => {
                      setSource(text);
                      setSelectedGarment(name);
                      navigate("Lesson");
                    }}
                  >
                    Start learning <ArrowRight size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
          {page === "Lesson" && (
            <div className="card reading">
              <span className="overline">SILAIGURU ACADEMY · 5 MIN READ</span>
              <h2>{selectedGarment}</h2>
              <div className="stepArt sage">
                <Ruler size={80} />
              </div>
              <p>{source}</p>
              <h3>Try it yourself</h3>
              <p>
                Repeat the technique with a scrap or test measurement. Write
                down what you would check before cutting final fabric.
              </p>
              <label className="field">
                Your practice notes
                <textarea id="practice" placeholder="What did you notice?" />
              </label>
              <h3>Quick check</h3>
              <p>
                Should you cut final fabric before checking measurements and
                print scale?
              </p>
              <div className="actions">
                <button
                  className="secondary"
                  onClick={() =>
                    notify(
                      "Not yet — always verify measurements, scale and a test garment first.",
                    )
                  }
                >
                  Yes
                </button>
                <button
                  className="primary"
                  onClick={() =>
                    run(async () => {
                      await save("lessons", {
                        name: selectedGarment,
                        complete: true,
                        notes: (
                          document.getElementById(
                            "practice",
                          ) as HTMLTextAreaElement
                        )?.value,
                      });
                      notify("Correct! Lesson completion saved.");
                    })
                  }
                >
                  No — verify first
                </button>
              </div>
            </div>
          )}
          {page === "Tailor Business" && (
            <>
              <div className="stats">
                <div className="card">
                  <small>Customers</small>
                  <h2>{customers.length}</h2>
                </div>
                <div className="card">
                  <small>Total order value</small>
                  <h2>
                    ₹
                    {orders
                      .reduce((n, o) => n + Number(o.price || 0), 0)
                      .toLocaleString("en-IN")}
                  </h2>
                </div>
                <div className="card">
                  <small>Outstanding balance</small>
                  <h2>
                    ₹
                    {orders
                      .reduce(
                        (n, o) =>
                          n +
                          Math.max(
                            0,
                            Number(o.price || 0) - Number(o.advance || 0),
                          ),
                        0,
                      )
                      .toLocaleString("en-IN")}
                  </h2>
                </div>
              </div>
              <div className="toolbar">
                <h2>Customers & orders</h2>
                <div className="actions">
                  <button
                    className="secondary"
                    onClick={() => setModal("customer")}
                  >
                    <Users size={16} />
                    Add customer
                  </button>
                  <button className="primary" onClick={() => setModal("order")}>
                    <Plus size={16} />
                    New order
                  </button>
                </div>
              </div>
              <div className="card tableWrap">
                <table>
                  <thead>
                    <tr>
                      <th>Customer / order</th>
                      <th>Delivery</th>
                      <th>Price / balance</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <strong>{o.name}</strong>
                          <small>
                            {customers.find((c) => c.id === o.customer)?.name ||
                              "No customer assigned"}
                          </small>
                        </td>
                        <td>{o.delivery}</td>
                        <td>
                          ₹{o.price}
                          <small>₹{Math.max(0, o.price - o.advance)} due</small>
                        </td>
                        <td>
                          <select
                            aria-label="Order status"
                            value={o.status}
                            onChange={(e) =>
                              run(async () => {
                                await save("orders", {
                                  ...o,
                                  status: e.target.value,
                                });
                                notify("Status updated");
                              })
                            }
                          >
                            {[
                              "New",
                              "Measurement",
                              "Cutting",
                              "Stitching",
                              "Finishing",
                              "Trial",
                              "Ready",
                              "Delivered",
                            ].map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>
                        <td>
                          <button
                            className="icon"
                            aria-label="Download invoice"
                            onClick={async () => {
                              const { jsPDF } = await import("jspdf");
                              const d = new jsPDF();
                              d.setFontSize(22);
                              d.text("SilaiGuru | Invoice", 20, 25);
                              d.setFontSize(12);
                              d.text(
                                [
                                  `Order: ${o.name}`,
                                  `Customer: ${customers.find((c) => c.id === o.customer)?.name || "-"}`,
                                  `Delivery: ${o.delivery}`,
                                  `Total: INR ${o.price}`,
                                  `Advance: INR ${o.advance}`,
                                  `Balance: INR ${Math.max(0, o.price - o.advance)}`,
                                  `Status: ${o.status}`,
                                ],
                                20,
                                45,
                              );
                              await exportBlob("invoice.pdf", d.output("blob"));
                            }}
                          >
                            <Download size={17} />
                          </button>
                          <button
                            className="icon danger"
                            aria-label="Delete order"
                            onClick={() => remove("orders", o.id)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {!orders.length && (
                      <tr>
                        <td colSpan={5} className="emptyCell">
                          No orders yet. Your first order will appear here.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
              <h3>Customer book</h3>
              <div className="recordGrid">
                {customers.map((c) => (
                  <div className="card" key={c.id}>
                    <h3>{c.name}</h3>
                    <p>{c.phone || "No mobile number"}</p>
                    <button
                      className="secondary"
                      onClick={() =>
                        download(
                          c.name + ".json",
                          JSON.stringify(
                            {
                              customer: c,
                              orders: orders.filter((o) => o.customer === c.id),
                            },
                            null,
                            2,
                          ),
                        )
                      }
                    >
                      Export history
                    </button>
                    <button
                      className="icon danger"
                      aria-label="Delete customer"
                      onClick={() => remove("customers", c.id)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
          {page === "Notifications" && (
            <div className="card">
              <h2>Your studio updates</h2>
              {orders.filter((o) => o.status !== "Delivered").length ? (
                orders
                  .filter((o) => o.status !== "Delivered")
                  .map((o) => (
                    <div className="notice" key={o.id}>
                      <Bell size={20} />
                      <div>
                        <strong>{o.name}</strong>
                        <p>
                          Delivery: {o.delivery} · {o.status}
                        </p>
                      </div>
                    </div>
                  ))
              ) : (
                <div className="empty">
                  <CheckCircle2 size={38} />
                  <h3>You’re all caught up</h3>
                  <p>
                    Pending order delivery dates appear here. Browser push
                    reminders are not enabled.
                  </p>
                </div>
              )}
            </div>
          )}
          {(page === "Profile" || page === "Help & Settings") && (
            <div className="detailGrid">
              <div className="card">
                <h2>{user ? user.name : "Your personal studio"}</h2>
                <p>
                  {user
                    ? user.email
                    : "Sign in to securely save measurements, projects and orders."}
                </p>
                {!user ? (
                  <button className="primary" onClick={() => setModal("auth")}>
                    Sign in / Create account
                  </button>
                ) : (
                  <>
                    <button
                      className="secondary"
                      onClick={() =>
                        run(async () => {
                          download(
                            "silaiguru-export.json",
                            JSON.stringify(await api("/export"), null, 2),
                          );
                        })
                      }
                    >
                      <Download size={17} />
                      Export all my data
                    </button>
                    <button
                      hidden={isDeviceApp}
                      className="secondary"
                      onClick={() =>
                        run(async () => {
                          await api("/auth/logout", { method: "POST" });
                          setUser(null);
                          setProfiles([]);
                          setProjects([]);
                          setCustomers([]);
                          setOrders([]);
                          notify("Signed out");
                        })
                      }
                    >
                      <LogOut size={17} />
                      Sign out
                    </button>
                    <hr />
                    <button
                      className="destructive"
                      onClick={() => {
                        if (
                          confirm(
                            "Delete your account and all private records permanently?",
                          )
                        )
                          run(async () => {
                            await api("/account", { method: "DELETE" });
                            location.reload();
                          });
                      }}
                    >
                      {isDeviceApp
                        ? "Clear all device data"
                        : "Delete account & data"}
                    </button>
                  </>
                )}
                <h3>Language & accessibility</h3>
                <p>
                  English interface with Hindi-ready Unicode input and language
                  preference. Full Hindi content translation is pending.
                </p>
                <label className="field">
                  Preferred language
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  >
                    <option>English</option>
                    <option>हिन्दी</option>
                  </select>
                </label>
              </div>
              <div className="card">
                <h2>Honest tools. Thoughtful making.</h2>
                <p>
                  This is an early working release, not a certified professional
                  drafting system. Only full-circle-skirt panel geometry is
                  implemented.
                </p>
                <h3>Privacy</h3>
                <p>
                  Private records are scoped to your signed-in account. Customer
                  photos are not uploaded or stored by the reference-image
                  preview. Request consent before entering personal
                  measurements. Export and deletion tools are available here.
                </p>
                <h3>Service availability</h3>
                <p>
                  AI text needs server-side provider credentials. OCR, image
                  generation, Google sign-in, subscriptions, employee
                  administration and full offline synchronization are not yet
                  implemented. No payments are collected.
                </p>
                <h3>Printing & fit</h3>
                <p>
                  Print at 100% scale. Physically verify the 10 cm calibration
                  square. Make a test garment before cutting final material.
                </p>
              </div>
            </div>
          )}
        </main>
        <footer>
          SilaiGuru AI{" "}
          <span>Thoughtfully designed for the way you create.</span>
          <span>From Measurement to Masterpiece.</span>
        </footer>
      </div>
      <nav className="bottomNav">
        {[
          ["Home", Home],
          ["AI Sewing Guru", Sparkles],
          ["Pattern Studio", Scissors],
          ["My Projects", FolderOpen],
          ["Profile", Users],
        ].map(([p, I]: any) => (
          <button
            key={p}
            className={page === p ? "selected" : ""}
            onClick={() => navigate(p)}
          >
            <I size={21} />
            <span>
              {p === "AI Sewing Guru"
                ? "AI Sewing"
                : p === "Pattern Studio"
                  ? "Patterns"
                  : p === "My Projects"
                    ? "Projects"
                    : p}
            </span>
          </button>
        ))}
      </nav>
      {toast && (
        <div className="toast" role="status">
          <CheckCircle2 size={19} />
          {toast}
        </div>
      )}
      {modal && (
        <div className="modalBackdrop" onClick={() => setModal("")}>
          <section
            className={"modal " + (modal === "measurement" ? "wide" : "")}
            role="dialog"
            aria-modal="true"
            aria-label={modal === "auth" ? "Account access" : modal}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="icon close"
              aria-label="Close dialog"
              onClick={() => setModal("")}
            >
              <X size={21} />
            </button>
            {error && <div className="alert error">{error}</div>}
            {modal === "auth" && (
              <>
                <span className="brandMark">
                  <Scissors />
                </span>
                <h2>
                  {authMode === "register"
                    ? "A home for your creativity."
                    : "Welcome back, maker."}
                </h2>
                <p>
                  Private measurements. Saved progress. Your own sewing studio.
                </p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = new FormData(e.currentTarget);
                    run(async () => {
                      const u = await api("/auth/" + authMode, {
                        method: "POST",
                        body: JSON.stringify(Object.fromEntries(f)),
                      });
                      setUser(u);
                      await refresh();
                      setModal(authReturn);
                      setAuthReturn("");
                      notify("Welcome to your studio, " + u.name);
                    });
                  }}
                >
                  {authMode === "register" && (
                    <label className="field">
                      Your name
                      <input
                        name="name"
                        autoComplete="name"
                        required
                        maxLength={100}
                      />
                    </label>
                  )}
                  <label className="field">
                    Email
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      required
                    />
                  </label>
                  <label className="field">
                    Password (at least 10 characters)
                    <input
                      type="password"
                      name="password"
                      minLength={10}
                      maxLength={128}
                      autoComplete={
                        authMode === "register"
                          ? "new-password"
                          : "current-password"
                      }
                      required
                    />
                  </label>
                  <button className="primary full" disabled={busy || !ready}>
                    {busy
                      ? "Opening your studio…"
                      : authMode === "register"
                        ? "Create your account"
                        : "Sign in"}
                  </button>
                </form>
                <button
                  className="link"
                  onClick={() => {
                    setAuthMode(authMode === "register" ? "login" : "register");
                    setError("");
                  }}
                >
                  {authMode === "register"
                    ? "Already have an account? Sign in"
                    : "New here? Create an account"}
                </button>
              </>
            )}
            {modal === "measurement" && (
              <>
                <span className="overline">
                  MEASURE CAREFULLY. MAKE CONFIDENTLY.
                </span>
                <h2>Your measurements, digitized.</h2>
                <div className="formGrid">
                  <div>
                    <label className="uploadZone">
                      <Upload size={28} />
                      <strong>{fileName || "Add a reference sheet"}</strong>
                      <span>Image, camera or PDF · up to 10 MB</span>
                      <input
                        type="file"
                        accept="image/*,application/pdf"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (!f) return;
                          if (f.size > 10 * 1024 * 1024) {
                            setError("File must be under 10 MB");
                            return;
                          }
                          setFileName(f.name);
                          if (f.type.startsWith("image/")) {
                            if (preview) URL.revokeObjectURL(preview);
                            setPreview(URL.createObjectURL(f));
                          } else setPreview("");
                          notify(
                            "Reference loaded locally. Automatic OCR is unavailable — transcribe and verify values.",
                          );
                        }}
                      />
                    </label>
                    {preview && (
                      <img
                        className="referencePreview"
                        src={preview}
                        alt="Uploaded measurement reference"
                      />
                    )}
                    <p className="muted">
                      Image/PDF OCR is not configured. Reference stays on this
                      device; no upload is sent.
                    </p>
                    <label className="field">
                      Paste measurement text (specify cm or in)
                      <textarea
                        placeholder={"Waist: 30 in\nLength: 60 cm"}
                        value={source}
                        onChange={(e) => setSource(e.target.value)}
                      />
                    </label>
                    <button
                      className="secondary"
                      onClick={() => {
                        const v = extractText(source);
                        if (!Object.keys(v).length) {
                          setError(
                            "No labeled measurements found. Try “waist: 76 cm”.",
                          );
                          return;
                        }
                        setProfile({ ...profile, values: v, confirmed: false });
                        notify(
                          "Text parsed. Verify every value — unspecified units assumed cm.",
                        );
                      }}
                    >
                      Parse labeled text
                    </button>
                  </div>
                  <div>
                    {field("Profile / customer name", profile.name, (v) =>
                      setProfile({ ...profile, name: v }),
                    )}
                    <label className="field">
                      Category
                      <select
                        value={profile.category || "Women"}
                        onChange={(e) =>
                          setProfile({ ...profile, category: e.target.value })
                        }
                      >
                        <option>Women</option>
                        <option>Men</option>
                        <option>Children</option>
                      </select>
                    </label>
                    <div className="measurementEdit">
                      {Object.entries(profile.values).map(([k, v]: any) => (
                        <label className="field" key={k}>
                          {k} (cm)
                          <input
                            type="number"
                            min="0.1"
                            max="500"
                            step="0.1"
                            value={v}
                            onChange={(e) =>
                              setProfile({
                                ...profile,
                                confirmed: false,
                                values: {
                                  ...profile.values,
                                  [k]: Number(e.target.value),
                                },
                              })
                            }
                          />
                        </label>
                      ))}
                    </div>
                    <button
                      className="link"
                      onClick={() => {
                        const name = prompt(
                          "Measurement name (e.g. hip, sleeve)",
                        );
                        if (name && /^[a-zA-Z ]{2,30}$/.test(name))
                          setProfile({
                            ...profile,
                            values: {
                              ...profile.values,
                              [name.toLowerCase()]: 0,
                            },
                            confirmed: false,
                          });
                      }}
                    >
                      + Add custom measurement
                    </button>
                    <label className="checkLabel">
                      <input
                        type="checkbox"
                        checked={profile.confirmed}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            confirmed: e.target.checked,
                          })
                        }
                      />
                      I checked each value against the original and confirm all
                      units are cm.
                    </label>
                    <button
                      className="primary full"
                      disabled={!profile.confirmed || !profile.name || busy}
                      onClick={() =>
                        run(async () => {
                          await save("profiles", profile);
                          setModal("");
                          notify("Measurements saved to your private book");
                        })
                      }
                    >
                      {busy ? "Saving…" : "Confirm & save measurements"}
                    </button>
                  </div>
                </div>
              </>
            )}
            {modal === "project" && (
              <>
                <span className="overline">A NEW POSSIBILITY</span>
                <h2>What will you make?</h2>
                <p>Begin with our implemented full-circle-skirt workflow.</p>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = new FormData(e.currentTarget);
                    run(async () => {
                      const p = await save("projects", {
                        name: form.get("name"),
                        garment: "Full-circle skirt",
                        completed: [],
                        config,
                        notes: "",
                      });
                      setActiveProject(p);
                      setModal("");
                      navigate("Pattern Studio");
                      notify(
                        "Project created. Verify measurements before drafting.",
                      );
                    });
                  }}
                >
                  <label className="field">
                    Project name
                    <input
                      name="name"
                      placeholder="My Sunday skirt"
                      required
                      maxLength={100}
                    />
                  </label>
                  <div className="projectThumb sand">
                    <GarmentArt />
                  </div>
                  <button className="primary full" disabled={busy}>
                    {busy
                      ? "Creating…"
                      : "Create project & choose measurements"}
                    <ArrowRight size={17} />
                  </button>
                </form>
              </>
            )}
            {(modal === "customer" || modal === "order") && (
              <>
                <h2>
                  {modal === "customer"
                    ? "Meet your next customer"
                    : "Create a tailoring order"}
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const f = Object.fromEntries(new FormData(e.currentTarget));
                    run(async () => {
                      if (
                        modal === "order" &&
                        (Number(f.price) < 0 ||
                          Number(f.advance) < 0 ||
                          Number(f.advance) > Number(f.price))
                      )
                        throw Error(
                          "Advance must be between zero and the order price.",
                        );
                      await save(
                        modal === "customer" ? "customers" : "orders",
                        modal === "customer"
                          ? f
                          : {
                              ...f,
                              price: Number(f.price),
                              advance: Number(f.advance),
                              status: "New",
                            },
                      );
                      setModal("");
                      notify("Record saved");
                    });
                  }}
                >
                  <label className="field">
                    {modal === "customer"
                      ? "Customer name"
                      : "Order / garment name"}
                    <input name="name" required maxLength={100} />
                  </label>
                  {modal === "customer" ? (
                    <label className="field">
                      Mobile number
                      <input
                        name="phone"
                        type="tel"
                        pattern="[+0-9 ()-]{7,20}"
                      />
                    </label>
                  ) : (
                    <>
                      <label className="field">
                        Customer
                        <select name="customer" required>
                          <option value="">Choose customer</option>
                          {customers.map((c) => (
                            <option value={c.id} key={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="field">
                        Delivery date
                        <input name="delivery" type="date" required />
                      </label>
                      <div className="formGrid">
                        <label className="field">
                          Price (₹)
                          <input
                            name="price"
                            type="number"
                            min="0"
                            step="0.01"
                            required
                          />
                        </label>
                        <label className="field">
                          Advance paid (₹)
                          <input
                            name="advance"
                            type="number"
                            min="0"
                            step="0.01"
                            defaultValue="0"
                            required
                          />
                        </label>
                      </div>
                    </>
                  )}
                  <button className="primary full" disabled={busy}>
                    {busy ? "Saving…" : "Save " + modal}
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
