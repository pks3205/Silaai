/** Original teaching kits. Numbers are illustrative paper-box examples, NOT validated sizes or sewing patterns. */
const piece = (id, name, quantity, width, length, kind, role, joins) => ({
  id,
  name,
  quantity,
  width,
  length,
  kind,
  role,
  joins,
  material: "मुख्य कपड़ा",
  grain: "लंबाई के साथ सीधा धागा",
});
const commonFinish = [
  piece(
    "neck-front",
    "आगे के गले की फेसिंग",
    1,
    46,
    12,
    "facing",
    "गले का कच्चा किनारा अंदर साफ़ करती है। अपने असली गले की हूबहू जाँची हुई कर्व से अलग फेसिंग बनेगी।",
    ["N: आगे के गले से मिलाएँ", "S: पीछे की फेसिंग के कंधे से जोड़ें"],
  ),
  piece(
    "neck-back",
    "पीछे के गले की फेसिंग",
    2,
    26,
    12,
    "facing",
    "पीछे गले के किनारे को ढकती है। यह बाएँ-दाएँ की जोड़ी है, बीच के बंद को खुला रखें।",
    ["N: पीछे के गले से मिलाएँ", "S: आगे की फेसिंग से जोड़ें"],
  ),
  piece(
    "placket",
    "पीछे हुक की पट्टी",
    2,
    6,
    38,
    "strip",
    "पीछे खुलने वाले दोनों किनारों को मज़बूती देती है। हुक और आई की तरफ अलग चिन्ह लगाएँ।",
    ["C: पीछे के बीच वाले खुले किनारों पर"],
  ),
];
export const practiceTemplates = [
  {
    id: "basic-round",
    name: "सादा गोल गला",
    description: "पहला अभ्यास • छोटी आस्तीन • पीछे हुक",
    designId: "round",
    color: "#97516a",
    sleeve: "short",
    level: "शुरुआत",
    measurements: { bust: 88, waist: 74, shoulder: 35, length: 36, sleeve: 16 },
    fabricWidth: 110,
    gap: 1,
    construction: "unlined-facing",
    pieces: [
      piece(
        "front",
        "आगे का पूरा हिस्सा",
        1,
        46,
        38,
        "front",
        "एक पूरा आगे का हिस्सा। डार्ट की जगह केवल अपने फिट किए हुए पेपर से लें।",
        [
          "S: दोनों कंधे → पीछे",
          "B: दोनों साइड → पीछे",
          "A: आर्महोल → आस्तीन",
          "N: आगे की फेसिंग",
        ],
      ),
      piece(
        "back",
        "पीछे का आधा हिस्सा",
        2,
        26,
        38,
        "back",
        "बायाँ और दायाँ अलग। बीच पीछे हुक के लिए खुले किनारे रहेंगे।",
        ["S: कंधा → आगे", "B: साइड → आगे", "A: आस्तीन", "C: हुक की पट्टी"],
      ),
      piece(
        "sleeve",
        "छोटी आस्तीन",
        2,
        30,
        24,
        "sleeve",
        "बाएँ-दाएँ की जोड़ी। ऊपरी कर्व और निशान असली ब्लाउज़ के आर्महोल से मिलेंगे।",
        ["A: ऊपरी कर्व → आर्महोल", "U: अपने नीचे के दोनों किनारे", "H: नीचे का हेम"],
      ),
      ...commonFinish,
    ],
  },
  {
    id: "princess-round",
    name: "प्रिंसेस कट",
    description: "पैनल का अभ्यास • छोटी आस्तीन • पीछे हुक",
    designId: "princess",
    color: "#8f647c",
    sleeve: "short",
    level: "थोड़ा अनुभव",
    measurements: { bust: 92, waist: 78, shoulder: 36, length: 37, sleeve: 17 },
    fabricWidth: 110,
    gap: 1,
    construction: "unlined-facing",
    pieces: [
      piece(
        "front-center",
        "आगे का बीच पैनल",
        2,
        16,
        40,
        "center",
        "दोनों बीच पैनल पहले बीच की सिलाई पर मिलेंगे। बाहर की कर्व साइड पैनल से जुड़ेगी।",
        ["M: दूसरे बीच पैनल से", "P: साइड पैनल से", "N: फेसिंग से"],
      ),
      piece(
        "front-side",
        "आगे का साइड पैनल",
        2,
        20,
        40,
        "side",
        "कर्व के निशान बीच पैनल से मिलाएँ। अलग पैनल पर दोबारा डार्ट न बनाएँ, जब तक असली पैटर्न न कहे।",
        ["P: बीच पैनल से", "S: कंधे पर पीछे से", "B: साइड पर पीछे से", "A: आस्तीन से"],
      ),
      piece(
        "back",
        "पीछे का आधा हिस्सा",
        2,
        27,
        40,
        "back",
        "बाएँ और दाएँ की जोड़ी। साइड, कंधा और बीच पीछे चिन्हित करें।",
        ["S: आगे का कंधा", "B: आगे की साइड", "C: हुक की पट्टी"],
      ),
      piece(
        "sleeve",
        "छोटी आस्तीन",
        2,
        32,
        25,
        "sleeve",
        "हर आस्तीन पर आगे/पीछे के notch अपने असली पेपर के अनुसार उतारें।",
        ["A: ब्लाउज़ का आर्महोल", "U: नीचे की सिलाई", "H: हेम"],
      ),
      ...commonFinish.map((p) => ({
        ...p,
        width: p.id === "neck-front" ? 48 : p.id === "neck-back" ? 27 : p.width,
        length: p.id === "placket" ? 40 : p.length,
      })),
    ],
  },
  {
    id: "square-sleeveless",
    name: "बिना आस्तीन • चौकोर गला",
    description: "फेसिंग का अभ्यास • पीछे हुक",
    designId: "sleeveless",
    color: "#7d8a76",
    sleeve: "none",
    level: "शुरुआत + फेसिंग",
    measurements: { bust: 84, waist: 70, shoulder: 34, length: 35 },
    fabricWidth: 110,
    gap: 1,
    construction: "unlined-facing",
    pieces: [
      piece(
        "front",
        "आगे का पूरा हिस्सा",
        1,
        44,
        37,
        "front",
        "एक पूरा आगे का हिस्सा। गले के कोने की जगह असली पेपर से तय होगी।",
        ["S: पीछे का कंधा", "B: पीछे की साइड", "N: आगे की फेसिंग", "A: आर्महोल फेसिंग"],
      ),
      piece(
        "back",
        "पीछे का आधा हिस्सा",
        2,
        25,
        37,
        "back",
        "बाएँ-दाएँ पीछे। कंधे और साइड के निशान आगे से मिलाएँ।",
        ["S: आगे का कंधा", "B: आगे की साइड", "C: हुक की पट्टी", "A: आर्महोल फेसिंग"],
      ),
      ...commonFinish.map((p) => ({
        ...p,
        width: p.id === "neck-front" ? 44 : p.id === "neck-back" ? 25 : p.width,
        length: p.id === "placket" ? 37 : p.length,
      })),
      piece(
        "arm-facing",
        "आर्महोल की फेसिंग",
        2,
        28,
        16,
        "arm-facing",
        "हर बाँह के खुले हिस्से के लिए एक पूरी फेसिंग। उसकी असली कर्व ब्लाउज़ के जाँचे हुए आर्महोल से उतारें।",
        ["A: पूरा आर्महोल", "U: अपनी छोटी जोड़ सिलाई"],
      ),
    ],
  },
];
export const joinLegend = [
  { code: "S", name: "कंधा" },
  { code: "B", name: "साइड" },
  { code: "A", name: "आर्महोल / आस्तीन" },
  { code: "N", name: "गला / फेसिंग" },
  { code: "C", name: "बीच पीछे / हुक" },
  { code: "P", name: "प्रिंसेस पैनल" },
  { code: "M", name: "बीच आगे" },
  { code: "U", name: "आस्तीन / फेसिंग की अपनी जोड़" },
  { code: "H", name: "हेम / निचला किनारा" },
];
export function createPracticeProject(
  templateId,
  name,
  id,
  now = new Date().toISOString(),
) {
  const template = practiceTemplates.find((t) => t.id === templateId);
  if (!template) throw Error("टेम्पलेट नहीं मिला।");
  if (!name?.trim() || name.trim().length > 80)
    throw Error("1–80 अक्षर का नाम लिखें।");
  return {
    id,
    templateId,
    name: name.trim(),
    provenance: "illustrative-practice-v1",
    measurements: { ...template.measurements },
    pieces: template.pieces.map((p) => ({ ...p, joins: [...p.joins] })),
    fabricWidth: template.fabricWidth,
    gap: template.gap,
    completed: [],
    activeStep: 0,
    notes: "",
    created: now,
    updated: now,
  };
}
export function validateStudioProject(p) {
  if (
    !p ||
    typeof p.id !== "string" ||
    !p.id ||
    !practiceTemplates.some((t) => t.id === p.templateId) ||
    typeof p.name !== "string" ||
    !p.name.trim() ||
    p.name.length > 80 ||
    p.provenance !== "illustrative-practice-v1"
  )
    throw Error("प्रोजेक्ट की जानकारी सही नहीं है।");
  const template = practiceTemplates.find((t) => t.id === p.templateId);
  if (
    !Array.isArray(p.pieces) ||
    p.pieces.length !== template.pieces.length ||
    p.pieces.some(
      (x, i) =>
        !x ||
        x.id !== template.pieces[i].id ||
        !Array.isArray(x.joins) ||
        x.joins.some((j) => typeof j !== "string") ||
        typeof x.grain !== "string" ||
        typeof x.role !== "string" ||
        typeof x.material !== "string",
    )
  )
    throw Error("हिस्सों का रिकॉर्ड सही नहीं है।");
  if (
    !p.measurements ||
    Object.keys(template.measurements).some(
      (k) => !Number.isFinite(p.measurements[k]),
    )
  )
    throw Error("अभ्यास माप अधूरे हैं।");
  const totalSteps = sewingSteps(template).length;
  if (
    !Array.isArray(p.completed) ||
    new Set(p.completed).size !== p.completed.length ||
    p.completed.some((n) => n >= totalSteps) ||
    p.activeStep >= totalSteps
  )
    throw Error("सिलाई का चरण सही नहीं है।");
  if (
    !Array.isArray(p.pieces) ||
    p.pieces.length < 1 ||
    p.pieces.length > 20 ||
    !p.pieces.every(
      (x) =>
        typeof x.name === "string" &&
        x.width > 0 &&
        x.width <= 300 &&
        x.length > 0 &&
        x.length <= 300 &&
        Number.isFinite(x.width) &&
        Number.isFinite(x.length) &&
        Number.isInteger(x.quantity) &&
        x.quantity >= 1 &&
        x.quantity <= 20,
    )
  )
    throw Error("टुकड़ों के माप सही नहीं हैं।");
  if (
    !p.measurements ||
    Object.values(p.measurements).some(
      (n) => !Number.isFinite(n) || n <= 0 || n > 300,
    )
  )
    throw Error("माप सही नहीं हैं।");
  if (
    !Number.isFinite(p.fabricWidth) ||
    p.fabricWidth < 20 ||
    p.fabricWidth > 300 ||
    !Number.isFinite(p.gap) ||
    p.gap < 0 ||
    p.gap > 10
  )
    throw Error("कपड़े की चौड़ाई / जगह सही नहीं है।");
  if (
    !Array.isArray(p.completed) ||
    p.completed.some((n) => !Number.isInteger(n) || n < 0 || n > 30) ||
    !Number.isInteger(p.activeStep) ||
    p.activeStep < 0 ||
    p.activeStep > 30 ||
    typeof p.notes !== "string" ||
    p.notes.length > 4000
  )
    throw Error("सिलाई की प्रगति सही नहीं है।");
  return p;
}
export function sewingSteps(template) {
  const princess = template.id === "princess-round",
    sleeveless = template.sleeve === "none";
  const steps = [
    {
      id: "verify",
      title: "पहले असली पेपर और फिट जाँचें",
      parts: [],
      join: "check",
      tools: "फिट किया हुआ पेपर, टेप, चॉक और सैंपल कपड़ा",
      instructions: [
        "ये भरे हुए माप अभ्यास के उदाहरण हैं; किसी ग्राहक का नापा हुआ पैटर्न नहीं। नाम बदलने से फिट नहीं बदलता।",
        "असली पेपर पर हर टुकड़े का नाम, संख्या, grainline, कटिंग लाइन और सिलाई की लाइन पहचानें। उसका seam allowance अलग से पढ़ें।",
        "कपड़े को देखभाल के निर्देश के अनुसार तैयार करें। माप, गला, कंधा और बंद को toile यानी सस्ते कपड़े के सैंपल पर जाँचें।",
      ],
      check:
        "असली कपड़ा तभी काटें जब पेपर और सैंपल फिट सही हों। इस चेक को टिक करना ऐप का फिट प्रमाणपत्र नहीं है।",
      mistake: "नमूने की संख्या को अपना तैयार साइज मान लेना।",
    },
    {
      id: "cut",
      title: "सभी हिस्सों की पहचान और कटिंग",
      parts: template.pieces.map((p) => p.id),
      join: "check",
      tools: "पेपर पैटर्न, पिन / वेट, चॉक, कपड़े की कैंची",
      instructions: [
        "कपड़े की उल्टी तरफ ऊपर रखकर पूरी एक तह पर पेपर रखें। पैटर्न का सीधा धागा कपड़े की लंबाई के साथ रखें।",
        "हर जोड़ी में बायाँ-दायाँ चाहिए: अलग एक तह में दूसरे पेपर को पलटें; अनजाने में एक ही तरफ के दो टुकड़े न काटें।",
        "लेआउट के आयत केवल जगह बताते हैं। असली पेपर की बाहरी कटिंग लाइन पर निशान लगाएँ; बॉक्स की रेखा पर न काटें।",
        "गले, डार्ट और notch यानी जोड़ मिलाने के निशान असली पेपर से लें। निशान के लिए गहरा चीरा न लगाएँ।",
      ],
      check: "सभी कटे टुकड़े सूची के नाम और संख्या से मेल खाते हैं।",
      mistake: "आधा पेपर पूरा समझ लेना, या एक ही तरफ की दो आस्तीन काट लेना।",
    },
  ];
  if (princess)
    steps.push({
      id: "panels",
      title: "आगे के बीच और साइड पैनल जोड़ें",
      parts: ["front-center", "front-side"],
      join: "P",
      tools: "पिन, मशीन, matching thread, इस्त्री",
      instructions: [
        "दो बीच पैनल M वाली बीच की सिलाई पर, कपड़े की सीधी तरफ आमने-सामने रखकर असली पेपर की सिलाई लाइन से जोड़ें।",
        "हर तरफ बीच पैनल की P वाली कर्व को उसी तरफ के साइड पैनल की P कर्व से मिलाएँ। ऊपर-नीचे और notch पहले पिन करें, फिर बीच में कपड़ा आराम से बैठाएँ।",
        "खींचकर लंबाई बराबर न करें। असली पेपर का seam allowance रखें; अनुमति हो तो सिर्फ allowance की अंदर मुड़ती कर्व पर सावधानी से छोटे clips दें, सिलाई न काटें।",
        "सैंपल पर आकार जाँचें और अपने कपड़े के अनुसार प्रेस करें। इस पैनल वाले नमूने में अलग बस्ट डार्ट नहीं जोड़ा जाता।",
      ],
      check: "दोनों तरफ के पैनल सही क्रम में हैं, सिलाई पर सिलवट नहीं है।",
      mistake: "गलत साइड पैनल लगाना या सिलाई तक clip काट देना।",
    });
  else
    steps.push({
      id: "darts",
      title: "पेपर पर बने डार्ट सिलें",
      parts: ["front"],
      join: "dart",
      tools: "मार्किंग चॉक, पिन, मशीन",
      instructions: [
        "डार्ट वह पतली त्रिकोणीय सिलाई है जो सपाट कपड़े में शरीर के लिए आकार बनाती है। उसकी दोनों टाँगें और सिरा केवल फिट किए हुए पेपर से उतारें।",
        "सीधी तरफ अंदर करके डार्ट की दोनों चिन्हित लाइनों को मिलाएँ। चौड़े सिरे से नुकीले सिरे की ओर सिलें।",
        "नुकीले सिरे पर भारी backstitch से बचें; धागे सुरक्षित बाँधें। प्रेस की दिशा अपने पेपर और कपड़े के अनुसार रखें।",
      ],
      check: "डार्ट का सिरा चिकना है; दोनों तरफ का स्थान सैंपल पर संतुलित है।",
      mistake: "चित्र देखकर डार्ट की नई जगह बना देना या नुकीले सिरे को उभार देना।",
    });
  steps.push({
    id: "shoulders",
    title: "आगे और पीछे के कंधे जोड़ें",
    parts: princess ? ["front-side", "back"] : ["front", "back"],
    join: "S",
    tools: "पिन, मशीन, इस्त्री",
    instructions: [
      "आगे और पीछे की सीधी तरफ आपस में रखें। बाएँ कंधे का S बाएँ पीछे के S से और दायाँ कंधा उसी तरफ के S से मिलाएँ।",
      "असली पेपर के notch और सिलाई लाइन मिलाकर दोनों कंधे सिलें। बीच पीछे हुक की जगह अभी खुली रखें।",
      "कपड़े के अनुसार प्रेस करें; गले और आर्महोल की कर्व को खींचें नहीं।",
    ],
    check: "दोनों कंधों की सिलाई सही जोड़ी में है और आगे/पीछे उल्टा नहीं हुआ।",
    mistake: "पीछे के बीच के खुले किनारे को कंधा समझकर सिल देना।",
  });
  steps.push({
    id: "neck",
    title: "गले की फेसिंग लगाएँ",
    parts: ["neck-front", "neck-back"],
    join: "N",
    tools: "फेसिंग के जाँचे पेपर, पिन, मशीन, इस्त्री",
    instructions: [
      "फेसिंग कपड़े की वह अंदर वाली पट्टी है जो गले का कच्चा किनारा छिपाती है। आगे की N फेसिंग को पीछे की N फेसिंग से उनके कंधे S पर जोड़ें; बीच पीछे खुला रखें।",
      "फेसिंग का बाहरी कच्चा किनारा उपयुक्त तरीके से साफ़ करें। उसके गले की सीधी तरफ ब्लाउज़ के गले की सीधी तरफ से मिलाएँ और बीच/कंधे के निशान पिन करें।",
      "पेपर की तय seam line पर सिलें। कोने / कर्व पर केवल allowance में आवश्यक छोटे clips दें; stitch line तक न काटें।",
      "फेसिंग अंदर पलटें। जहाँ संभव हो allowance को फेसिंग की तरफ दबाकर उसी पर understitch करें ताकि फेसिंग बाहर न झाँके। प्रेस करके कंधे पर छोटे टाँकों से टिकाएँ।",
    ],
    check: "गला सपाट है और फेसिंग बाहर नहीं दिखती। पीछे का बंद अब भी खुला है।",
    mistake: "फेसिंग की चौकोर जगह वाले बॉक्स को ही गले की सही कर्व मान लेना।",
  });
  if (sleeveless)
    steps.push({
      id: "sides",
      title: "दोनों साइड सिलें और फिट जाँचें",
      parts: ["front", "back"],
      join: "B",
      tools: "पिन, बेस्टिंग धागा, मशीन",
      instructions: [
        "आगे और पीछे की सीधी तरफ अंदर करके उसी तरफ के B किनारे मिलाएँ। पहले लंबे अस्थायी टाँकों से दोनों साइड बेस्ट करें।",
        "पहनकर बस्ट, कमर और बाँह उठाने का आराम देखें। जरूरी बदलाव को दोनों तरफ संतुलित करें।",
        "फिट सही हो तो पेपर की तय लाइन पर पक्की सिलाई और किनारों की फिनिशिंग करें।",
      ],
      check: "आर्महोल सही जगह बैठा है और साइड खिंचती नहीं।",
      mistake: "ट्रायल के बिना बहुत अंदर सिलाई कर देना।",
    });
  if (sleeveless)
    steps.push({
      id: "armfacing",
      title: "बिना आस्तीन वाले हिस्से की फेसिंग",
      parts: ["arm-facing"],
      join: "A",
      tools: "आर्महोल की असली जाँची फेसिंग, पिन, मशीन",
      instructions: [
        "हर आर्महोल की अलग पूरी फेसिंग लें। छोटी U जोड़ सिलाई से उसका ring बनाएँ; बाहरी किनारा साफ़ करें।",
        "फेसिंग और ब्लाउज़ की सीधी तरफ मिलाएँ, कंधा/साइड/notch पिन करें। A वाली असली कर्व पर पेपर का allowance रखते हुए सिलें।",
        "जहाँ जरूरत हो केवल allowance clip करें; फेसिंग अंदर पलटें, संभव हिस्से पर understitch करें और प्रेस करें। कंधे/साइड पर अंदर छोटे टाँकों से सुरक्षित करें।",
      ],
      check: "दोनों आर्महोल बिना मरोड़ साफ़ हैं, और फेसिंग बाहर नहीं झाँकती।",
      mistake: "आस्तीन वाले पेपर की कर्व को बिना जाँचे sleeveless पर इस्तेमाल करना।",
    });
  else {
    steps.push({
      id: "sleeveprep",
      title: "दोनों आस्तीन की तैयारी",
      parts: ["sleeve"],
      join: "U",
      tools: "आस्तीन की सही जोड़ी, पिन, मशीन",
      instructions: [
        "बाएँ और दाएँ की आस्तीन अलग पहचानें। ऊपर की टोपी वाली कर्व और सामने/पीछे के notch पेपर से उतारें।",
        "इस guide में खुली साइड में आस्तीन लगाने का तरीका है: अभी नीचे की U सिलाई बंद न करें। हेम की fold line चिन्हित और प्रेस कर सकते हैं।",
        "अगर असली पेपर में sleeve-cap ease या gathering है, उसी निर्देश से तैयार करें; इस नमूने का sketch ease नहीं निकालता।",
      ],
      check: "दोनों आस्तीन mirror जोड़ी हैं और उनकी टोपी आगे/पीछे से पहचानी जा सकती है।",
      mistake:
        "पहले नीचे का जोड़ बंद कर देना और फिर खुले तरीके के कदम से जोड़ने की कोशिश करना।",
    });
    steps.push({
      id: "sleeveattach",
      title: "आस्तीन को आर्महोल से जोड़ें",
      parts: princess
        ? ["front-side", "back", "sleeve"]
        : ["front", "back", "sleeve"],
      join: "A",
      tools: "पिन, बेस्टिंग धागा, मशीन",
      instructions: [
        "बॉडी की साइड और आस्तीन का नीचे वाला हिस्सा खुला रखें। सीधी तरफ मिलाकर sleeve-cap का ऊपर वाला निशान कंधे की सिलाई से मिलाएँ।",
        "आगे वाला notch आगे के आर्महोल से और पीछे वाला पीछे से मिलाएँ। दोनों छोर और बाकी notch पिन करें, फिर बीच का कपड़ा बिना खींचे बैठाएँ।",
        "केवल इस खुले armhole विधि के अनुकूल जाँचे पेपर पर, उसके दिए allowance से टोपी की सिलाई करें। कर्व को खींचकर या जबरदस्ती घेर घटाकर फिट न करें।",
        "यदि आपका जाँचा हुआ पेपर बंद armhole में set-in sleeve माँगता है तो इस खुले तरीके की जगह उसी पेपर का construction क्रम अपनाएँ।",
      ],
      check: "कोई अनचाही चुन्नट नहीं है और सही आस्तीन सही तरफ लगी है।",
      mistake: "आगे-पीछे के notch उलटे लगाना या कर्व का घेरा अनुमान से काटना।",
    });
    steps.push({
      id: "sideseam",
      title: "आस्तीन के नीचे से बॉडी की साइड तक सिलें",
      parts: princess
        ? ["front-side", "back", "sleeve"]
        : ["front", "back", "sleeve"],
      join: "B",
      tools: "पिन, मशीन, ट्रायल के लिए अस्थायी टाँके",
      instructions: [
        "सीधी तरफ अंदर रखकर आस्तीन के नीचे U को मिलाएँ। बगल पर आस्तीन की सिलाई मिलाते हुए बॉडी के B किनारे तक पिन करें।",
        "आस्तीन के निचले किनारे से बगल होते हुए नीचे तक एक निरंतर जोड़ बेस्ट करें। दूसरी तरफ भी यही करें।",
        "ट्रायल में बाँह उठाकर देखें। फिट सही हो तो असली पेपर की लाइन पर पक्की सिलाई करें, raw edges सुरक्षित finish और press करें।",
      ],
      check: "बगल की जोड़ सिलाइयाँ मिलती हैं और हरकत में खिंचाव नहीं है।",
      mistake: "बगल की सिलाइयों को अलग-अलग ऊँचाई पर मिला देना।",
    });
  }
  steps.push({
    id: "closure",
    title: "पीछे की हुक पट्टी और बंद",
    parts: ["back", "placket"],
    join: "C",
    tools: "पट्टियाँ, उपयुक्त हुक-आई, हाथ की सुई",
    instructions: [
      "ये सभी अभ्यास templates पीछे खुलने वाले हैं। सही पट्टी को उसी तरफ के बीच पीछे C पर रखें। ऊपर गले की फेसिंग और नीचे हेम की finishing के लिए अपने जाँचे पेपर का क्रम देखें।",
      "पेपर के अनुसार पट्टी जोड़ें, अंदर मोड़कर कच्चा किनारा ढकें और सुरक्षित सिलें। overlap/underlap की चौड़ाई body नाम बदलकर अपने-आप नहीं निकलती।",
      "ट्रायल पर हुक/आई की जगह चिन्हित करें; गर्दन और कमर के पास gap न खुले। हाथ से मज़बूत टाँके लगाएँ, नुकीला हिस्सा त्वचा की ओर न रहे।",
    ],
    check: "बंद करते समय किनारे सही overlap करते हैं; खिंचाव या खुली जगह नहीं है।",
    mistake:
      "बिना fitting देखे हुक लगाना या पट्टी की चौड़ाई को बॉक्स की पूरी चौड़ाई समझ लेना।",
  });
  steps.push({
    id: "hem",
    title: "नीचे का किनारा और आख़िरी जाँच",
    parts: princess
      ? ["front-center", "front-side", "back", "sleeve"]
      : template.sleeve === "none"
        ? ["front", "back"]
        : ["front", "back", "sleeve"],
    join: "H",
    tools: "हेम गेज, इस्त्री, मशीन / हाथ की सुई",
    instructions: [
      "असली पेपर में दिए हेम allowance पर नीचे का किनारा fold करें; आस्तीन हो तो उसका हेम भी इसी तरह करें। नाप में allowance पहले से शामिल है या नहीं, पहले जाँचें।",
      "साफ़ सिलाई और प्रेस के बाद ढीले धागे हटाएँ। बाहर की फिट, अंदर के raw edges, दोनों कंधे और बंद जाँचें।",
      "यह unlined/facing अभ्यास विधि है। लाइनिंग, padded कप, collar या dori अलग construction माँगते हैं; उन्हें इस guide से अपने-आप पूरा मानकर न सिलें।",
    ],
    check: "सभी joins सुरक्षित हैं, आरामदायक movement है और गला/बंद साफ़ बैठता है।",
    mistake: "हेम allowance दोबारा जोड़ना या बिना ट्रायल finishing पूरी कर देना।",
  });
  return steps;
}
