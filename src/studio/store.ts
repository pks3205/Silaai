import { Capacitor } from "@capacitor/core";
import { Preferences } from "@capacitor/preferences";
import { validateStudioProject } from "./templates.js";
const KEY = "silaiguru.blouse.guided-projects.v1";
export type StudioProject = {
  id: string;
  templateId: string;
  name: string;
  provenance: string;
  measurements: Record<string, number>;
  pieces: any[];
  fabricWidth: number;
  gap: number;
  completed: number[];
  activeStep: number;
  notes: string;
  created: string;
  updated: string;
};
export async function loadProjects(): Promise<StudioProject[]> {
  const raw = Capacitor.isNativePlatform()
    ? (await Preferences.get({ key: KEY })).value
    : localStorage.getItem(KEY);
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (
    data.version !== 1 ||
    !Array.isArray(data.projects) ||
    data.projects.length > 200
  )
    throw Error("सेव किए प्रोजेक्ट पढ़े नहीं जा सके।");
  data.projects.forEach(validateStudioProject);
  return data.projects;
}
export async function persistProjects(projects: StudioProject[]) {
  if (projects.length > 200)
    throw Error("अधिकतम 200 ब्लाउज़ सेव कर सकते हैं। पहले बैकअप लें।");
  projects.forEach(validateStudioProject);
  const value = JSON.stringify({ version: 1, projects });
  if (Capacitor.isNativePlatform()) await Preferences.set({ key: KEY, value });
  else localStorage.setItem(KEY, value);
}
