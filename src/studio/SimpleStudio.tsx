import { useEffect, useRef, useState } from "react";
import {
  Scissors,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Plus,
  Bookmark,
  Ruler,
  Check,
  CheckCircle2,
  Info,
  Download,
  Trash2,
  BookOpen,
  ShieldCheck,
  RotateCcw,
} from "lucide-react";
import {
  practiceTemplates,
  createPracticeProject,
  sewingSteps,
  joinLegend,
  validateStudioProject,
} from "./templates.js";
import { loadProjects, persistProjects, type StudioProject } from "./store";
import { BlouseSketch } from "../blouse/BlouseSketch";
import { PartDrawing, JoinDrawing } from "./PartDrawing";
import { compareCuttingLayouts } from "../blouse/cutting.js";
import { exportText } from "../fileExport";
import { measurementFields } from "../blouse/catalog.js";
import "../blouse/blouse.css";
import "./simple.css";
const sections = ["नाम और माप", "हर हिस्सा", "कपड़े पर जगह", "कैसे जोड़ें"];
export function SimpleStudio() {
  const [projects, setProjects] = useState<StudioProject[]>([]),
    [ready, setReady] = useState(false),
    [loadFailed, setLoadFailed] = useState(false),
    [page, setPage] = useState("home"),
    [projectId, setProjectId] = useState(""),
    [section, setSection] = useState(0),
    [selectedTemplate, setSelectedTemplate] = useState(""),
    [draftName, setDraftName] = useState(""),
    [error, setError] = useState(""),
    [message, setMessage] = useState(""),
    [saving, setSaving] = useState(false);
  const currentRef = useRef<StudioProject[]>([]),
    queue = useRef<Promise<any>>(Promise.resolve()),
    version = useRef(0),
    nameInput = useRef<HTMLInputElement>(null);
  useEffect(() => {
    document.documentElement.lang = "hi";
    document.title = "सिलाईगुरु • आसान ब्लाउज़";
    loadProjects()
      .then((data) => {
        currentRef.current = data;
        setProjects(data);
      })
      .catch(() => {
        setLoadFailed(true);
        setError(
          "पुराने रिकॉर्ड पढ़ नहीं पाए। उन्हें मिटाए बिना आगे बढ़ने के लिए ऐप दोबारा खोलें।",
        );
      })
      .finally(() => setReady(true));
  }, []);
  const save = async (next: StudioProject[]) => {
    if (!ready || loadFailed) {
      setError("स्टोरेज तैयार नहीं है। आपके पुराने रिकॉर्ड नहीं बदले गए।");
      return false;
    }
    try {
      next.forEach(validateStudioProject);
    } catch (e: any) {
      setError(e.message);
      return false;
    }
    currentRef.current = next;
    setProjects(next);
    setSaving(true);
    setError("");
    const seq = ++version.current;
    queue.current = queue.current
      .catch(() => {})
      .then(() => persistProjects(next));
    try {
      await queue.current;
      if (seq === version.current) {
        setSaving(false);
        setMessage("इस डिवाइस पर सेव है");
      }
      return true;
    } catch {
      if (seq === version.current) {
        setSaving(false);
        setError("सेव नहीं हो पाया। स्क्रीन न बंद करें; बैकअप लेकर स्टोरेज जाँचें।");
      }
      return false;
    }
  };
  const project = projects.find((p) => p.id === projectId),
    kit = practiceTemplates.find((t) => t.id === project?.templateId);
  const update = async (p: StudioProject) =>
    save(
      currentRef.current.map((old) =>
        old.id === p.id ? { ...p, updated: new Date().toISOString() } : old,
      ),
    );
  const start = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const p = createPracticeProject(
        selectedTemplate,
        draftName,
        crypto.randomUUID(),
      ) as StudioProject;
      if (await save([p, ...currentRef.current])) {
        setProjectId(p.id);
        setSection(0);
        setPage("work");
        setSelectedTemplate("");
        window.scrollTo(0, 0);
      }
    } catch (e: any) {
      setError(e.message);
    }
  };
  const open = (p: StudioProject) => {
    setProjectId(p.id);
    setSection(0);
    setPage("work");
    setError("");
    window.scrollTo(0, 0);
  };
  const backup = async () => {
    try {
      await exportText(
        "SilaiGuru-guided-blouses.json",
        JSON.stringify({ version: 1, projects: currentRef.current }, null, 2),
      );
      setMessage("बैकअप फ़ाइल तैयार है");
    } catch {
      setError("बैकअप शेयर / डाउनलोड नहीं हो सका।");
    }
  };
  const chooseTemplate = (id: string) => {
    setSelectedTemplate(id);
    setDraftName(
      "मेरा " + practiceTemplates.find((t) => t.id === id)?.name + " ब्लाउज़",
    );
    setError("");
    setTimeout(() => {
      nameInput.current?.focus();
      document
        .getElementById("start-template")
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
    }, 40);
  };
  return (
    <div className="sApp">
      <header className="sHeader">
        <button
          className="sBrand"
          onClick={() => setPage("home")}
          aria-label="सिलाईगुरु होम"
        >
          <span>
            <Scissors size={25} />
          </span>
          <strong>
            सिलाईगुरु<small>आसान ब्लाउज़ साथी</small>
          </strong>
        </button>
        <button
          className="sMyProjects"
          onClick={() => {
            setPage("saved");
            setError("");
          }}
        >
          <Bookmark size={18} />
          मेरे ब्लाउज़ <span>{projects.length}</span>
        </button>
      </header>
      <main className="sMain">
        {page === "home" && (
          <>
            <div className="sWelcome">
              <span className="sEyebrow">एक-एक कदम, बिल्कुल आसान</span>
              <h1>
                आज कौन-सा
                <br className="sMobileBreak" /> ब्लाउज़ सीखें?
              </h1>
              <p>
                नमूना चुनें, अपना नाम लिखें। फिर हर हिस्सा
                <br className="sMobileBreak" /> और उसे जोड़ने का तरीका देखें।
              </p>
            </div>
            <div className="sHow">
              <span>
                <b>1</b>टेम्पलेट चुनें
              </span>
              <ChevronRight size={15} />
              <span>
                <b>2</b>नाम लिखें
              </span>
              <ChevronRight size={15} />
              <span>
                <b>3</b>कदम देखें
              </span>
            </div>
            <div className="sSampleNotice">
              <Info size={19} />
              <span>
                <strong>पहले से भरे हुए अभ्यास टेम्पलेट</strong>इनके माप उदाहरण हैं, किसी
                व्यक्ति की जाँची हुई फिट नहीं। नाम बदलने से साइज नहीं बदलता। असली कपड़ा
                फिट किए पेपर से ही काटें।
              </span>
            </div>
            <section className="sTemplateGrid" aria-label="तैयार अभ्यास टेम्पलेट">
              {practiceTemplates.map((t, i) => (
                <button
                  key={t.id}
                  className={
                    "sTemplate " + (selectedTemplate === t.id ? "selected" : "")
                  }
                  onClick={() => chooseTemplate(t.id)}
                >
                  <div className={"sTemplateArt t" + i}>
                    <span>{t.level}</span>
                    <BlouseSketch
                      neck={t.id === "square-sleeveless" ? "square" : "round"}
                      princess={t.id === "princess-round"}
                      color={t.color}
                      sleeve={t.sleeve}
                    />
                    <small>अभ्यास नमूना • फिटिंग अप्रमाणित</small>
                  </div>
                  <div className="sTemplateText">
                    <span>टेम्पलेट {String(i + 1).padStart(2, "0")}</span>
                    <h2>{t.name}</h2>
                    <p>
                      {t.pieces.length} अलग हिस्से ·{" "}
                      {t.pieces.reduce((n, p) => n + p.quantity, 0)} कुल टुकड़े
                    </p>
                    <strong>
                      {selectedTemplate === t.id ? (
                        <>
                          <Check size={16} /> चुना गया
                        </>
                      ) : (
                        <>
                          इससे शुरू करें <ArrowRight size={16} />
                        </>
                      )}
                    </strong>
                  </div>
                </button>
              ))}
            </section>
            {selectedTemplate && (
              <form className="sStartForm" id="start-template" onSubmit={start}>
                <label>
                  यह ब्लाउज़ किस नाम से रखें?
                  <input
                    ref={nameInput}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    required
                    maxLength={80}
                    placeholder="जैसे: रीना का अभ्यास"
                  />
                </label>
                <button
                  className="sPrimary"
                  disabled={!ready || loadFailed || saving}
                >
                  {saving ? "सेव कर रहे हैं…" : "नाम सेव करें और शुरू करें"}
                  <ArrowRight size={18} />
                </button>
              </form>
            )}
            <div className="sHomeLinks">
              <button onClick={() => setPage("saved")}>
                <Bookmark size={21} />
                <span>
                  <strong>जहाँ छोड़ा था, वहीं से</strong>
                  <small>अपने सेव किए ब्लाउज़ खोलें</small>
                </span>
                <ChevronRight size={18} />
              </button>
              <button onClick={() => setPage("help")}>
                <ShieldCheck size={21} />
                <span>
                  <strong>ऐप पर कब भरोसा करें?</strong>
                  <small>सीमाएँ और जानकारी के स्रोत</small>
                </span>
                <ChevronRight size={18} />
              </button>
            </div>
            <a className="sCatalogLink" href="?view=designs">
              बाकी 12 ब्लाउज़ डिज़ाइन और पुरानी माप-बुक देखें <ChevronRight size={15} />
            </a>
          </>
        )}
        {page === "saved" && (
          <>
            <div className="sPageTitle">
              <div>
                <span className="sEyebrow">आपकी अपनी सिलाई डायरी</span>
                <h1>मेरे ब्लाउज़</h1>
              </div>
              <button className="sOutline" onClick={() => setPage("home")}>
                <Plus size={17} />
                नया ब्लाउज़
              </button>
            </div>
            {projects.length ? (
              <div className="sSavedList">
                {projects.map((p) => {
                  const t = practiceTemplates.find(
                    (t) => t.id === p.templateId,
                  )!;
                  const steps = sewingSteps(t);
                  return (
                    <article key={p.id} className="sSaved">
                      <button
                        className="sSavedSketch"
                        onClick={() => open(p)}
                        aria-label={p.name + " खोलें"}
                      >
                        <BlouseSketch
                          color={t.color}
                          sleeve={t.sleeve}
                          neck={
                            t.id === "square-sleeveless" ? "square" : "round"
                          }
                          princess={t.id === "princess-round"}
                        />
                      </button>
                      <div>
                        <small>अभ्यास टेम्पलेट · {t.name}</small>
                        <h2>{p.name}</h2>
                        <p>
                          {p.completed.length} / {steps.length} सिलाई चरण जाँचे
                        </p>
                        <button className="sPrimary" onClick={() => open(p)}>
                          जारी रखें <ArrowRight size={17} />
                        </button>
                      </div>
                      <button
                        className="sIcon sDelete"
                        aria-label={p.name + " हटाएँ"}
                        onClick={async () => {
                          if (
                            confirm(
                              "यह अभ्यास ब्लाउज़ और उसकी प्रगति हटा दें? बाकी रिकॉर्ड नहीं हटेंगे।",
                            )
                          )
                            await save(
                              currentRef.current.filter(
                                (item) => item.id !== p.id,
                              ),
                            );
                        }}
                      >
                        <Trash2 size={17} />
                      </button>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="sEmpty">
                <Bookmark size={38} />
                <h2>अभी कोई ब्लाउज़ सेव नहीं है</h2>
                <p>पहले कोई अभ्यास टेम्पलेट चुनें और नाम दें।</p>
                <button className="sPrimary" onClick={() => setPage("home")}>
                  टेम्पलेट चुनें <ArrowRight size={17} />
                </button>
              </div>
            )}
            <button className="sOutline" onClick={backup} disabled={!ready}>
              <Download size={17} />
              सभी ब्लाउज़ का बैकअप लें
            </button>
          </>
        )}
        {page === "work" && project && kit && (
          <>
            <button className="sBack" onClick={() => setPage("saved")}>
              <ChevronLeft size={17} />
              मेरे ब्लाउज़
            </button>
            <div className="sProjectHeading">
              <div>
                <span className="sEyebrow">{kit.name} · सिर्फ़ ब्लाउज़</span>
                <h1>{project.name}</h1>
              </div>
              <span className="sSaveState" role="status">
                {saving
                  ? "सेव हो रहा है…"
                  : error
                    ? "सेव स्थिति जाँचें"
                    : message || "इस डिवाइस पर सेव है"}
              </span>
            </div>
            <div className="sPracticeBadge">
              <Info size={17} />
              अभ्यास का नमूना • माप बदलने से सही फिट का पैटर्न नहीं बनता
            </div>
            <nav className="sStepsNav" aria-label="ब्लाउज़ के चार आसान कदम">
              {sections.map((label, i) => (
                <button
                  key={label}
                  className={section === i ? "active" : ""}
                  onClick={() => {
                    setSection(i);
                    setError("");
                    window.scrollTo(0, 0);
                  }}
                >
                  <span>{i + 1}</span>
                  {label}
                </button>
              ))}
            </nav>
            <div className="sWorkPanel">
              {section === 0 && (
                <ProjectSetup
                  key={project.id}
                  project={project}
                  onSave={update}
                  onNext={() => setSection(1)}
                  onError={setError}
                />
              )}
              {section === 1 && (
                <PartsView
                  key={project.id}
                  project={project}
                  onSave={update}
                  onNext={() => setSection(2)}
                  onError={setError}
                />
              )}
              {section === 2 && (
                <LayoutView
                  key={project.id}
                  project={project}
                  onSave={update}
                  onNext={() => setSection(3)}
                  onError={setError}
                />
              )}
              {section === 3 && (
                <SewingView
                  key={project.id}
                  project={project}
                  template={kit}
                  onSave={update}
                  onError={setError}
                />
              )}
            </div>
          </>
        )}
        {page === "help" && (
          <>
            <button className="sBack" onClick={() => setPage("home")}>
              <ChevronLeft size={17} />
              टेम्पलेट पर वापस
            </button>
            <div className="sPageTitle">
              <h1>साफ़ बात, सही उम्मीद</h1>
            </div>
            <div className="sHelp">
              <section>
                <ShieldCheck size={28} />
                <h2>क्या काम करता है?</h2>
                <p>
                  नाम और अभ्यास प्रोजेक्ट सेव करना, भरे हुए उदाहरणों के हिस्से देखना, आपके
                  दिए बॉक्सों की जगह गणना करना और सिलाई के सीखने वाले कदमों की प्रगति
                  रखना।
                </p>
              </section>
              <section>
                <Info size={28} />
                <h2>क्या जाँचा हुआ नहीं है?</h2>
                <p>
                  कोई template पेशेवर दर्ज़ी द्वारा सिलकर जाँचा हुआ साइज या fitted
                  pattern नहीं है। बॉडी के माप बदलने से गले, डार्ट या आस्तीन की नई कर्व
                  नहीं निकलती। चित्र काटने के पैमाने पर नहीं हैं।
                </p>
              </section>
              <section>
                <BookOpen size={28} />
                <h2>सीखने के स्रोत</h2>
                <p>
                  अपना हिंदी विवरण और अपने चित्र बनाए गए हैं। भरोसेमंद documentation से
                  pieces, grainline, matching notches और construction order के
                  सामान्य सिद्धांत पढ़े गए हैं; किसी दूसरे pattern का माप या चित्र कॉपी
                  नहीं किया गया।
                </p>
                <a
                  href="https://freesewing.org/docs/about/site/draft"
                  target="_blank"
                  rel="noreferrer"
                >
                  FreeSewing — माप, हिस्से और layout
                </a>
                <a
                  href="https://wiki.seamly.io/wiki/UserManual:Detail"
                  target="_blank"
                  rel="noreferrer"
                >
                  Seamly — piece labels, grainline और allowance
                </a>
                <a
                  href="https://blog.cashmerette.com/2021/02/upton-sewalong-assemble-the-princess-seamed-bodice.html"
                  target="_blank"
                  rel="noreferrer"
                >
                  Cashmerette — princess seams और shoulder assembly
                </a>
                <a
                  href="https://www.seamwork.com/sewing-tutorials/how-to-sew-a-lining-using-the-burrito-method"
                  target="_blank"
                  rel="noreferrer"
                >
                  Seamwork — लाइनिंग की अलग विधि (इन kits में नहीं)
                </a>
                <p>
                  किसी source में दिया allowance उसके अपने pattern के लिए है, इस ऐप के
                  हर blouse के लिए नहीं।
                </p>
              </section>
              <section>
                <Download size={28} />
                <h2>आपका डेटा</h2>
                <p>
                  यहाँ के नए guided प्रोजेक्ट इसी फ़ोन/ब्राउज़र में हैं, क्लाउड पर नहीं। पुरानी
                  माप-बुक अलग सुरक्षित रखी है। ऐप हटाने/डेटा साफ़ करने से रिकॉर्ड खो सकते
                  हैं। स्टोरेज एन्क्रिप्टेड ग्राहक तिजोरी नहीं है।
                </p>
                <button className="sOutline" onClick={backup} disabled={!ready}>
                  अपने प्रोजेक्ट का बैकअप लें <Download size={17} />
                </button>
              </section>
            </div>
          </>
        )}
        {error && (
          <div className="sError" role="alert">
            {error}
          </div>
        )}
        {!ready && (
          <p className="sLoading" role="status">
            आपके रिकॉर्ड खुल रहे हैं…
          </p>
        )}
        <footer className="sFooter">
          <span>
            <Scissors size={16} />
            सिलाईगुरु · एक-एक कदम साथ
          </span>
          <button onClick={() => setPage("help")}>मदद और सीमाएँ</button>
          <small>सांकेतिक चित्र, फिटिंग का प्रमाणपत्र नहीं।</small>
        </footer>
      </main>
    </div>
  );
}
function ProjectSetup({
  project,
  onSave,
  onNext,
  onError,
}: {
  project: StudioProject;
  onSave: (p: StudioProject) => Promise<boolean>;
  onNext: () => void;
  onError: (s: string) => void;
}) {
  const [name, setName] = useState(project.name),
    [measurements, setMeasurements] = useState<Record<string, string>>(
      Object.fromEntries(
        Object.entries(project.measurements).map(([k, v]) => [k, String(v)]),
      ),
    ),
    [notes, setNotes] = useState(project.notes);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          const m = Object.fromEntries(
            Object.entries(measurements).map(([k, v]) => [k, Number(v)]),
          );
          if (
            Object.values(m).some(
              (n) => !Number.isFinite(n) || n <= 0 || n > 300,
            )
          )
            throw Error("भरे हुए उदाहरण माप सही करें।");
          const changed =
            JSON.stringify(m) !== JSON.stringify(project.measurements);
          if (
            await onSave({
              ...project,
              name: name.trim(),
              measurements: m,
              notes,
              completed: changed ? [] : project.completed,
              activeStep: changed ? 0 : project.activeStep,
            })
          )
            onNext();
        } catch (e: any) {
          onError(e.message);
        }
      }}
    >
      <span className="sEyebrow">कदम 1 / 4</span>
      <h2>नाम लिखें, बाकी तैयार है</h2>
      <p className="sPanelIntro">
        अभ्यास template में उदाहरण पहले से भरे हैं। इन्हें ग्राहक का वास्तविक माप न मानें।
      </p>
      <label className="sField">
        ब्लाउज़ का नाम
        <input
          required
          maxLength={80}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </label>
      <details className="sDetails">
        <summary>
          <Ruler size={18} />
          उदाहरण के शरीर के माप देखें / बदलें <ChevronRight size={17} />
        </summary>
        <div className="sFieldsGrid">
          {Object.entries(measurements).map(([id, v]) => (
            <label className="sField" key={id}>
              {measurementFields.find((f) => f.id === id)?.label || id} (सेमी)
              <input
                type="number"
                min="0.01"
                max="300"
                step="any"
                value={v}
                onChange={(e) =>
                  setMeasurements({ ...measurements, [id]: e.target.value })
                }
              />
            </label>
          ))}
        </div>
        <p className="sCaution">
          ये केवल लिखे हुए body measurements हैं। इन्हें बदलने पर paper pieces का आकार या
          कर्व अपने-आप नहीं बदलता। जरूरत हो तो अगले कदम में वास्तविक पेपर के बाहरी माप अलग
          भरें।
        </p>
      </details>
      <label className="sField">
        नोट <small>(ज़रूरी नहीं)</small>
        <textarea
          value={notes}
          maxLength={4000}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          placeholder="कपड़े, फिटिंग या दर्ज़ी के लिए कुछ लिखें…"
        />
      </label>
      <button className="sPrimary" type="submit">
        सेव करें • सभी हिस्से देखें <ArrowRight size={18} />
      </button>
    </form>
  );
}
function PartsView({
  project,
  onSave,
  onNext,
  onError,
}: {
  project: StudioProject;
  onSave: (p: StudioProject) => Promise<boolean>;
  onNext: () => void;
  onError: (s: string) => void;
}) {
  const [partId, setPartId] = useState(project.pieces[0].id),
    [draft, setDraft] = useState(project.pieces.map((p) => ({ ...p })));
  const part = project.pieces.find((p) => p.id === partId) || project.pieces[0];
  return (
    <>
      <span className="sEyebrow">कदम 2 / 4</span>
      <h2>यह ब्लाउज़ किन हिस्सों से बनेगा?</h2>
      <p className="sPanelIntro">
        एक नाम पर टैप करें। उसका काम, संख्या और कहाँ जोड़ना है—सब नीचे मिलेगा।
      </p>
      <div className="sPartsChips">
        {project.pieces.map((p) => (
          <button
            key={p.id}
            className={p.id === part.id ? "active" : ""}
            onClick={() => setPartId(p.id)}
          >
            {p.name}
            <span>{p.quantity}</span>
          </button>
        ))}
      </div>
      <div className="sPartDetail">
        <div className="sPartArt">
          <PartDrawing piece={part} />
          <small>चित्र सिर्फ पहचान के लिए है।</small>
        </div>
        <div>
          <span className="sEyebrow">
            {part.material} · {part.quantity} टुकड़े
          </span>
          <h3>{part.name}</h3>
          <p>{part.role}</p>
          <dl className="sPartFacts">
            <div>
              <dt>जगह की चौड़ाई</dt>
              <dd>{part.width} सेमी</dd>
            </div>
            <div>
              <dt>जगह की लंबाई</dt>
              <dd>{part.length} सेमी</dd>
            </div>
            <div>
              <dt>धागे की दिशा</dt>
              <dd>{part.grain}</dd>
            </div>
          </dl>
          <h4>कहाँ जोड़ना है?</h4>
          <ul className="sJoinsList">
            {part.joins.map((j: string) => (
              <li key={j}>{j}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="sNote">
        <Info size={19} />
        <p>
          ऊपर की संख्याएँ सिर्फ़ अभ्यास में पेपर को रखने वाले बॉक्स की हैं। इनमें कटिंग की कर्व,
          असली डार्ट, गले का आकार या neckline-to-facing matching अपने-आप नहीं
          निकलती। सभी उदाहरण unlined / facing विधि के हैं; लाइनिंग शामिल नहीं है।
        </p>
      </div>
      <details className="sDetails">
        <summary>
          <Ruler size={18} />
          असली पेपर के बॉक्स-माप बदलें <ChevronRight size={17} />
        </summary>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            try {
              if (
                await onSave({
                  ...project,
                  pieces: draft,
                  completed: [],
                  activeStep: 0,
                })
              )
                onError("");
            } catch (e: any) {
              onError(e.message);
            }
          }}
        >
          <p className="sCaution">
            पेपर में seam, hem और बंद की जगह पहले से शामिल हो। आधे/मोड़ वाले पेपर को पूरा
            उतारें। इसे बदलने पर सिलाई की जाँच फिर से शुरू होगी; template की fitting
            verified नहीं होगी।
          </p>
          {draft.map((p, i) => (
            <div className="sPieceEdit" key={p.id}>
              <strong>{p.name}</strong>
              {[
                { k: "width", label: "चौड़ाई (सेमी)" },
                { k: "length", label: "लंबाई (सेमी)" },
                { k: "quantity", label: "संख्या" },
              ].map(({ k, label }) => (
                <label className="sField" key={k}>
                  {label}
                  <input
                    type="number"
                    step={k === "quantity" ? "1" : "any"}
                    min="0.1"
                    max={k === "quantity" ? 20 : 300}
                    value={p[k]}
                    onChange={(e) =>
                      setDraft(
                        draft.map((v, j) =>
                          j === i ? { ...v, [k]: Number(e.target.value) } : v,
                        ),
                      )
                    }
                  />
                </label>
              ))}
            </div>
          ))}
          <button className="sOutline" type="submit">
            बदले हुए माप सेव करें <Check size={17} />
          </button>
        </form>
      </details>
      <button className="sPrimary" onClick={onNext}>
        कपड़े पर पूरा लेआउट देखें <ArrowRight size={18} />
      </button>
    </>
  );
}
function LayoutView({
  project,
  onSave,
  onNext,
  onError,
}: {
  project: StudioProject;
  onSave: (p: StudioProject) => Promise<boolean>;
  onNext: () => void;
  onError: (s: string) => void;
}) {
  const [width, setWidth] = useState(String(project.fabricWidth)),
    [gap, setGap] = useState(String(project.gap)),
    [method, setMethod] = useState(0);
  const ref = useRef<SVGSVGElement>(null);
  let layouts: any[] = [],
    layoutError = "";
  try {
    layouts = compareCuttingLayouts({
      fabricWidth: project.fabricWidth,
      pieces: project.pieces,
      gap: project.gap,
    });
  } catch (e: any) {
    layoutError = e.message;
  }
  const current = layouts[method];
  const exportLayout = async () => {
    try {
      if (!ref.current) return;
      await exportText(
        "SilaiGuru-practice-layout.svg",
        ref.current.outerHTML,
        "image/svg+xml",
      );
    } catch {
      onError("लेआउट शेयर / सेव नहीं हुआ।");
    }
  };
  return (
    <>
      <span className="sEyebrow">कदम 3 / 4</span>
      <h2>सभी टुकड़े एक कपड़े पर</h2>
      <p className="sPanelIntro">
        अभ्यास के माप से लेआउट अभी दिख रहा है। यह <strong>एक खुली तह</strong> है; आधा
        मोड़ वाला layout नहीं।
      </p>
      <form
        className="sLayoutInputs"
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            compareCuttingLayouts({
              fabricWidth: Number(width),
              gap: Number(gap),
              pieces: project.pieces,
            });
            await onSave({
              ...project,
              fabricWidth: Number(width),
              gap: Number(gap),
            });
          } catch (e: any) {
            onError(e.message);
          }
        }}
      >
        <label className="sField">
          उपयोग वाली चौड़ाई (सेमी)
          <input
            type="number"
            min="20"
            max="300"
            step="any"
            required
            value={width}
            onChange={(e) => setWidth(e.target.value)}
          />
        </label>
        <label className="sField">
          बॉक्सों के बीच जगह (सेमी)
          <input
            type="number"
            min="0"
            max="10"
            step="any"
            required
            value={gap}
            onChange={(e) => setGap(e.target.value)}
          />
        </label>
        <button className="sOutline">
          लेआउट बदलें <RotateCcw size={16} />
        </button>
      </form>
      {current ? (
        <>
          <div className="sLayoutChoices">
            {layouts.map((r, i) => (
              <button
                className={method === i ? "active" : ""}
                key={r.method}
                onClick={() => setMethod(i)}
              >
                <span>{i === 0 ? "चौड़े हिस्से पहले" : "लंबे हिस्से पहले"}</span>
                <strong>{r.requiredLength.toFixed(1)} सेमी</strong>
                <small>सिर्फ़ बॉक्सों के लिए लंबाई</small>
              </button>
            ))}
          </div>
          <div className="sNote">
            <Info size={19} />
            <p>
              <strong>बॉक्स के किनारे पर कपड़ा न काटें।</strong> असली जाँचा हुआ पेपर उसके
              अंदर रखें और उसी की कटिंग आउटलाइन लें। चित्र पैमाने पर काटने का pattern नहीं
              है।
            </p>
          </div>
          <div className="sFabric">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              ref={ref}
              viewBox={`0 0 ${current.fabricWidth + 20} ${current.requiredLength + 25}`}
              role="img"
              aria-label="सभी नाम वाले हिस्सों का अभ्यास लेआउट"
            >
              <rect width="100%" height="100%" fill="#fffdf9" />
              <text x="10" y="6" fontSize="2.9" fill="#8b6d57">
                अभ्यास • फिटिंग अप्रमाणित • नाम बदलने से साइज नहीं बदलता
              </text>
              <rect
                x="10"
                y="11"
                width={current.fabricWidth}
                height={current.requiredLength}
                fill="#f0e5d4"
                stroke="#af9677"
                strokeWidth=".3"
              />
              {current.placements.map((p: any, i: number) => (
                <g key={i} transform={`translate(${p.x + 10} ${p.y + 11})`}>
                  <rect
                    width={p.width}
                    height={p.length}
                    fill={
                      ["#dbbac0", "#cdd5c0", "#d8c5ab", "#c6cfd5"][
                        project.pieces.findIndex((t) => t.id === p.id) % 4
                      ]
                    }
                    stroke="#aa8b70"
                    strokeWidth=".3"
                  />
                  <text x="1" y="3.5" fontSize="2.6" fill="#634d3c">
                    {i + 1}
                  </text>
                  {p.width >= 15 && p.length >= 12 && (
                    <text x="1" y={p.length - 2} fontSize="2.2" fill="#634d3c">
                      {p.name}
                    </text>
                  )}
                  <path
                    d={`M ${p.width * 0.6} ${p.length * 0.3} V ${p.length * 0.7} m -1 -2 1 2 1 -2`}
                    stroke="#865466"
                    strokeWidth=".35"
                    fill="none"
                  />
                </g>
              ))}
              <text
                x="10"
                y={current.requiredLength + 19}
                fontSize="2.7"
                fill="#9c7056"
              >
                एक तह • सीधा धागा ↓ • बॉक्स सिर्फ़ जगह हैं
              </text>
            </svg>
          </div>
          <div className="sAllPieces">
            {current.placements.map((p: any, i: number) => (
              <div key={i}>
                <b>{i + 1}</b>
                <span>
                  <strong>
                    {p.name} · {p.copy}
                  </strong>
                  <small>
                    {p.width} × {p.length} सेमी • ऊपर से {p.y.toFixed(1)}, बाएँ से{" "}
                    {p.x.toFixed(1)} सेमी
                  </small>
                </span>
              </div>
            ))}
          </div>
          <p className="sCaution">
            दूरी उपयोग वाले हिस्से के ऊपर-बाएँ से है, कपड़े की किनारे वाली पट्टी छोड़ने के बाद।
            सभी बाएँ-दाएँ जोड़ियों में पेपर पलटें। ये सरल shelf layouts हैं, सबसे कम कपड़े की
            गारंटी नहीं। सिकुड़न, दोष, प्रिंट मिलान और लाइनिंग शामिल नहीं।
          </p>
          <div className="sActions">
            <button className="sOutline" onClick={exportLayout}>
              <Download size={17} />
              लेआउट शेयर करें
            </button>
            <button className="sPrimary" onClick={onNext}>
              जोड़ना सीखें <ArrowRight size={18} />
            </button>
          </div>
        </>
      ) : (
        <div className="sError" role="alert">
          {layoutError}
        </div>
      )}
    </>
  );
}
function SewingView({
  project,
  template,
  onSave,
  onError,
}: {
  project: StudioProject;
  template: any;
  onSave: (p: StudioProject) => Promise<boolean>;
  onError: (s: string) => void;
}) {
  const steps = sewingSteps(template);
  const index = Math.min(project.activeStep, steps.length - 1),
    step = steps[index];
  const involved = step.parts
    .map((id: string) => project.pieces.find((p) => p.id === id))
    .filter(Boolean);
  return (
    <>
      <span className="sEyebrow">कदम 4 / 4</span>
      <h2>एक-एक जोड़, आराम से</h2>
      <div className="sSewingProgress">
        <span>
          चरण {index + 1} / {steps.length}
        </span>
        <strong>{project.completed.length} जाँच पूरी</strong>
      </div>
      <div className="sProgressTrack">
        <span
          style={{
            width: (project.completed.length / steps.length) * 100 + "%",
          }}
        />
      </div>
      <label className="sField">
        किस चरण पर जाना है?
        <select
          value={index}
          onChange={(e) =>
            onSave({ ...project, activeStep: Number(e.target.value) })
          }
        >
          {steps.map((s: any, i: number) => (
            <option key={s.id} value={i}>
              {i + 1}. {s.title}
              {project.completed.includes(i) ? " ✓" : ""}
            </option>
          ))}
        </select>
      </label>
      <article className="sInstruction">
        <h3>{step.title}</h3>
        {involved.length > 0 && (
          <>
            <JoinDrawing parts={involved} code={step.join} />
            <div className="sJoinCaption">
              {step.join === "check"
                ? "सभी नाम और टुकड़े पेपर से मिलाएँ"
                : step.join === "dart"
                  ? "डार्ट की लाइन केवल अपने फिट किए पेपर से लें"
                  : `${step.join} ↔ ${step.join}: ${joinLegend.find((j) => j.code === step.join)?.name || "जोड़"} के निशान मिलाएँ`}
            </div>
          </>
        )}
        <div className="sTools">
          <strong>क्या चाहिए?</strong>
          <span>{step.tools}</span>
        </div>
        <ol className="sInstructionList">
          {step.instructions.map((text: string, i: number) => (
            <li key={i}>
              <span>{i + 1}</span>
              <p>{text}</p>
            </li>
          ))}
        </ol>
        <div className="sQuality">
          <CheckCircle2 size={20} />
          <div>
            <strong>जाँचने की बात</strong>
            <p>{step.check}</p>
          </div>
        </div>
        <div className="sMistake">
          <Info size={19} />
          <div>
            <strong>यह गलती न करें</strong>
            <p>{step.mistake}</p>
          </div>
        </div>
      </article>
      <label className="sCheck">
        <input
          type="checkbox"
          checked={project.completed.includes(index)}
          onChange={async (e) => {
            const done = e.target.checked
              ? [...new Set([...project.completed, index])]
              : project.completed.filter((n) => n !== index);
            await onSave({ ...project, completed: done });
          }}
        />
        <span>
          मैंने इस चरण की जाँच कर ली है{" "}
          <small>आपकी अपनी checklist है, विशेषज्ञ की फिटिंग मंज़ूरी नहीं।</small>
        </span>
      </label>
      <div className="sActions">
        <button
          className="sOutline"
          disabled={index === 0}
          onClick={() => onSave({ ...project, activeStep: index - 1 })}
        >
          <ChevronLeft size={17} />
          पिछला
        </button>
        <button
          className="sPrimary"
          disabled={index === steps.length - 1}
          onClick={() => onSave({ ...project, activeStep: index + 1 })}
        >
          अगला चरण <ArrowRight size={18} />
        </button>
      </div>
      {index === steps.length - 1 && (
        <p className="sCaution">
          आप आख़िरी चरण पर हैं। सब चेक करने के बाद भी वास्तविक कपड़े और पहनने वाले पर fit
          जाँचना ज़रूरी है। ऐप पूरा होने का प्रमाणपत्र नहीं देता।
        </p>
      )}
    </>
  );
}
