import { Capacitor } from "@capacitor/core";
/** Android WebView cannot reliably download blob links. Share a private cache file instead. */
export async function exportBlob(name: string, blob: Blob) {
  if (Capacitor.isNativePlatform()) {
    const [{ Filesystem, Directory }, { Share }] = await Promise.all([
      import("@capacitor/filesystem"),
      import("@capacitor/share"),
    ]);
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = "";
    for (let i = 0; i < bytes.length; i += 8192)
      binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
    const path = "exports/" + name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const result = await Filesystem.writeFile({
      path,
      data: btoa(binary),
      directory: Directory.Cache,
      recursive: true,
    });
    await Share.share({
      title: name,
      url: result.uri,
      dialogTitle: "Save or share your SilaiGuru file",
    });
    return;
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export async function exportText(
  name: string,
  content: string,
  type = "application/json",
) {
  return exportBlob(name, new Blob([content], { type }));
}
