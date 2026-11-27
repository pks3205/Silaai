import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
const KEY = "silaiguru.blouse.workspace.v1";
export type SavedBlouse = {
  id: string;
  designId: string;
  color: string;
  sleeve: string;
  name: string;
  notes: string;
  created: string;
};
export type MeasureProfile = {
  id: string;
  name: string;
  values: Record<string, number>;
  notes: string;
  updated: string;
};
export type BlouseState = {
  version: 1;
  favorites: string[];
  saved: SavedBlouse[];
  measurements: MeasureProfile[];
};
export const emptyState = (): BlouseState => ({
  version: 1,
  favorites: [],
  saved: [],
  measurements: [],
});
export async function loadBlouseState(): Promise<BlouseState> {
  const raw = Capacitor.isNativePlatform()
    ? (await Preferences.get({ key: KEY })).value
    : localStorage.getItem(KEY);
  if (!raw) return emptyState();
  const value = JSON.parse(raw);
  if (
    value.version !== 1 ||
    !Array.isArray(value.favorites) ||
    !Array.isArray(value.saved) ||
    !Array.isArray(value.measurements)
  )
    throw Error("सेव किया हुआ डेटा पढ़ा नहीं जा सका। पहले डेटा का बैकअप जाँचें।");
  return value;
}
export async function persistBlouseState(state: BlouseState) {
  const value = JSON.stringify(state);
  if (Capacitor.isNativePlatform()) await Preferences.set({ key: KEY, value });
  else localStorage.setItem(KEY, value);
}
