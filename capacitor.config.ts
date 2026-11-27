import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.silaiguru.app",
  appName: "सिलाईगुरु ब्लाउज़",
  webDir: "dist",
  android: {
    allowMixedContent: false,
    adjustMarginsForEdgeToEdge: "auto",
    backgroundColor: "#FAF7F2",
  },
};
export default config;
