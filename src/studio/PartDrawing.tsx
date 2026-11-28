import { useId } from "react";
const shapes: Record<string, string> = {
  front: "M54 26Q54 70 92 45L126 42Q119 83 151 94L157 178H54Z",
  back: "M54 26Q82 38 101 29L126 42Q119 83 151 94L157 178H54Z",
  sleeve: "M30 172 46 77Q105-12 164 77L180 172Z",
  center: "M57 28Q81 36 100 44Q117 99 95 178H46L46 45Z",
  side: "M73 30Q68 82 113 85L147 178H53Q75 115 59 65Z",
  facing: "M40 56Q103 132 170 56L166 91Q105 157 44 91Z",
  strip: "M78 23H128V180H78Z",
  "arm-facing":
    "M67 39Q137 10 154 87Q163 153 102 173L89 148Q137 136 127 89Q117 45 77 64Z",
};
export function PartDrawing({
  piece,
  highlight,
}: {
  piece: any;
  highlight?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const kind = piece.kind || "front";
  const has = (code: string) =>
    piece.joins?.some((j: string) => j.startsWith(code + ":"));
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 210 220"
      role="img"
      aria-label={piece.name + " का समझाने वाला चित्र"}
    >
      <defs>
        <marker
          id={"arrow" + uid}
          markerWidth="5"
          markerHeight="5"
          refX="3"
          refY="2.5"
          orient="auto"
        >
          <path
            d="M0 0 4 2.5 0 5"
            fill="none"
            stroke="#8b5366"
            strokeWidth=".7"
          />
        </marker>
      </defs>
      <path
        d={shapes[kind] || shapes.front}
        fill="#e7d5c4"
        stroke="#a08368"
        strokeWidth="1.3"
      />
      <path
        d="M104 89V149"
        stroke="#8b5366"
        strokeWidth="1"
        markerEnd={"url(#arrow" + uid + ")"}
      />
      <text x="114" y="129" className="sGrain">
        सीधा धागा
      </text>
      {["front", "back", "center", "side"].includes(kind) && (
        <>
          {has("S") && (
            <>
              <path
                d="m112 42 13 2"
                stroke={highlight === "S" ? "#70263f" : "#a08368"}
                strokeWidth={highlight === "S" ? 4 : 2}
              />
              <text
                x="132"
                y="40"
                className={highlight === "S" ? "highlight" : ""}
              >
                S
              </text>
            </>
          )}
          {has("B") && (
            <>
              <path
                d="m153 113 3 34"
                stroke={highlight === "B" ? "#70263f" : "#a08368"}
                strokeWidth={highlight === "B" ? 4 : 2}
              />
              <text x="164" y="137">
                B
              </text>
            </>
          )}
          {has("A") && (
            <text x="127" y="84">
              A
            </text>
          )}
          {has("N") && (
            <text x="65" y="60">
              N
            </text>
          )}
        </>
      )}
      {has("C") && kind === "back" && (
        <text x="41" y="127">
          C
        </text>
      )}
      {has("M") && (
        <text x="34" y="127">
          M
        </text>
      )}
      {["side", "center"].includes(kind) && (
        <text
          x={kind === "side" ? 45 : 116}
          y="101"
          className={highlight === "P" ? "highlight" : ""}
        >
          P
        </text>
      )}
      {kind === "sleeve" && (
        <>
          <text x="100" y="42" className={highlight === "A" ? "highlight" : ""}>
            A
          </text>
          <text x="26" y="136">
            U
          </text>
          <text x="98" y="188">
            H
          </text>
        </>
      )}
      {kind === "strip" && (
        <text x="67" y="70">
          C
        </text>
      )}
      {kind === "facing" && (
        <text x="99" y="79">
          N
        </text>
      )}
      {kind === "arm-facing" && (
        <text x="151" y="87">
          A
        </text>
      )}
      <text x="105" y="205" textAnchor="middle" className="sNoScale">
        सांकेतिक • काटने का पेपर नहीं
      </text>
    </svg>
  );
}
export function JoinDrawing({ parts, code }: { parts: any[]; code: string }) {
  const chosen = parts.slice(0, 3);
  return (
    <div className="sJoinDrawing">
      {chosen.map((p, i) => (
        <div className="sJoinPart" key={p.id}>
          {i > 0 && code !== "check" && code !== "dart" && (
            <span className="sJoinLink">
              {code} ↔ {code}
            </span>
          )}
          <PartDrawing piece={p} highlight={code} />
          <strong>{p.name}</strong>
        </div>
      ))}
    </div>
  );
}
