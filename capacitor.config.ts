import type { CapacitorConfig } from "@capacitor/cli";
const config: CapacitorConfig = {
  appId: "com.silaiguru.app",
  appName: "SilaiGuru AI",
  webDir: "dist",
  android: {
    allowMixedContent: false,
    adjustMarginsForEdgeToEdge: "auto",
    backgroundColor: "#FAF7F2",
  },
};
export default config;
