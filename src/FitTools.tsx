import { useState } from "react";
import { Ruler, ArrowRight } from "lucide-react";
import { alteration } from "./engine.js";
const fabricInfo: Record<
  string,
  { needle: string; stitch: string; care: string; uses: string }
> = {
  Cotton: {
    needle: "Universal 70/10–90/14, according to weight",
    stitch: "Start with 2.5 mm straight stitch; test on scraps.",
    care: "Prewash according to the care label. Press using the supplier’s recommended heat.",
    uses: "Beginner skirts, kurtis, shirts; medium-weight stable cotton is the supported draft’s first-choice fabric.",
  },
  Linen: {
    needle: "Universal 80/12–90/14, according to weight",
    stitch: "Start with 2.5–3 mm straight stitch. Finish fraying edges.",
    care: "Prewash; shrinkage varies. Press while slightly damp if permitted.",
    uses: "Shirts, loose kurtis, skirts. Consider seam slippage and fraying.",
  },
  Silk: {
    needle: "New Microtex 60/8–70/10 for fine woven silk",
    stitch: "Test 2–2.5 mm on scraps; use fine thread and gentle tension.",
    care: "Care varies widely. Test water and heat on a scrap; use a press cloth.",
    uses: "Blouses and occasion wear; fine silk needs experience and may require lining.",
  },
  Denim: {
    needle: "Denim 90/14–110/18, appropriate to weight",
    stitch: "Start with 3–3.5 mm; hand-turn over bulky seam junctions.",
    care: "Prewash for shrinkage and dye transfer. Test the needle/thread combination.",
    uses: "Structured skirts, trousers and jackets. Heavy denim is unsuitable for a first circle skirt.",
  },
  "Stretch knit": {
    needle: "Ballpoint or stretch 70/10–90/14",
    stitch: "A suitable stretch stitch or narrow zigzag; test recovery.",
    care: "Prewash following label. Do not stretch the fabric during sewing.",
    uses: "Stretch garments need a different fitted block. The supported woven-skirt draft does not calculate negative ease.",
  },
  Chiffon: {
    needle: "New Microtex 60/8–70/10",
    stitch:
      "Test a short 2 mm stitch and fine thread. Stabilize without damaging fabric.",
    care: "Low heat only if label permits. Use a press cloth and test first.",
    uses: "Flowing layers. Slippery, sheer fabric is not recommended for the first project.",
  },
  Velvet: {
    needle: "Microtex or universal appropriate to backing and weight",
    stitch: "Baste before stitching; test feeding to avoid pile creep.",
    care: "Keep every panel in the same nap direction. Never crush pile under an iron; follow the fabric label.",
    uses: "Occasion wear; allow extra for one-way cutting. Layout cannot infer nap.",
  },
};
export function FitTools() {
  const [tab, setTab] = useState("Alteration"),
    [fabric, setFabric] = useState("Cotton"),
    [input, setInput] = useState({
      current: 76,
      desired: 80,
      seams: 2,
      available: 2,
      minRemaining: 1,
    }),
    [result, setResult] = useState<any>(null),
    [error, setError] = useState("");
  const info = fabricInfo[fabric];
  return (
    <>
      <div className="toolbar">
        <div className="filters">
          {["Alteration", "Fabric reference"].map((t) => (
            <button
              key={t}
              className={tab === t ? "selected" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      {tab === "Alteration" ? (
        <div className="detailGrid">
          <div className="card">
            <span className="overline">
              CIRCUMFERENCE ADJUSTMENT · NOT A FIT DIAGNOSIS
            </span>
            <h2>A little room, calculated.</h2>
            <p>
              For simple waist or hip adjustments distributed evenly over
              straight, accessible seams. Unpick and measure the actual seam
              allowance first, with the machine unplugged.
            </p>
            <div className="formGrid">
              {Object.entries(input).map(([key, value]) => (
                <label className="field" key={key}>
                  {
                    (
                      {
                        current: "Current circumference (cm)",
                        desired: "Desired circumference (cm)",
                        seams: "Adjustable seam count",
                        available: "Existing allowance per edge (cm)",
                        minRemaining: "Minimum allowance to retain (cm)",
                      } as any
                    )[key]
                  }
                  <input
                    type="number"
                    min="0"
                    step={key === "seams" ? "1" : "0.1"}
                    value={value}
                    onChange={(e) => {
                      setInput({ ...input, [key]: Number(e.target.value) });
                      setResult(null);
                    }}
                  />
                </label>
              ))}
            </div>
            <button
              className="primary"
              onClick={() => {
                try {
                  setResult(alteration(input));
                  setError("");
                } catch (e: any) {
                  setError(e.message);
                }
              }}
            >
              Check adjustment <ArrowRight size={16} />
            </button>
            {error && <div className="alert error">{error}</div>}
          </div>
          <div className="card">
            <Ruler color="#a78075" size={40} />
            <h3>Work from a real fitting.</h3>
            {result ? (
              <>
                <div className={"alert " + (!result.possible ? "error" : "")}>
                  {result.action === "no change"
                    ? "No circumference change is needed."
                    : !result.possible
                      ? `Not feasible using the stated seams: maximum release is ${result.capacity.toFixed(2)} cm. Extra fabric, a gusset or a structural redesign is required.`
                      : `${result.action === "let out" ? "Release" : "Take in"} ${result.perEdge.toFixed(2)} cm at EACH edge of EACH of the ${input.seams} seams.`}
                </div>
                <ol className="fitSteps">
                  <li>
                    Mark the current stitching line before opening anything.
                  </li>
                  <li>
                    Check pockets, lining, closures and grain before changing
                    seam position.
                  </li>
                  <li>
                    Baste the adjustment symmetrically; keep at least{" "}
                    {input.minRemaining} cm allowance on each edge.
                  </li>
                  <li>
                    Try on, inspect movement and balance, then stitch and
                    finish.
                  </li>
                </ol>
              </>
            ) : (
              <p>
                The inputs are an example. Use actual garment measurements, not
                body measurements alone, and preserve wearing ease.
              </p>
            )}
            <div className="infoBanner">
              Not applicable to tight armholes, shoulder balance, sleeve caps or
              neckline gaping. Those changes require an in-person fit
              assessment. Taking in large amounts can distort grain, pockets and
              balance even when this arithmetic is feasible.
            </div>
          </div>
        </div>
      ) : (
        <div className="detailGrid">
          <div className="card">
            <span className="overline">CONFIRM THE FIBRE AND CARE LABEL</span>
            <h2>Know your fabric.</h2>
            <label className="field">
              Fabric type
              <select
                value={fabric}
                onChange={(e) => setFabric(e.target.value)}
              >
                {Object.keys(fabricInfo).map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <h3>Good for</h3>
            <p>{info.uses}</p>
            <div className="infoBanner">
              A photograph cannot reliably identify fibre, stretch or heat
              tolerance. Image recognition is not enabled. Confirm manually and
              test a swatch.
            </div>
          </div>
          <div className="card">
            <h3>Needle starting point</h3>
            <p>{info.needle}</p>
            <h3>Stitch starting point</h3>
            <p>{info.stitch}</p>
            <h3>Preparation & pressing</h3>
            <p>{info.care}</p>
            <p>
              These are starting recommendations, not guarantees. Your machine
              manual, fabric supplier and test swatch take precedence.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
