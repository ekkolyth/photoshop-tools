export function ensureDir(path: string): Folder {
  var folder = new Folder(path);
  if (!folder.exists) {
    if (!folder.create()) {
      throw new Error("Failed to create folder: " + path);
    }
  }
  return folder;
}

export function readText(path: string): string {
  var file = new File(path);
  if (!file.exists) {
    throw new Error("File not found: " + path);
  }
  file.encoding = "UTF-8";
  if (!file.open("r")) {
    throw new Error("Failed to open file for read: " + path);
  }
  try {
    return file.read();
  } finally {
    file.close();
  }
}

export function writeText(path: string, contents: string): void {
  var file = new File(path);
  file.encoding = "UTF-8";
  if (!file.open("w")) {
    throw new Error("Failed to open file for write: " + path);
  }
  try {
    file.write(contents);
  } finally {
    file.close();
  }
}
