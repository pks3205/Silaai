import { useId } from "react";
type Props = {
  neck?: string;
  back?: string;
  sleeve?: string;
  color?: string;
  view?: "front" | "back";
  princess?: boolean;
  border?: boolean;
  large?: boolean;
};
export function BlouseSketch({
  neck = "round",
  back = "round",
  sleeve = "short",
  color = "#97516a",
  view = "front",
  princess = false,
  border = false,
}: Props) {
  const uid = useId().replace(/:/g, "");
  const shape = view === "back" ? back : neck;
  const neckPath: Record<string, string> = {
    round: "M104 49 Q150 142 196 49",
    boat: "M104 49 Q150 79 196 49",
    square: "M112 47 L112 100 Q150 108 188 100 L188 47",
    v: "M104 49 L150 115 L196 49",
    heart:
      "M104 49 Q112 106 132 89 Q145 83 150 104 Q155 83 168 89 Q188 106 196 49",
    collar: "M116 43 L116 65 Q150 80 184 65 L184 43Z",
    high: "M116 43 Q150 65 184 43",
    keyhole: "M104 49 Q150 76 196 49",
    dori: "M104 49 Q99 164 150 164 Q201 164 196 49",
  };
  const body =
    "M104 49 L78 61 Q87 94 91 120 L86 193 Q150 211 214 193 L209 120 Q213 94 222 61 L196 49";
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 300 250"
      role="img"
      aria-label={
        view === "front"
          ? "ब्लाउज़ का सामने का सांकेतिक स्केच"
          : "ब्लाउज़ का पीछे का सांकेतिक स्केच"
      }
    >
      <defs>
        <linearGradient id={"fabric" + uid} x1="0" x2="1">
          <stop stopColor={color} stopOpacity=".7" />
          <stop offset=".47" stopColor={color} />
          <stop offset="1" stopColor={color} stopOpacity=".77" />
        </linearGradient>
        <pattern
          id={"weave" + uid}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 0V4M0 0H4"
            stroke="#fff"
            strokeOpacity=".1"
            strokeWidth=".4"
          />
        </pattern>
        <mask id={"neckmask" + uid}>
          <rect width="300" height="250" fill="white" />
          <path d={neckPath[shape] + " L196 20 L104 20 Z"} fill="black" />
          {shape === "keyhole" && (
            <path
              d="M150 83C116 118 125 146 150 146C175 146 184 118 150 83Z"
              fill="black"
            />
          )}
        </mask>
      </defs>
      <ellipse cx="150" cy="222" rx="91" ry="5" fill="#6b453f" opacity=".06" />
      {sleeve === "short" && (
        <g fill={"url(#fabric" + uid + ")"} stroke={color} strokeWidth="1.1">
          <path d="M78 61Q61 63 38 105L67 125 91 91Z" />
          <path d="M222 61Q239 63 262 105L233 125 209 91Z" />
        </g>
      )}
      {sleeve === "elbow" && (
        <g fill={"url(#fabric" + uid + ")"} stroke={color} strokeWidth="1.1">
          <path d="M78 61Q60 64 24 153L57 167 91 91Z" />
          <path d="M222 61Q240 64 276 153L243 167 209 91Z" />
          <path d="m27 145 33 15m180 0 33-15" stroke="#fff" opacity=".35" />
        </g>
      )}
      {sleeve === "puff" && (
        <g fill={"url(#fabric" + uid + ")"} stroke={color} strokeWidth="1.1">
          <path d="M78 61Q38 47 30 88Q25 111 60 126L83 104 91 90Z" />
          <path d="M222 61Q262 47 270 88Q275 111 240 126L217 104 209 90Z" />
          <path
            d="M51 72Q42 89 44 103m205-31q9 17 7 31M47 117l18-16m188 16-18-16"
            fill="none"
            stroke="#fff"
            opacity=".4"
          />
        </g>
      )}
      <path
        mask={"url(#neckmask" + uid + ")"}
        d={body + " Z"}
        fill={"url(#fabric" + uid + ")"}
        stroke={color}
        strokeWidth="1.2"
        fillRule="evenodd"
      />
      {/* Neck cutout is drawn over the continuous bodice so every neckline remains distinct. */}
      <path
        d={neckPath[shape]}
        fill="none"
        stroke={color}
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      {shape === "collar" && (
        <>
          <path
            d="M116 43Q150 58 184 43L184 62Q150 82 116 62Z"
            fill={color}
            stroke="#e7c5a0"
          />
          <path d="M150 69V197" stroke="#e2bd93" strokeWidth="1" />
          {[94, 116, 138, 160, 182].map((y) => (
            <circle key={y} cx="154" cy={y} r="1.9" fill="#e0bf90" />
          ))}
        </>
      )}
      {shape === "keyhole" && (
        <>
          <path
            d="M150 83C116 118 125 146 150 146C175 146 184 118 150 83Z"
            fill="none"
            stroke={color}
          />
          <circle cx="150" cy="74" r="2.6" fill="#d8b17c" />
        </>
      )}
      <path
        d="M87 187Q150 202 213 187M80 66Q89 92 93 117M220 66Q211 92 207 117"
        fill="none"
        stroke="#fff"
        strokeOpacity=".3"
        strokeWidth=".9"
      />
      {princess ? (
        <path
          d="M106 91Q126 129 112 196M194 91Q174 129 188 196"
          stroke="#fff"
          strokeOpacity=".45"
          fill="none"
          strokeWidth="1.2"
        />
      ) : (
        view === "front" && (
          <path
            d="M114 192 123 142 127 195M173 195 177 142 186 192"
            stroke="#fff"
            strokeOpacity=".28"
            fill="none"
            strokeWidth=".9"
          />
        )
      )}
      {shape === "dori" && (
        <g stroke="#c29a6c" strokeWidth="2" fill="none">
          <path d="M106 86Q150 105 194 86M147 96Q121 78 128 99Q133 112 150 97Q177 80 173 100Q168 111 150 97M148 99l-9 35m14-35 12 39" />
          <path d="m139 133-5 10 9 3Zm26 4-4 10 9-1Z" fill="#c29a6c" />
        </g>
      )}
      {view === "back" && shape !== "dori" && shape !== "keyhole" && (
        <path
          d="M150 110V199"
          stroke="#fff"
          strokeOpacity=".25"
          strokeDasharray="2 3"
        />
      )}
      {border && (
        <>
          <path
            d="M88 183Q150 199 212 183"
            fill="none"
            stroke="#ddba83"
            strokeWidth="6"
          />
          <path
            d={neckPath[shape]}
            fill="none"
            stroke="#ddba83"
            strokeWidth="3"
          />
          {sleeve === "elbow" && (
            <path
              d="m27 149 31 13m184 0 31-13"
              fill="none"
              stroke="#ddba83"
              strokeWidth="7"
            />
          )}
        </>
      )}
    </svg>
  );
}
