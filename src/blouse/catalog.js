/** Original schematic references, not construction patterns. */
export const blouseDesigns = [
  {
    id: "round",
    name: "क्लासिक गोल गला",
    category: "सिंपल",
    neck: "round",
    back: "round",
    sleeve: "short",
    color: "#97516a",
    tag: "हर दिन के लिए",
    desc: "साफ़ गोल गला और छोटी आस्तीन। कॉटन साड़ी के साथ एक सादा, सुंदर विकल्प।",
    fabric: "कॉटन, कॉटन-सिल्क",
    closure: "पीछे हुक",
    tip: "गले की गहराई अलग से नापें। सामने और पीछे की गहराई एक जैसी होना ज़रूरी नहीं है।",
  },
  {
    id: "boat",
    name: "एलिगेंट बोट नेक",
    category: "सिंपल",
    neck: "boat",
    back: "boat",
    sleeve: "elbow",
    color: "#7d8a76",
    tag: "सलीके का अंदाज़",
    desc: "चौड़ा, कम गहरा गला और कोहनी तक आस्तीन। हल्की किनारी के साथ खूबसूरत लगता है।",
    fabric: "रॉ सिल्क, कॉटन-सिल्क",
    closure: "पीछे हुक",
    tip: "गला बहुत चौड़ा रखने पर कंधे से फिसल सकता है। पहले सैंपल पहनकर देखें।",
  },
  {
    id: "square",
    name: "सदाबहार चौकोर गला",
    category: "सिंपल",
    neck: "square",
    back: "square",
    sleeve: "short",
    color: "#b38258",
    tag: "हमेशा खूबसूरत",
    desc: "सीधी नेकलाइन वाला चौकोर गला। प्रिंटेड और प्लेन दोनों साड़ियों के साथ।",
    fabric: "कॉटन, लिनन मिश्रण",
    closure: "पीछे हुक",
    tip: "चौकोर गले के कोनों को मज़बूत रखें। सिलाई से पहले गले के आकार की जाँच करें।",
  },
  {
    id: "vneck",
    name: "नाज़ुक वी नेक",
    category: "सिंपल",
    neck: "v",
    back: "v",
    sleeve: "elbow",
    color: "#677d8b",
    tag: "हल्का और सहज",
    desc: "वी आकार का गला और कोहनी तक आस्तीन। अपनी पसंद के अनुसार गले की गहराई चुनें।",
    fabric: "कॉटन-सिल्क, क्रेप",
    closure: "पीछे हुक",
    tip: "वी के निचले कोने पर सावधानी से फिनिशिंग करें। गला काटने से पहले सैंपल ज़रूर देखें।",
  },
  {
    id: "princess",
    name: "प्रिंसेस कट",
    category: "डिज़ाइनर",
    neck: "round",
    back: "round",
    sleeve: "short",
    color: "#8f647c",
    tag: "पैनल वाला डिज़ाइन",
    princess: true,
    desc: "अलग-अलग पैनल की सिलाई वाला डिज़ाइन। बेहतर फिट के लिए अनुभवी दर्ज़ी से सैंपल बनवाएँ।",
    fabric: "रॉ सिल्क, ब्रोकैड",
    closure: "पीछे हुक",
    tip: "प्रिंसेस लाइन की जगह और आकार शरीर के नाप से तय होते हैं। यह स्केच कटिंग पैटर्न नहीं है।",
  },
  {
    id: "sweetheart",
    name: "स्वीटहार्ट नेक",
    category: "डिज़ाइनर",
    neck: "heart",
    back: "round",
    sleeve: "short",
    color: "#9a6b5f",
    tag: "थोड़ा ख़ास",
    desc: "दिल के ऊपरी हिस्से जैसी नरम नेकलाइन। समारोह के लिए एक सुंदर विकल्प।",
    fabric: "सिल्क, साटन विद लाइनिंग",
    closure: "पीछे हुक",
    tip: "गले के कर्व, लाइनिंग और सपोर्ट का सैंपल फिटिंग में परीक्षण करें।",
  },
  {
    id: "keyhole",
    name: "कीहोल बैक",
    category: "बैक डिज़ाइन",
    neck: "boat",
    back: "keyhole",
    sleeve: "elbow",
    color: "#5a7c76",
    tag: "पीछे एक ख़ास बात",
    desc: "सामने सादा गला और पीछे बूंद आकार का कटआउट। छोटा बटन इसकी खूबसूरती बढ़ाता है।",
    fabric: "सिल्क, कॉटन-सिल्क",
    closure: "पीछे बटन व हुक",
    tip: "कटआउट की जगह और आकार पहनकर जाँचें। किनारों की लाइनिंग या फेसिंग साफ़ रखें।",
  },
  {
    id: "dori",
    name: "डोरी वाला डीप बैक",
    category: "बैक डिज़ाइन",
    neck: "round",
    back: "dori",
    sleeve: "short",
    color: "#a26164",
    tag: "साड़ी का साथी",
    desc: "पीछे गहरा गला, डोरी और छोटे लटकन। सामने का गला सादा रखा गया है।",
    fabric: "रॉ सिल्क, ब्रोकैड",
    closure: "पीछे हुक व डोरी",
    tip: "डोरी सजावट और सहारा देती है; सही फिटिंग और सुरक्षित बंद का विकल्प नहीं है।",
  },
  {
    id: "collar",
    name: "स्टैंड कॉलर",
    category: "डिज़ाइनर",
    neck: "collar",
    back: "high",
    sleeve: "elbow",
    color: "#8a8069",
    tag: "अलग पहचान",
    desc: "छोटा खड़ा कॉलर और सामने बंद वाला डिज़ाइन। साड़ी के साथ एक साफ़, आधुनिक अंदाज़।",
    fabric: "कॉटन, सिल्क मिश्रण",
    closure: "सामने हुक",
    tip: "कॉलर में गर्दन की आरामदायक जगह रखें। तैयार कॉलर की लंबाई असली गले से मिलाएँ।",
  },
  {
    id: "sleeveless",
    name: "स्लीवलेस चौकोर नेक",
    category: "सिंपल",
    neck: "square",
    back: "square",
    sleeve: "none",
    color: "#9c8269",
    tag: "सादा और आधुनिक",
    desc: "बिना आस्तीन वाला चौकोर गले का डिज़ाइन। हल्के कपड़े में लाइनिंग की ज़रूरत जाँचें।",
    fabric: "कॉटन, रॉ सिल्क",
    closure: "पीछे हुक",
    tip: "आर्महोल यानी बाँह के खुलने वाले हिस्से की फिटिंग अलग से जाँचें।",
  },
  {
    id: "puff",
    name: "पफ स्लीव ब्लाउज़",
    category: "डिज़ाइनर",
    neck: "round",
    back: "round",
    sleeve: "puff",
    color: "#ad7a87",
    tag: "नरम-सा वॉल्यूम",
    desc: "कंधे पर हल्का घेर और छोटी पफ आस्तीन। पारंपरिक साड़ियों के साथ प्यारा मेल।",
    fabric: "कॉटन, ऑर्गेंज़ा मिश्रण",
    closure: "पीछे हुक",
    tip: "पफ का घेर कपड़े की कठोरता पर निर्भर है। आस्तीन जोड़ने से पहले सैंपल देखें।",
  },
  {
    id: "bridal",
    name: "फेस्टिव बॉर्डर ब्लाउज़",
    category: "डिज़ाइनर",
    neck: "heart",
    back: "dori",
    sleeve: "elbow",
    color: "#77354b",
    tag: "ख़ास मौकों के लिए",
    border: true,
    desc: "नेकलाइन और आस्तीन पर किनारी के साथ उत्सवी डिज़ाइन। कढ़ाई की जगह पहले तय करें।",
    fabric: "सिल्क, ब्रोकैड विद लाइनिंग",
    closure: "पीछे हुक व डोरी",
    tip: "भारी किनारी या कढ़ाई लगाने से पहले कपड़े और लाइनिंग पर उसका वज़न जाँचें।",
  },
];
export const sleeveOptions = [
  { id: "short", name: "छोटी आस्तीन" },
  { id: "elbow", name: "कोहनी तक" },
  { id: "none", name: "बिना आस्तीन" },
  { id: "puff", name: "पफ आस्तीन" },
];
export const colorOptions = [
  { value: "#97516a", name: "गुलाबी" },
  { value: "#77354b", name: "वाइन" },
  { value: "#7d8a76", name: "सेज हरा" },
  { value: "#677d8b", name: "नीला" },
  { value: "#b38258", name: "सुनहरा" },
  { value: "#343337", name: "काला" },
];
export const measurementFields = [
  {
    id: "bust",
    label: "बस्ट / छाती का घेरा",
    hint: "छाती के सबसे भरे हिस्से पर टेप सीधा रखें।",
  },
  { id: "underbust", label: "अंडरबस्ट", hint: "छाती के ठीक नीचे का घेरा।" },
  { id: "waist", label: "कमर का घेरा", hint: "जहाँ ब्लाउज़ का निचला हिस्सा आएगा।" },
  { id: "shoulder", label: "कंधे की चौड़ाई", hint: "पीछे एक कंधे के सिरे से दूसरे तक।" },
  {
    id: "length",
    label: "ब्लाउज़ की लंबाई",
    hint: "कंधे के ऊपरी हिस्से से मनचाही लंबाई तक।",
  },
  { id: "sleeve", label: "आस्तीन की लंबाई", hint: "कंधे से आस्तीन के तैयार किनारे तक।" },
  {
    id: "arm",
    label: "ऊपरी बाँह का घेरा",
    hint: "बाँह के सबसे भरे हिस्से पर, आराम से।",
  },
  {
    id: "frontneck",
    label: "आगे गले की गहराई",
    hint: "कंधे के पास से मनचाहे आगे के गले तक।",
  },
  {
    id: "backneck",
    label: "पीछे गले की गहराई",
    hint: "कंधे के पास से मनचाहे पीछे के गले तक।",
  },
];
export function toCentimetres(value, unit) {
  return unit === "in" ? value * 2.54 : value;
}
export function validateMeasurements(values, unit = "cm") {
  if (!["cm", "in"].includes(unit)) throw Error("सही इकाई चुनें।");
  const output = {};
  for (const [key, raw] of Object.entries(values)) {
    if (!measurementFields.some((f) => f.id === key))
      throw Error("अनजान माप का नाम।");
    if (raw === "" || raw === null || raw === undefined) continue;
    const n = Number(raw),
      converted = toCentimetres(n, unit);
    if (!Number.isFinite(n) || converted <= 0 || converted > 300)
      throw Error("हर भरा हुआ माप 0 से बड़ा और 300 सेमी तक होना चाहिए।");
    output[key] = Math.round(converted * 100) / 100;
  }
  if (!Object.keys(output).length) throw Error("कम से कम एक असली माप भरें।");
  return output;
}
export function filterBlouses(query = "", category = "सभी") {
  const q = query.trim().toLocaleLowerCase();
  return blouseDesigns.filter(
    (d) =>
      (category === "सभी" || d.category === category) &&
      (!q ||
        (d.name + " " + d.desc + " " + d.category)
          .toLocaleLowerCase()
          .includes(q)),
  );
}
