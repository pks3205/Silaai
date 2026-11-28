import { CuttingGuide } from "./CuttingGuide";
import { useEffect, useRef, useState } from "react";
import {
  Scissors,
  Heart,
  Search,
  ArrowRight,
  ArrowUpRight,
  Ruler,
  Bookmark,
  ChevronRight,
  ChevronLeft,
  X,
  Check,
  Download,
  Trash2,
  Plus,
  Flower2,
  ShieldCheck,
  Info,
  SlidersHorizontal,
  CheckCircle2,
} from "lucide-react";
import {
  blouseDesigns,
  filterBlouses,
  sleeveOptions,
  colorOptions,
  measurementFields,
  validateMeasurements,
} from "./catalog.js";
import { BlouseSketch } from "./BlouseSketch";
import {
  loadBlouseState,
  persistBlouseState,
  emptyState,
  type BlouseState,
  type SavedBlouse,
} from "./storage";
import { exportText } from "../fileExport";
import "./blouse.css";
const categories = ["सभी", "सिंपल", "डिज़ाइनर", "बैक डिज़ाइन"];
const guide = [
  [
    "कपड़ा तैयार करें",
    "कपड़े की देखभाल के निर्देश के अनुसार धुलाई और इस्त्री करें। लाइनिंग और कपड़े का सिकुड़ना अलग-अलग जाँचें।",
  ],
  [
    "असली माप लें",
    "टेप को सीधा, आराम से रखें। कोई नाप अनुमान से न भरें। गले और आस्तीन की लंबाई पहनने वाले की पसंद से तय करें।",
  ],
  [
    "सैंपल फिटिंग कराएँ",
    "चुने हुए डिज़ाइन और माप से अनुभवी दर्ज़ी के साथ पहले सैंपल बनवाएँ। यह ऐप तैयार कटिंग पैटर्न नहीं बनाता।",
  ],
  [
    "फिर अच्छी सिलाई",
    "सैंपल में गला, कंधा, बाँह और आराम जाँचने के बाद ही असली कपड़ा काटें। हुक और लाइनिंग की फिनिशिंग जाँचें।",
  ],
];
export function BlouseApp() {
  const [state, setState] = useState<BlouseState>(emptyState),
    [loaded, setLoaded] = useState(false),
    [storageReady, setStorageReady] = useState(false),
    [working, setWorking] = useState(false),
    [error, setError] = useState(""),
    [toast, setToast] = useState("");
  const [tab, setTab] = useState("designs"),
    [category, setCategory] = useState("सभी"),
    [query, setQuery] = useState(""),
    [favoritesOnly, setFavoritesOnly] = useState(false);
  const [detailPanel, setDetailPanel] = useState("design");
  const [selected, setSelected] = useState<string | null>(null),
    [color, setColor] = useState("#97516a"),
    [sleeve, setSleeve] = useState("short"),
    [view, setView] = useState<"front" | "back">("front"),
    [projectName, setProjectName] = useState(""),
    [notes, setNotes] = useState(""),
    [editingSaved, setEditingSaved] = useState<string | null>(null);
  const [modal, setModal] = useState<"measure" | "help" | null>(null),
    [profileId, setProfileId] = useState(""),
    [measureName, setMeasureName] = useState(""),
    [measureNotes, setMeasureNotes] = useState(""),
    [unit, setUnit] = useState("cm"),
    [values, setValues] = useState<Record<string, string>>({}),
    [confirmed, setConfirmed] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<{
    type: "saved" | "measurements";
    id: string;
  } | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);
  const alertTimer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => {
    document.documentElement.lang = "hi";
    document.title = "सिलाईगुरु · ब्लाउज़ डिज़ाइन";
    loadBlouseState()
      .then((data) => {
        setState(data);
        setStorageReady(true);
      })
      .catch(() =>
        setError(
          "पुराना डेटा पढ़ा नहीं जा सका। नया डेटा सेव करने से पहले ऐप को दोबारा खोलें।",
        ),
      )
      .finally(() => setLoaded(true));
    return () => clearTimeout(alertTimer.current);
  }, []);
  const notice = (text: string) => {
    setToast(text);
    clearTimeout(alertTimer.current);
    alertTimer.current = setTimeout(() => setToast(""), 4000);
  };
  const commit = async (next: BlouseState) => {
    if (!storageReady) {
      setError(
        "स्टोरेज अभी उपलब्ध नहीं है। पुराना डेटा सुरक्षित रखने के लिए सेव रोक दिया गया है।",
      );
      return false;
    }
    setWorking(true);
    setError("");
    try {
      await persistBlouseState(next);
      setState(next);
      return true;
    } catch {
      setError("सेव नहीं हो पाया। फ़ोन / ब्राउज़र में जगह और स्टोरेज की अनुमति जाँचें।");
      return false;
    } finally {
      setWorking(false);
    }
  };
  const openDesign = (id: string, saved?: SavedBlouse) => {
    const d = blouseDesigns.find((d) => d.id === id);
    if (!d) return;
    setSelected(id);
    setDetailPanel("design");
    setColor(saved?.color || d.color);
    setSleeve(saved?.sleeve || d.sleeve);
    setProjectName(saved?.name || "");
    setNotes(saved?.notes || "");
    setEditingSaved(saved?.id || null);
    setView("front");
    setError("");
  };
  const close = () => {
    setSelected(null);
    setModal(null);
    setPendingDelete(null);
  };
  const dialogOpen = !!(selected || modal || pendingDelete);
  useEffect(() => {
    if (!dialogOpen) return;
    previousFocus.current = document.activeElement as HTMLElement;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const id = setTimeout(
      () =>
        document.querySelector<HTMLElement>('[role="dialog"] button')?.focus(),
      40,
    );
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "Tab") {
        const all = Array.from(
          document.querySelectorAll<HTMLElement>(
            '[role="dialog"] button:not(:disabled),[role="dialog"] input,[role="dialog"] textarea,[role="dialog"] select',
          ),
        ).filter((n) => n.offsetParent !== null);
        if (!all.length) return;
        const i = all.indexOf(document.activeElement as HTMLElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          all.at(-1)?.focus();
        } else if (!e.shiftKey && i === all.length - 1) {
          e.preventDefault();
          all[0].focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      clearTimeout(id);
      document.body.style.overflow = original;
      document.removeEventListener("keydown", key);
      previousFocus.current?.focus();
    };
  }, [dialogOpen]);
  useEffect(() => {
    if (!selected) return;
    document.querySelector(".bDialog")?.scrollTo(0, 0);
    const timer = setTimeout(
      () =>
        document
          .querySelector<HTMLElement>(
            detailPanel === "cutting" ? ".cBack" : ".bClose",
          )
          ?.focus(),
      40,
    );
    return () => clearTimeout(timer);
  }, [detailPanel]);
  const favorite = async (id: string) => {
    const exists = state.favorites.includes(id);
    if (
      await commit({
        ...state,
        favorites: exists
          ? state.favorites.filter((i) => i !== id)
          : [...state.favorites, id],
      })
    )
      notice(exists ? "पसंद से हटाया गया" : "आपकी पसंद में जोड़ा गया");
  };
  const exportData = async () => {
    try {
      await exportText(
        "SilaiGuru-blouse-backup.json",
        JSON.stringify(
          {
            app: "SilaiGuru blouse",
            exported: new Date().toISOString(),
            ...state,
          },
          null,
          2,
        ),
      );
      notice("बैकअप फ़ाइल तैयार है");
    } catch {
      setError("फ़ाइल सेव या शेयर नहीं हो पाई। फिर कोशिश करें।");
    }
  };
  const openMeasurement = (id = "") => {
    const p = state.measurements.find((p) => p.id === id);
    setProfileId(p?.id || "");
    setMeasureName(p?.name || "");
    setValues(
      p
        ? Object.fromEntries(
            Object.entries(p.values).map(([k, v]) => [k, String(v)]),
          )
        : {},
    );
    setMeasureNotes(p?.notes || "");
    setUnit("cm");
    setConfirmed(false);
    setModal("measure");
    setSelected(null);
    setError("");
  };
  const d = blouseDesigns.find((d) => d.id === selected);
  const visible = filterBlouses(query, category).filter(
    (d) => !favoritesOnly || state.favorites.includes(d.id),
  );
  const saveDesign = async () => {
    if (!d || !projectName.trim()) {
      setError("इस डिज़ाइन को सेव करने के लिए एक नाम लिखें।");
      return;
    }
    const item: SavedBlouse = {
      id: editingSaved || crypto.randomUUID(),
      designId: d.id,
      color,
      sleeve,
      name: projectName.trim(),
      notes: notes.trim(),
      created:
        state.saved.find((s) => s.id === editingSaved)?.created ||
        new Date().toISOString(),
    };
    if (
      await commit({
        ...state,
        saved: [item, ...state.saved.filter((s) => s.id !== item.id)],
      })
    ) {
      notice("आपका ब्लाउज़ डिज़ाइन सेव हो गया");
      setSelected(null);
    }
  };
  const exportSketch = async () => {
    const svg = previewRef.current?.querySelector("svg");
    if (!svg) return;
    try {
      const copy = svg.cloneNode(true) as SVGElement;
      copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      copy.setAttribute("width", "900");
      copy.setAttribute("height", "750");
      await exportText(
        "SilaiGuru-blouse-" + view + ".svg",
        copy.outerHTML,
        "image/svg+xml",
      );
      notice("डिज़ाइन स्केच तैयार है — यह कटिंग पैटर्न नहीं है");
    } catch {
      setError("स्केच सेव नहीं हुआ। फिर कोशिश करें।");
    }
  };
  return (
    <div className="blouseApp">
      <header className="bHeader">
        <a
          className="bBrand"
          href="#"
          onClick={(e) => {
            e.preventDefault();
            setTab("designs");
          }}
        >
          <span className="bLogo">
            <Scissors size={25} />
          </span>
          <span>
            सिलाईगुरु<small>सिर्फ़ आपके ब्लाउज़ के लिए</small>
          </span>
        </a>
        <nav aria-label="मुख्य मेनू">
          <button
            className={tab === "designs" ? "active" : ""}
            onClick={() => setTab("designs")}
          >
            डिज़ाइन चुनें
          </button>
          <button
            className={tab === "saved" ? "active" : ""}
            onClick={() => setTab("saved")}
          >
            मेरे डिज़ाइन <span>{state.saved.length}</span>
          </button>
        </nav>
        <button
          className="bButton bOutline"
          onClick={() => {
            setTab("measurements");
          }}
        >
          <Ruler size={17} />
          <span>मेरी माप-बुक</span>
        </button>
      </header>
      <main className="bMain">
        <div className="bEyebrow">
          <span />
          सुई-धागे से, आपकी पसंद तक
        </div>
        {tab === "designs" && (
          <>
            <section className="bHero">
              <div className="bHeroCopy">
                <span className="bHeroTag">
                  <Flower2 size={14} />
                  हर साड़ी का अपना साथी
                </span>
                <h1>
                  आपकी साड़ी।
                  <br />
                  आपका <em>ब्लाउज़।</em>
                  <span className="bUnderline" />
                </h1>
                <p>
                  गला हो मनपसंद, आस्तीन हो आपके अंदाज़ की।
                  <br />
                  एक सुंदर डिज़ाइन चुनिए, बाकी बातें साथ तय करेंगे।
                </p>
                <button
                  className="bButton bPrimary"
                  onClick={() =>
                    document
                      .getElementById("design-library")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" })
                  }
                >
                  अपना डिज़ाइन चुनें <ArrowRight size={17} />
                </button>
                <div className="bHeroFeatures">
                  <span>
                    <Check size={13} />
                    पूरी तरह हिंदी में
                  </span>
                  <span>
                    <Check size={13} />
                    बिना लॉगिन
                  </span>
                  <span>
                    <Check size={13} />
                    फ़ोन पर सेव
                  </span>
                </div>
              </div>
              <div className="bHeroArt">
                <span className="bArtLabel">THE BLOUSE EDIT / ब्लाउज़ कलेक्शन</span>
                <div className="bGhostSketch">
                  <BlouseSketch neck="boat" sleeve="elbow" color="#b3997c" />
                </div>
                <div className="bMainSketch">
                  <BlouseSketch
                    neck="heart"
                    sleeve="elbow"
                    color="#79364e"
                    border
                  />
                </div>
                <div className="bArtNote">
                  <span>
                    <Scissors size={18} />
                  </span>
                  <div>
                    छोटी-छोटी बारीकियाँ।<strong>आपका अपना अंदाज़।</strong>
                  </div>
                </div>
                <span className="bArtCaption">प्यार से चुनें। सलीके से सिलें।</span>
              </div>
            </section>
            <div className="bQuickRow">
              <button
                onClick={() => {
                  setCategory("बैक डिज़ाइन");
                  document
                    .getElementById("design-library")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                <span className="bQuickIcon">
                  <Scissors size={20} />
                </span>
                <span>
                  <strong>पीछे से भी खूबसूरत</strong>
                  <small>डोरी, डीप बैक और कीहोल</small>
                </span>
                <ArrowUpRight size={18} />
              </button>
              <button onClick={() => openMeasurement()}>
                <span className="bQuickIcon green">
                  <Ruler size={20} />
                </span>
                <span>
                  <strong>अच्छी फिट की शुरुआत</strong>
                  <small>अपने असली माप लिखकर रखें</small>
                </span>
                <ArrowUpRight size={18} />
              </button>
              <button onClick={() => setModal("help")}>
                <span className="bQuickIcon gold">
                  <Flower2 size={20} />
                </span>
                <span>
                  <strong>पहली बार सिलवा रही हैं?</strong>
                  <small>शुरू करने की आसान बातें</small>
                </span>
                <ArrowUpRight size={18} />
              </button>
            </div>
            <section id="design-library" className="bLibrary">
              <div className="bSectionTitle">
                <div>
                  <span className="bEyebrow">पसंद आपकी, अंदाज़ आपका</span>
                  <h2>कौन-सा डिज़ाइन पसंद है?</h2>
                  <p>हर डिज़ाइन खोलकर उसका आगे-पीछे का स्केच देखें।</p>
                </div>
                <span className="bCount">
                  {blouseDesigns.length} चुने हुए डिज़ाइन
                </span>
              </div>
              <div className="bFilters">
                <div className="bTabs" aria-label="डिज़ाइन की श्रेणी">
                  {categories.map((c) => (
                    <button
                      className={category === c ? "active" : ""}
                      key={c}
                      onClick={() => setCategory(c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
                <div className="bFilterActions">
                  <label className="bSearch">
                    <Search size={17} />
                    <input
                      aria-label="डिज़ाइन खोजें"
                      placeholder="डिज़ाइन खोजें…"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                    />
                  </label>
                  <button
                    className={
                      "bFavoriteFilter " + (favoritesOnly ? "active" : "")
                    }
                    aria-pressed={favoritesOnly}
                    onClick={() => setFavoritesOnly(!favoritesOnly)}
                  >
                    <Heart
                      size={17}
                      fill={favoritesOnly ? "currentColor" : "none"}
                    />
                    <span>मेरी पसंद</span>
                    {state.favorites.length > 0 && (
                      <small>{state.favorites.length}</small>
                    )}
                  </button>
                </div>
              </div>
              {!loaded ? (
                <div className="bEmpty">आपके डिज़ाइन खुल रहे हैं…</div>
              ) : visible.length ? (
                <div className="bDesignGrid">
                  {visible.map((item, i) => (
                    <article className="bDesignCard" key={item.id}>
                      <div
                        className={
                          "bCardArt tone-" + (blouseDesigns.indexOf(item) % 4)
                        }
                      >
                        <button
                          className="bArtOpen"
                          aria-label={item.name + " देखें"}
                          onClick={() => openDesign(item.id)}
                        >
                          <BlouseSketch {...item} />
                          <span className="bViewSketch">
                            डिज़ाइन देखें <ArrowUpRight size={14} />
                          </span>
                        </button>
                        <span className="bCardTag">{item.tag}</span>
                        <button
                          className={
                            "bHeart " +
                            (state.favorites.includes(item.id) ? "active" : "")
                          }
                          aria-label={
                            item.name +
                            (state.favorites.includes(item.id)
                              ? " पसंद से हटाएँ"
                              : " पसंद करें")
                          }
                          aria-pressed={state.favorites.includes(item.id)}
                          disabled={working}
                          onClick={() => favorite(item.id)}
                        >
                          <Heart
                            size={17}
                            fill={
                              state.favorites.includes(item.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                        <span className="bDesignNumber">
                          {String(blouseDesigns.indexOf(item) + 1).padStart(
                            2,
                            "0",
                          )}{" "}
                          / ब्लाउज़ एडिट
                        </span>
                      </div>
                      <button
                        className="bCardTitle"
                        onClick={() => openDesign(item.id)}
                      >
                        <span>
                          <h3>{item.name}</h3>
                          <small>
                            {item.category} ·{" "}
                            {
                              sleeveOptions.find((s) => s.id === item.sleeve)
                                ?.name
                            }
                          </small>
                        </span>
                        <span className="bCardArrow">
                          <ArrowUpRight size={19} />
                        </span>
                      </button>
                      <button
                        className="cCardEntry"
                        onClick={() => {
                          openDesign(item.id);
                          setDetailPanel("cutting");
                        }}
                      >
                        <Scissors size={14} />
                        कटिंग समझें <ArrowRight size={14} />
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="bEmpty">
                  <Search size={32} />
                  <h3>अभी कोई डिज़ाइन नहीं मिला</h3>
                  <p>दूसरा नाम खोजें या फ़िल्टर हटाएँ।</p>
                  <button
                    className="bButton bOutline"
                    onClick={() => {
                      setQuery("");
                      setCategory("सभी");
                      setFavoritesOnly(false);
                    }}
                  >
                    सभी डिज़ाइन देखें
                  </button>
                </div>
              )}
            </section>
            <section className="bBottomTip">
              <span className="bTipIcon">
                <Ruler size={27} />
              </span>
              <div>
                <span className="bEyebrow">एक छोटी-सी याद</span>
                <h3>खूबसूरत डिज़ाइन, सही माप के साथ।</h3>
                <p>
                  यहाँ माप लिखें और डिज़ाइन सहेजें। असली कपड़ा काटने से पहले सैंपल फिटिंग ज़रूर
                  कराएँ।
                </p>
              </div>
              <button
                className="bButton bOutline"
                onClick={() => openMeasurement()}
              >
                माप लिखें <ArrowRight size={16} />
              </button>
            </section>
          </>
        )}
        {tab === "saved" && (
          <section>
            <div className="bSectionTitle">
              <div>
                <h1>मेरे ब्लाउज़ डिज़ाइन</h1>
                <p>आपकी चुनी हुई रंग, आस्तीन और नोट्स वाली छोटी-सी डायरी।</p>
              </div>
              <button
                className="bButton bOutline"
                disabled={!loaded}
                onClick={exportData}
              >
                <Download size={17} />
                बैकअप लें
              </button>
            </div>
            {state.saved.length ? (
              <div className="bSavedGrid">
                {state.saved.map((item) => {
                  const base = blouseDesigns.find(
                    (d) => d.id === item.designId,
                  );
                  if (!base) return null;
                  return (
                    <article className="bSavedCard" key={item.id}>
                      <button
                        className="bSavedArt"
                        onClick={() => openDesign(item.designId, item)}
                      >
                        <BlouseSketch
                          {...base}
                          color={item.color}
                          sleeve={item.sleeve}
                        />
                      </button>
                      <div>
                        <span className="bEyebrow">{base.name}</span>
                        <h3>{item.name}</h3>
                        <p>{item.notes || "अभी कोई नोट नहीं लिखा है।"}</p>
                        <small>
                          {new Date(item.created).toLocaleDateString("hi-IN")}
                        </small>
                        <div className="bInlineButtons">
                          <button
                            className="bButton bOutline"
                            onClick={() => openDesign(item.designId, item)}
                          >
                            खोलें / बदलें <ChevronRight size={16} />
                          </button>
                          <button
                            className="bIcon danger"
                            aria-label={item.name + " हटाएँ"}
                            onClick={() =>
                              setPendingDelete({ type: "saved", id: item.id })
                            }
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="bEmpty">
                <Bookmark size={38} />
                <h2>आपकी पहली पसंद का इंतज़ार है</h2>
                <p>कोई डिज़ाइन खोलें, रंग और आस्तीन चुनें, फिर नाम देकर सेव करें।</p>
                <button
                  className="bButton bPrimary"
                  onClick={() => setTab("designs")}
                >
                  डिज़ाइन चुनें <ArrowRight size={17} />
                </button>
              </div>
            )}
          </section>
        )}
        {tab === "measurements" && (
          <section>
            <div className="bSectionTitle">
              <div>
                <h1>मेरी माप-बुक</h1>
                <p>
                  खाली माप का अनुमान नहीं लगाया जाता। जितना असली माप लिया है, उतना
                  ही लिखें।
                </p>
              </div>
              <button
                className="bButton bPrimary"
                onClick={() => openMeasurement()}
              >
                <Plus size={17} />
                नए माप लिखें
              </button>
            </div>
            {state.measurements.length ? (
              <div className="bMeasurements">
                {state.measurements.map((p) => (
                  <article className="bMeasureCard" key={p.id}>
                    <div className="bMeasureTitle">
                      <span>
                        <Ruler size={22} />
                      </span>
                      <div>
                        <h3>{p.name}</h3>
                        <small>
                          अपडेट:{" "}
                          {new Date(p.updated).toLocaleDateString("hi-IN")}
                        </small>
                      </div>
                    </div>
                    <dl>
                      {Object.entries(p.values).map(([key, value]) => (
                        <div key={key}>
                          <dt>
                            {measurementFields.find((f) => f.id === key)
                              ?.label || key}
                          </dt>
                          <dd>
                            {value} <small>सेमी</small>
                          </dd>
                        </div>
                      ))}
                    </dl>
                    {p.notes && <p>{p.notes}</p>}
                    <div className="bInlineButtons">
                      <button
                        className="bButton bOutline"
                        onClick={() => openMeasurement(p.id)}
                      >
                        माप बदलें
                      </button>
                      <button
                        className="bIcon danger"
                        aria-label={p.name + " के माप हटाएँ"}
                        onClick={() =>
                          setPendingDelete({ type: "measurements", id: p.id })
                        }
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="bEmpty">
                <Ruler size={40} />
                <h2>सही फिट की अपनी डायरी</h2>
                <p>
                  ब्लाउज़ के माप नाम के साथ रखें। इंच में लिखे माप भी सेमी में बदलकर सेव होंगे।
                </p>
                <button
                  className="bButton bPrimary"
                  onClick={() => openMeasurement()}
                >
                  पहले माप लिखें
                </button>
              </div>
            )}
            <div className="bNotice">
              <ShieldCheck size={20} />
              <p>
                माप केवल इस फ़ोन / ब्राउज़र में रहते हैं। यह एन्क्रिप्टेड तिजोरी नहीं है। फ़ोन
                का ऐप डेटा मिटाने या ऐप हटाने पर माप खो सकते हैं। ज़रूरी रिकॉर्ड का{" "}
                <button onClick={exportData}>बैकअप लें।</button>
              </p>
            </div>
          </section>
        )}
        {!dialogOpen && error && (
          <div className="bError" role="alert">
            {error}
            <button
              className="bIcon"
              aria-label="संदेश हटाएँ"
              onClick={() => setError("")}
            >
              <X size={17} />
            </button>
          </div>
        )}
        <footer className="bFooter">
          <a
            className="bFooterBrand"
            href="#"
            onClick={(e) => {
              e.preventDefault();
              setTab("designs");
            }}
          >
            <Scissors size={17} />
            सिलाईगुरु <span>· ब्लाउज़ की छोटी-सी दुनिया</span>
          </a>
          <button onClick={() => setModal("help")}>
            मदद और ज़रूरी जानकारी <ArrowUpRight size={14} />
          </button>
          <p>डिज़ाइन स्केच सांकेतिक हैं, कटिंग पैटर्न नहीं।</p>
        </footer>
      </main>
      <nav className="bMobileNav" aria-label="मोबाइल मेनू">
        {[
          { id: "designs", label: "डिज़ाइन", icon: Scissors },
          { id: "saved", label: "मेरे डिज़ाइन", icon: Bookmark },
          { id: "measurements", label: "माप-बुक", icon: Ruler },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={tab === id ? "active" : ""}
            onClick={() => {
              setTab(id);
              window.scrollTo(0, 0);
            }}
          >
            <Icon size={20} />
            {label}
          </button>
        ))}
      </nav>
      {toast && (
        <div className="bToast" role="status">
          <CheckCircle2 size={20} />
          {toast}
        </div>
      )}
      {dialogOpen && (
        <div className="bBackdrop" onClick={close}>
          <section
            className={
              "bDialog " +
              (selected
                ? detailPanel === "cutting"
                  ? "bCuttingDialog"
                  : "bDesignDialog"
                : "")
            }
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialog-title"
            onClick={(e) => e.stopPropagation()}
          >
            <button className="bClose bIcon" aria-label="बंद करें" onClick={close}>
              <X size={21} />
            </button>
            {d && detailPanel === "cutting" && (
              <CuttingGuide
                key={d.id + sleeve}
                design={d}
                sleeve={sleeve}
                onBack={() => setDetailPanel("design")}
              />
            )}
            {d && detailPanel === "design" && (
              <>
                <div className="bDetailArt">
                  <span className="bEyebrow">आपकी पसंद, एक नज़र में</span>
                  <div ref={previewRef}>
                    <BlouseSketch
                      {...d}
                      color={color}
                      sleeve={sleeve}
                      view={view}
                    />
                  </div>
                  <div className="bSegment">
                    <button
                      className={view === "front" ? "active" : ""}
                      onClick={() => setView("front")}
                    >
                      सामने
                    </button>
                    <button
                      className={view === "back" ? "active" : ""}
                      onClick={() => setView("back")}
                    >
                      पीछे
                    </button>
                  </div>
                  <small>रंग और आकार केवल डिज़ाइन समझाने के लिए हैं।</small>
                  <button className="bSketchExport" onClick={exportSketch}>
                    <Download size={16} />
                    स्केच सेव / शेयर करें
                  </button>
                </div>
                <div className="bDetailBody">
                  <span className="bEyebrow">{d.category} / ब्लाउज़ एडिट</span>
                  <h2 id="dialog-title">{d.name}</h2>
                  <p>{d.desc}</p>
                  <fieldset className="bColorField">
                    <legend>अपना रंग चुनें</legend>
                    <div>
                      {colorOptions.map((c) => (
                        <button
                          key={c.value}
                          className={
                            "bSwatch " + (color === c.value ? "active" : "")
                          }
                          style={{ background: c.value }}
                          aria-label={c.name}
                          aria-pressed={color === c.value}
                          onClick={() => setColor(c.value)}
                        >
                          {color === c.value && <Check size={16} />}
                        </button>
                      ))}
                      <label className="bCustomColor" title="अपना रंग">
                        <Plus size={17} />
                        <input
                          aria-label="मनपसंद रंग चुनें"
                          type="color"
                          value={color}
                          onChange={(e) => setColor(e.target.value)}
                        />
                      </label>
                    </div>
                  </fieldset>
                  <label className="bField">
                    आस्तीन कैसी रखें?
                    <select
                      value={sleeve}
                      onChange={(e) => setSleeve(e.target.value)}
                    >
                      {sleeveOptions.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <div className="bFabricDetails">
                    <div>
                      <span>सुझाए गए कपड़े</span>
                      <strong>{d.fabric}</strong>
                    </div>
                    <div>
                      <span>बंद करने का तरीका</span>
                      <strong>{d.closure}</strong>
                    </div>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveDesign();
                    }}
                  >
                    <label className="bField">
                      सेव करने का नाम
                      <input
                        required
                        maxLength={80}
                        placeholder="जैसे: माँ की हरी साड़ी के लिए"
                        value={projectName}
                        onChange={(e) => setProjectName(e.target.value)}
                      />
                    </label>
                    <label className="bField">
                      अपनी बात लिखें <small>(ज़रूरी नहीं)</small>
                      <textarea
                        maxLength={2000}
                        rows={2}
                        placeholder="गले की पसंद, कपड़ा, किनारी या दर्ज़ी के लिए नोट…"
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                      />
                    </label>
                    <button
                      className="bButton bPrimary bFull"
                      disabled={working || !loaded}
                    >
                      {working
                        ? "सेव हो रहा है…"
                        : editingSaved
                          ? "बदलाव सेव करें"
                          : "यह डिज़ाइन सेव करें"}
                      <Bookmark size={17} />
                    </button>
                  </form>
                  <button
                    className="bButton bOutline bFull cOpen"
                    onClick={() => {
                      setDetailPanel("cutting");
                      setError("");
                      document.querySelector(".bDialog")?.scrollTo(0, 0);
                    }}
                  >
                    <Scissors size={18} /> कटिंग और कपड़े का लेआउट देखें{" "}
                    <ArrowRight size={17} />
                  </button>
                  <div className="bSmallTip">
                    <Info size={17} />
                    <span>{d.tip}</span>
                  </div>
                </div>
              </>
            )}
            {modal === "measure" && (
              <>
                <span className="bEyebrow">आराम से लें, ध्यान से लिखें</span>
                <h2 id="dialog-title">
                  {profileId ? "माप में बदलाव करें" : "ब्लाउज़ के माप लिखें"}
                </h2>
                <p className="bDialogIntro">
                  कोई नाप नहीं लिया है तो खाली छोड़ दें। सभी माप बाद में बदले जा सकते हैं।
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setError("");
                    try {
                      if (!measureName.trim())
                        throw Error("माप रखने के लिए नाम लिखें।");
                      if (!confirmed)
                        throw Error("माप और इकाई जाँचने की पुष्टि करें।");
                      const checked = validateMeasurements(
                        values,
                        unit,
                      ) as Record<string, number>;
                      const p = {
                        id: profileId || crypto.randomUUID(),
                        name: measureName.trim(),
                        values: checked,
                        notes: measureNotes.trim(),
                        updated: new Date().toISOString(),
                      };
                      if (
                        await commit({
                          ...state,
                          measurements: [
                            p,
                            ...state.measurements.filter(
                              (old) => old.id !== p.id,
                            ),
                          ],
                        })
                      ) {
                        setModal(null);
                        setTab("measurements");
                        notice("माप सेव हो गए — सभी माप सेमी में रखे गए हैं");
                      }
                    } catch (e: any) {
                      setError(e.message);
                    }
                  }}
                >
                  <div className="bMeasureTop">
                    <label className="bField">
                      नाम
                      <input
                        required
                        maxLength={80}
                        placeholder="आपका / ग्राहक का नाम"
                        value={measureName}
                        onChange={(e) => setMeasureName(e.target.value)}
                      />
                    </label>
                    <label className="bField">
                      आप किस इकाई में लिखेंगे?
                      <select
                        value={unit}
                        onChange={(e) => {
                          if (Object.values(values).some((v) => v !== "")) {
                            if (
                              !confirm(
                                "इकाई बदलने पर भरे हुए माप नई इकाई में बदल जाएँगे। जारी रखें?",
                              )
                            )
                              return;
                            const factor =
                              e.target.value === "in" ? 1 / 2.54 : 2.54;
                            setValues(
                              Object.fromEntries(
                                Object.entries(values).map(([k, v]) => [
                                  k,
                                  v === ""
                                    ? ""
                                    : String(
                                        Number((Number(v) * factor).toFixed(2)),
                                      ),
                                ]),
                              ),
                            );
                          }
                          setUnit(e.target.value);
                          setConfirmed(false);
                        }}
                      >
                        <option value="cm">सेमी (cm)</option>
                        <option value="in">इंच (in)</option>
                      </select>
                    </label>
                  </div>
                  <div className="bMeasureFields">
                    {measurementFields.map((f) => (
                      <label key={f.id} className="bField">
                        {f.label}
                        <div className="bUnitInput">
                          <input
                            aria-label={f.label}
                            type="number"
                            inputMode="decimal"
                            step="any"
                            min="0.01"
                            max={unit === "in" ? 118.11 : 300}
                            placeholder="खाली"
                            value={values[f.id] || ""}
                            onChange={(e) => {
                              setValues({ ...values, [f.id]: e.target.value });
                              setConfirmed(false);
                            }}
                          />
                          <span>{unit === "in" ? "इंच" : "सेमी"}</span>
                        </div>
                        <small>{f.hint}</small>
                      </label>
                    ))}
                  </div>
                  <label className="bField">
                    खास नोट
                    <textarea
                      value={measureNotes}
                      onChange={(e) => setMeasureNotes(e.target.value)}
                      maxLength={2000}
                      rows={2}
                      placeholder="फिटिंग में किस बात का ध्यान रखना है?"
                    />
                  </label>
                  <label className="bCheck">
                    <input
                      type="checkbox"
                      checked={confirmed}
                      onChange={(e) => setConfirmed(e.target.checked)}
                    />
                    <span>मैंने भरे हुए माप और उनकी इकाई ध्यान से जाँच ली है।</span>
                  </label>
                  <button
                    className="bButton bPrimary bFull"
                    disabled={!confirmed || working || !loaded}
                  >
                    {working ? "सेव हो रहा है…" : "जाँचे हुए माप सेव करें"}
                    <Check size={17} />
                  </button>
                </form>
              </>
            )}
            {modal === "help" && (
              <>
                <span className="bEyebrow">एक-एक कदम, आसानी से</span>
                <h2 id="dialog-title">ब्लाउज़ सिलवाने से पहले</h2>
                <p className="bDialogIntro">
                  यह ऐप डिज़ाइन चुनने, स्केच देखने और माप लिखने की आसान डायरी है।
                </p>
                <ol className="bGuide">
                  {guide.map(([title, text], i) => (
                    <li key={title}>
                      <span>{String(i + 1).padStart(2, "0")}</span>
                      <div>
                        <h3>{title}</h3>
                        <p>{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <div className="bNotice">
                  <ShieldCheck size={21} />
                  <p>
                    आपका डेटा इस फ़ोन / ब्राउज़र में सेव होता है, क्लाउड पर नहीं। ऐप हटाने
                    या डेटा साफ़ करने से रिकॉर्ड खो सकते हैं। असली ग्राहक का संवेदनशील डेटा
                    रखने से पहले उनकी सहमति लें।
                  </p>
                </div>
                <button
                  className="bButton bOutline bFull"
                  disabled={!loaded}
                  onClick={exportData}
                >
                  <Download size={17} />
                  सभी रिकॉर्ड का बैकअप लें
                </button>
                <p className="bHonesty">
                  इस सरल संस्करण में फोटो से माप पढ़ना, AI डिज़ाइन बनाना और अपने-आप
                  ब्लाउज़ की कटिंग निकालना उपलब्ध नहीं है।
                </p>
              </>
            )}
            {pendingDelete && (
              <>
                <span className="bEyebrow">एक बार पक्का कर लें</span>
                <h2 id="dialog-title">यह रिकॉर्ड हटा दें?</h2>
                <p className="bDialogIntro">
                  हटाने के बाद यह रिकॉर्ड वापस नहीं आएगा। बाकी डिज़ाइन और माप सुरक्षित
                  रहेंगे।
                </p>
                <div className="bInlineButtons">
                  <button
                    className="bButton bOutline"
                    onClick={() => setPendingDelete(null)}
                  >
                    नहीं, रहने दें
                  </button>
                  <button
                    className="bButton bDanger"
                    disabled={working}
                    onClick={async () => {
                      const next = {
                        ...state,
                        [pendingDelete.type]: state[pendingDelete.type].filter(
                          (item) => item.id !== pendingDelete.id,
                        ),
                      };
                      if (await commit(next)) {
                        setPendingDelete(null);
                        notice("रिकॉर्ड हटा दिया गया");
                      }
                    }}
                  >
                    हाँ, हटा दें <Trash2 size={17} />
                  </button>
                </div>
              </>
            )}
            {error && (
              <div className="bError" role="alert">
                {error}
                <button
                  className="bIcon"
                  aria-label="संदेश हटाएँ"
                  onClick={() => setError("")}
                >
                  <X size={17} />
                </button>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
