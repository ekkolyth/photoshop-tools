import type { ExportPrefs } from "@type/export-layers";
import { decodePrefs, encodePrefs } from "./serialization";

const USER_SETTINGS_ID = "exportLayersToFilesCustomDefaultSettings";
const KEY = "prefs";

export function loadPrefs(): ExportPrefs | null {
  try {
    var desc = app.getCustomOptions(USER_SETTINGS_ID);
    var keyId = app.stringIDToTypeID(KEY);
    if (!desc.hasKey(keyId)) return null;
    var blob = desc.getString(keyId);
    return decodePrefs(blob);
  } catch (_e) {
    return null;
  }
}

export function savePrefs(prefs: ExportPrefs): void {
  var desc = new ActionDescriptor();
  desc.putString(app.stringIDToTypeID(KEY), encodePrefs(prefs));
  app.putCustomOptions(USER_SETTINGS_ID, desc, true);
}
