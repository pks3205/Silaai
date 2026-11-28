import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Download,
  Info,
  Plus,
  Ruler,
  Trash2,
} from "lucide-react";
import { initialCuttingPieces, compareCuttingLayouts } from "./cutting.js";
import { exportText } from "../fileExport";
import "./cutting.css";
type Piece = {
  id: string;
  name: string;
  width: string;
  length: string;
  quantity: number;
};
function PieceDiagram({
  kind,
  princess = false,
}: {
  kind: string;
  princess?: boolean;
}) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 320 240"
      role="img"
      aria-label={
        kind === "sleeve"
          ? "आस्तीन का सांकेतिक कटिंग चित्र"
          : kind === "back"
            ? "पीछे के हिस्से का सांकेतिक कटिंग चित्र"
            : "आगे के हिस्से का सांकेतिक कटिंग चित्र"
      }
    >
      <defs>
        <pattern
          id={"dots" + kind}
          width="12"
          height="12"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="1" cy="1" r=".6" fill="#d6c8b5" />
        </pattern>
      </defs>
      <rect width="320" height="240" fill={"url(#dots" + kind + ")"} />
      {kind === "sleeve" ? (
        <>
          <path
            d="M57 178 77 88Q160-15 243 88L263 178Z"
            fill="#eadbd0"
            stroke="#9d725c"
            strokeWidth="1.5"
          />
          <path
            d="M69 168 88 94Q160 0 232 94L251 168Z"
            stroke="#b28d77"
            fill="none"
            strokeDasharray="4 4"
          />
          <path d="M160 55V155m-5-7 5 7 5-7" stroke="#8b5366" fill="none" />
          <text x="173" y="130">
            सीधा धागा
          </text>
          <text x="111" y="201">
            बाएँ और दाएँ की जोड़ी
          </text>
        </>
      ) : princess && kind === "front" ? (
        <>
          <path
            d="M51 54Q82 60 99 86L88 181H41V70Z"
            fill="#eadbd0"
            stroke="#9d725c"
          />
          <path
            d="M165 50Q165 99 208 100L235 183H148Q167 121 152 82Z"
            fill="#f0e2d1"
            stroke="#9d725c"
          />
          <path d="M69 89v68m108-45v45" stroke="#8b5366" />
          <text x="38" y="206">
            बीच का पैनल
          </text>
          <text x="152" y="206">
            साइड पैनल
          </text>
        </>
      ) : (
        <>
          <path
            d={
              kind === "back"
                ? "M82 45Q121 59 141 46L188 63Q178 112 217 121L222 190H82Z"
                : "M82 45Q83 101 137 67L188 63Q178 112 217 121L222 190H82Z"
            }
            fill="#eadbd0"
            stroke="#9d725c"
            strokeWidth="1.5"
          />
          <path
            d="M92 61V180H210L207 132Q166 112 177 73L143 76"
            stroke="#b28d77"
            strokeDasharray="4 4"
            fill="none"
          />
          <path d="M144 105V169m-5-7 5 7 5-7" stroke="#8b5366" fill="none" />
          <text x="154" y="151">
            सीधा धागा
          </text>
          <text x="77" y="212">
            सिर्फ़ टुकड़े की पहचान के लिए
          </text>
        </>
      )}
      <text x="14" y="21">
        सांकेतिक चित्र · नाप का पैटर्न नहीं
      </text>
    </svg>
  );
}
export function CuttingGuide({
  design,
  sleeve,
  onBack,
}: {
  design: any;
  sleeve: string;
  onBack: () => void;
}) {
  const [step, setStep] = useState("parts"),
    [part, setPart] = useState("front"),
    [width, setWidth] = useState(""),
    [available, setAvailable] = useState(""),
    [gap, setGap] = useState("1"),
    [pieces, setPieces] = useState<Piece[]>(
      () => initialCuttingPieces(design, sleeve) as Piece[],
    ),
    [confirmed, setConfirmed] = useState(false),
    [results, setResults] = useState<any[] | null>(null),
    [layoutIndex, setLayoutIndex] = useState(0),
    [error, setError] = useState(""),
    [status, setStatus] = useState(""),
    [completed, setCompleted] = useState<number[]>([]);
  const svgRef = useRef<SVGSVGElement>(null);
  const invalidate = () => {
    setResults(null);
    setConfirmed(false);
    setError("");
    setStatus("");
  };
  const updatePiece = (id: string, key: string, value: string) => {
    setPieces(
      pieces.map((p) =>
        p.id === id
          ? { ...p, [key]: key === "quantity" ? Number(value) : value }
          : p,
      ),
    );
    invalidate();
  };
  const generate = () => {
    setError("");
    try {
      if (gap.trim() === "")
        throw Error("टुकड़ों के बीच की जगह भरें — जगह नहीं रखनी है तो 0 लिखें।");
      if (!confirmed)
        throw Error("पहले कागज़ी पैटर्न के पूरे माप और टुकड़ों की संख्या जाँचें।");
      if (
        available !== "" &&
        (!Number.isFinite(Number(available)) || Number(available) <= 0)
      )
        throw Error("उपलब्ध लंबाई सही भरें या खाली छोड़ें।");
      const layouts = compareCuttingLayouts({
        fabricWidth: Number(width),
        gap: Number(gap),
        pieces: pieces.map((p) => ({
          ...p,
          width: Number(p.width),
          length: Number(p.length),
        })),
      });
      setResults(layouts);
      setLayoutIndex(0);
      setStatus("आपके भरे हुए पैटर्न के माप से दो लेआउट तैयार हैं।");
    } catch (e: any) {
      setError(e.message);
    }
  };
  const result = results?.[layoutIndex];
  const exportLayout = async () => {
    if (!svgRef.current || !result) return;
    try {
      await exportText(
        "SilaiGuru-blouse-layout.svg",
        svgRef.current.outerHTML,
        "image/svg+xml",
      );
      setStatus("लेआउट शेयर / डाउनलोड के लिए तैयार है। यह कटिंग टेम्पलेट नहीं है।");
    } catch {
      setError("लेआउट शेयर नहीं हो सका। फिर कोशिश करें।");
    }
  };
  const instructions = [
    [
      "कपड़ा तैयार करें",
      "धुलाई / सिकुड़ने की जाँच और इस्त्री पहले करें। तैयार पेपर पैटर्न पर टुकड़े का नाम, संख्या, सीधा धागा और सिलाई की जगह साफ़ लिखी हो।",
    ],
    [
      "पेपर पैटर्न जाँचें",
      "यहाँ शरीर का घेरा नहीं, जाँचे हुए पूरे पेपर पैटर्न की बाहरी चौड़ाई और लंबाई भरें। आधा / मोड़ वाला पेपर पहले पूरा खोलकर उतारें। किनारों में सिलाई, हेम और बंद की जगह पहले से शामिल हो।",
    ],
    [
      "एक तह पर टुकड़े रखें",
      "नीचे के गणना वाले लेआउट केवल एक खुली तह के लिए हैं। कपड़े के सीधा धागे के साथ हर बॉक्स की लंबाई रखें। प्रिंट / रोएँ की दिशा एक जैसी रखें। बाँह और अलग साइड टुकड़ों के बाएँ-दाएँ पेपर को पलटकर जोड़ी बनाएँ, धागे की दिशा न बदलें।",
    ],
    [
      "असली आउटलाइन पर निशान लगाएँ",
      "बॉक्स केवल जगह बताते हैं। बॉक्स की सीधी रेखा पर कपड़ा न काटें। जाँचे हुए पेपर की असली बाहरी कटिंग लाइन, डार्ट और जोड़ के निशान कपड़े पर उतारें।",
    ],
    [
      "गला और फिटिंग पहले जाँचें",
      "बोट, डीप बैक, डोरी और कीहोल की गहराई सैंपल पर तय करें। प्रिंसेस डिज़ाइन में बीच और साइड पैनल के जोड़ का मिलान करें। केवल डिज़ाइन देखकर गला न काटें।",
    ],
    [
      "फिर कटिंग करें",
      "बिना खिसकाए असली पेपर की कटिंग लाइन पर काटें। हर टुकड़े का नाम और बायाँ / दायाँ लिखें। लाइनिंग और फेसिंग के लिए अलग जाँचे हुए पैटर्न और लेआउट बनाएँ।",
    ],
  ];
  return (
    <div className="cGuide">
      <button className="bButton bOutline cBack" onClick={onBack}>
        <ArrowLeft size={16} />
        डिज़ाइन पर वापस
      </button>
      <span className="bEyebrow">{design.name} · कटिंग की तैयारी</span>
      <h2 id="dialog-title">कटिंग कैसे होगी?</h2>
      <p className="cIntro">
        पहले टुकड़े समझें, फिर अपने सही पेपर पैटर्न के माप से कपड़े पर उनकी जगह देखें।
      </p>
      <div className="cTabs">
        {[
          { id: "parts", name: "१. अलग-अलग हिस्से" },
          { id: "layout", name: "२. कपड़े पर लेआउट" },
          { id: "steps", name: "३. काटने का क्रम" },
        ].map((t) => (
          <button
            key={t.id}
            className={step === t.id ? "active" : ""}
            onClick={() => setStep(t.id)}
          >
            {t.name}
          </button>
        ))}
      </div>
      {step === "parts" && (
        <>
          <div className="cParts">
            <div>
              <div className="bSegment">
                {[
                  { id: "front", name: "आगे" },
                  { id: "back", name: "पीछे" },
                  ...(sleeve !== "none"
                    ? [{ id: "sleeve", name: "आस्तीन" }]
                    : []),
                ].map((p) => (
                  <button
                    key={p.id}
                    className={part === p.id ? "active" : ""}
                    onClick={() => setPart(p.id)}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
              <div className="cDiagram">
                <PieceDiagram kind={part} princess={!!design.princess} />
              </div>
              <div className="cLegend">
                <span>
                  <i />
                  बाहरी पहचान रेखा
                </span>
                <span>
                  <i className="dashed" />
                  सिलाई की सांकेतिक रेखा
                </span>
              </div>
            </div>
            <div className="cPartInfo">
              <h3>
                {part === "front"
                  ? "आगे के हिस्से की तैयारी"
                  : part === "back"
                    ? "पीछे के हिस्से की तैयारी"
                    : "आस्तीन की तैयारी"}
              </h3>
              <p>
                {part === "front"
                  ? design.princess
                    ? "प्रिंसेस कट में बीच और साइड के पैनल अलग होते हैं। उनके सही आकार, डार्ट और जोड़ सैंपल से जाँचे हुए पेपर पैटर्न से ही लें।"
                    : "आगे के पेपर पैटर्न पर गला, डार्ट, कंधा और आर्महोल यानी बाँह के खुलने की जगह पहचानें। गले की आकृति चुने हुए डिज़ाइन के अनुसार अलग से जाँचनी होगी।"
                  : part === "back"
                    ? `इस डिज़ाइन का बंद: ${design.closure}। बंद, हुक की पट्टी और पीछे के गले की जगह पेपर पैटर्न में पहले से बनी हो। कीहोल / डोरी वाले हिस्से केवल स्केच देखकर न काटें।`
                    : "आस्तीन की टोपी (ऊपरी कर्व) अपने ब्लाउज़ के आर्महोल से मिलनी चाहिए। छोटी, पफ और कोहनी तक की आस्तीन के पेपर अलग होते हैं। कोई एक कर्व सबके लिए सही नहीं है।"}
              </p>
              <div className="cPieceList">
                {pieces.map((p) => (
                  <div key={p.id}>
                    <span>{p.name}</span>
                    <strong>{p.quantity} टुकड़े*</strong>
                  </div>
                ))}
              </div>
              <small>
                *ये शुरुआती सुझाव हैं। अपने पेपर के निर्देश के अनुसार अगले चरण में संख्या बदलें।
                लाइनिंग, फेसिंग और पट्टी ज़रूरत हो तो अलग जोड़ें।
              </small>
            </div>
          </div>
          <div className="bNotice">
            <Info size={20} />
            <p>
              ये चित्र सिर्फ़ हिस्से पहचानने के लिए हैं। इन्हें प्रिंट करके या देखकर कपड़ा न काटें।
              इस ऐप में नाप के अनुसार सत्यापित ब्लाउज़ कटिंग पैटर्न अभी उपलब्ध नहीं है।
            </p>
          </div>
          <button
            className="bButton bPrimary cNext"
            onClick={() => setStep("layout")}
          >
            कपड़े पर जगह देखें <ArrowRight size={17} />
          </button>
        </>
      )}
      {step === "layout" && (
        <>
          <div className="cLayoutWarning">
            <Ruler size={22} />
            <p>
              <strong>तैयार पेपर पैटर्न के माप चाहिए, शरीर के माप नहीं।</strong>
              <br />
              सीधे धागे के साथ लंबाई और उसके आर-पार सबसे बड़ी चौड़ाई लें। आधा पेपर पहले पूरा
              उतारें; इस गणना में मोड़ या दो तह नहीं है।
            </p>
          </div>
          <div className="cFabricFields">
            <label className="bField">
              कपड़े की इस्तेमाल लायक चौड़ाई (सेमी)
              <input
                type="number"
                min="20"
                max="300"
                step="any"
                placeholder="किनारे की पट्टी छोड़कर"
                value={width}
                onChange={(e) => {
                  setWidth(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <label className="bField">
              पास में कुल लंबाई (सेमी, वैकल्पिक)
              <input
                type="number"
                min="0.1"
                step="any"
                placeholder="नहीं पता तो खाली छोड़ें"
                value={available}
                onChange={(e) => {
                  setAvailable(e.target.value);
                  invalidate();
                }}
              />
            </label>
            <label className="bField">
              बॉक्सों के बीच जगह (सेमी)
              <input
                type="number"
                min="0"
                max="10"
                step="any"
                value={gap}
                onChange={(e) => {
                  setGap(e.target.value);
                  invalidate();
                }}
              />
            </label>
          </div>
          <div className="cPieceTable">
            {pieces.map((p) => (
              <div className="cPieceRow" key={p.id}>
                <label className="bField">
                  टुकड़े का नाम
                  <input
                    aria-label={p.id + " नाम"}
                    value={p.name}
                    maxLength={60}
                    onChange={(e) => updatePiece(p.id, "name", e.target.value)}
                  />
                </label>
                <label className="bField">
                  पूरी चौड़ाई (सेमी)
                  <input
                    aria-label={p.id + " चौड़ाई"}
                    type="number"
                    min="0.1"
                    max="300"
                    step="any"
                    value={p.width}
                    placeholder="पेपर का माप"
                    onChange={(e) => updatePiece(p.id, "width", e.target.value)}
                  />
                </label>
                <label className="bField">
                  लंबाई (सेमी)
                  <input
                    aria-label={p.id + " लंबाई"}
                    type="number"
                    min="0.1"
                    max="300"
                    step="any"
                    value={p.length}
                    placeholder="सीधे धागे के साथ"
                    onChange={(e) =>
                      updatePiece(p.id, "length", e.target.value)
                    }
                  />
                </label>
                <label className="bField">
                  कुल टुकड़े
                  <input
                    aria-label={p.id + " संख्या"}
                    type="number"
                    min="1"
                    max="20"
                    step="1"
                    value={p.quantity}
                    onChange={(e) =>
                      updatePiece(p.id, "quantity", e.target.value)
                    }
                  />
                </label>
                <button
                  className="bIcon danger"
                  aria-label={p.name + " की पंक्ति हटाएँ"}
                  disabled={pieces.length === 1}
                  onClick={() => {
                    setPieces(pieces.filter((item) => item.id !== p.id));
                    invalidate();
                  }}
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
          <button
            className="bButton bOutline"
            disabled={pieces.length >= 20}
            onClick={() => {
              setPieces([
                ...pieces,
                {
                  id: "extra-" + crypto.randomUUID(),
                  name: "अलग पट्टी / फेसिंग",
                  width: "",
                  length: "",
                  quantity: 1,
                },
              ]);
              invalidate();
            }}
          >
            <Plus size={16} />
            और टुकड़ा जोड़ें
          </button>
          <label className="bCheck">
            <input
              type="checkbox"
              checked={confirmed}
              onChange={(e) => {
                setConfirmed(e.target.checked);
                setResults(null);
              }}
            />
            <span>
              मैंने पूरे पेपर पैटर्न की लंबाई–चौड़ाई, सिलाई / हेम / बंद की जगह, सीधे धागे की
              दिशा और हर टुकड़े की संख्या जाँच ली है।
            </span>
          </label>
          <button
            className="bButton bPrimary"
            disabled={!confirmed}
            onClick={generate}
          >
            दो लेआउट बनाएँ <ArrowRight size={17} />
          </button>
          {results && result && (
            <section className="cResults">
              <h3>एक तह पर दो रखने के तरीके</h3>
              <div className="cCompare">
                {results.map((r, i) => (
                  <button
                    key={r.method}
                    className={layoutIndex === i ? "active" : ""}
                    onClick={() => setLayoutIndex(i)}
                  >
                    <small>
                      {i === 0 ? "लेआउट १ · चौड़े टुकड़े पहले" : "लेआउट २ · लंबे टुकड़े पहले"}
                    </small>
                    <strong>{r.requiredLength.toFixed(1)} सेमी लंबाई</strong>
                    <span>
                      {r.placements.length} टुकड़े · बॉक्स उपयोग{" "}
                      {r.boxUtilization.toFixed(1)}%
                    </span>
                  </button>
                ))}
              </div>
              {available !== "" && (
                <div
                  className={
                    "bNotice " +
                    (Number(available) < result.requiredLength ? "cShort" : "")
                  }
                >
                  <Info size={20} />
                  <p>
                    {Number(available) < result.requiredLength
                      ? `इस लेआउट के लिए ${(result.requiredLength - Number(available)).toFixed(1)} सेमी लंबाई कम है। अभी कटिंग न करें।`
                      : `भरे हुए बॉक्सों के बाद ${(Number(available) - result.requiredLength).toFixed(1)} सेमी लंबाई बचेगी। अलग लाइनिंग, सिकुड़न और प्रिंट मिलान इसमें शामिल नहीं हैं।`}
                  </p>
                </div>
              )}
              <div className="cLayoutCanvas">
                <svg
                  ref={svgRef}
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox={`0 0 ${result.fabricWidth + 30} ${result.requiredLength + 32}`}
                  role="img"
                  aria-label={"कपड़े पर कटिंग बॉक्स लेआउट " + (layoutIndex + 1)}
                >
                  <rect width="100%" height="100%" fill="#fffcf7" />
                  <text x="15" y="7" fontSize="3.2" fill="#8f6d59">
                    एक खुली तह · चौड़ाई {result.fabricWidth} सेमी · लंबाई{" "}
                    {result.requiredLength.toFixed(1)} सेमी
                  </text>
                  <rect
                    x="15"
                    y="13"
                    width={result.fabricWidth}
                    height={result.requiredLength}
                    fill="#f1e6d5"
                    stroke="#baa084"
                    strokeWidth=".3"
                  />
                  {result.placements.map((p: any, i: number) => (
                    <g key={i} transform={`translate(${p.x + 15} ${p.y + 13})`}>
                      <rect
                        width={p.width}
                        height={p.length}
                        fill={
                          ["#d8b8be", "#d4d8c4", "#d7c7b1", "#c2d0d4"][i % 4]
                        }
                        stroke="#9d806a"
                        strokeWidth=".25"
                      />
                      <text x="1.5" y="4" fontSize="3" fill="#614939">
                        {i + 1}
                      </text>
                      <path
                        d={`M ${p.width / 2} ${p.length * 0.24} v ${p.length * 0.5} m -1 -2 1 2 1 -2`}
                        fill="none"
                        stroke="#8c5866"
                        strokeWidth=".3"
                      />
                      {p.width >= 16 && p.length >= 12 && (
                        <text
                          x="2"
                          y={p.length - 2}
                          fontSize="2.2"
                          fill="#765a49"
                        >
                          {p.width} × {p.length} सेमी
                        </text>
                      )}
                    </g>
                  ))}
                  <text
                    x="15"
                    y={result.requiredLength + 23}
                    fontSize="2.8"
                    fill="#9c6e59"
                  >
                    बॉक्स की रेखा पर न काटें · असली पेपर आउटलाइन अलग है · पैमाने का कटिंग
                    पैटर्न नहीं
                  </text>
                </svg>
              </div>
              <ol className="cPlacementList">
                {result.placements.map((p: any, i: number) => (
                  <li key={i}>
                    <strong>
                      {i + 1}. {p.name} · {p.copy}
                    </strong>
                    <span>
                      बाएँ से {p.x.toFixed(1)} सेमी · ऊपर से {p.y.toFixed(1)} सेमी ·{" "}
                      {p.width} × {p.length} सेमी
                    </span>
                  </li>
                ))}
              </ol>
              <div className="bNotice">
                <Info size={20} />
                <p>
                  सीधा धागा तीर की दिशा में रखें। ये आयत केवल पेपर के लिए जगह हैं, काटने की
                  रेखाएँ नहीं। दोनों तरीके सरल पंक्ति-आधारित गणना हैं, सबसे कम कपड़े की
                  गारंटी नहीं। “बॉक्स उपयोग” असली कपड़े के उपयोग / बर्बादी का प्रतिशत
                  नहीं है। लाइनिंग, सिकुड़न, किनारे, डिज़ाइन मिलान और अलग पट्टियाँ तभी
                  गिनी जाएँगी जब आपने उन्हें शामिल किया हो।
                </p>
              </div>
              <div className="bInlineButtons">
                <button className="bButton bOutline" onClick={exportLayout}>
                  <Download size={16} />
                  लेआउट सेव / शेयर करें
                </button>
                <button
                  className="bButton bPrimary"
                  onClick={() => setStep("steps")}
                >
                  कटिंग का क्रम <ArrowRight size={16} />
                </button>
              </div>
            </section>
          )}
        </>
      )}
      {step === "steps" && (
        <>
          <ol className="cSteps">
            {instructions.map(([title, text], i) => (
              <li key={title}>
                <span>{i + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                  <button
                    aria-pressed={completed.includes(i)}
                    onClick={() =>
                      setCompleted(
                        completed.includes(i)
                          ? completed.filter((n) => n !== i)
                          : [...completed, i],
                      )
                    }
                  >
                    <span>{completed.includes(i) && <Check size={14} />}</span>
                    {completed.includes(i) ? "जाँच ली है" : "मैंने यह जाँच लिया"}
                  </button>
                </div>
              </li>
            ))}
          </ol>
          <p className="cEphemeral">
            यह अस्थायी तैयारी की चेकलिस्ट है; स्क्रीन बंद करने पर इसकी टिक हट जाएगी। यह
            फिटिंग की पुष्टि नहीं है।
          </p>
        </>
      )}
      {error && (
        <div className="bError" role="alert">
          {error}
        </div>
      )}
      {status && (
        <p className="cStatus" role="status">
          {status}
        </p>
      )}
    </div>
  );
}
