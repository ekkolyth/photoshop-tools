// Side-effect-only module. Patches Array.prototype methods and JSON missing
// in ExtendScript (ES3). Imported exactly once from a script's index.ts.

declare global {
  interface Array<T> {
    indexOf(item: T, from?: number): number;
    forEach(cb: (item: T, index: number, arr: T[]) => void): void;
    map<U>(cb: (item: T, index: number, arr: T[]) => U): U[];
    filter(cb: (item: T, index: number, arr: T[]) => boolean): T[];
  }
}

if (!Array.prototype.indexOf) {
  Array.prototype.indexOf = function <T>(this: T[], item: T, from?: number): number {
    var start = from != null ? from : 0;
    for (var i = start; i < this.length; i++) {
      if (this[i] === item) return i;
    }
    return -1;
  };
}

if (!Array.prototype.forEach) {
  Array.prototype.forEach = function <T>(
    this: T[],
    cb: (item: T, index: number, arr: T[]) => void,
  ): void {
    for (var i = 0; i < this.length; i++) {
      cb(this[i] as T, i, this);
    }
  };
}

if (!Array.prototype.map) {
  Array.prototype.map = function <T, U>(
    this: T[],
    cb: (item: T, index: number, arr: T[]) => U,
  ): U[] {
    var out: U[] = [];
    for (var i = 0; i < this.length; i++) {
      out.push(cb(this[i] as T, i, this));
    }
    return out;
  };
}

if (!Array.prototype.filter) {
  Array.prototype.filter = function <T>(
    this: T[],
    cb: (item: T, index: number, arr: T[]) => boolean,
  ): T[] {
    var out: T[] = [];
    for (var i = 0; i < this.length; i++) {
      if (cb(this[i] as T, i, this)) out.push(this[i] as T);
    }
    return out;
  };
}

if (typeof JSON === "undefined") {
  var quoteString = (s: string): string => {
    var out = '"';
    for (var i = 0; i < s.length; i++) {
      var ch = s.charAt(i);
      var code = s.charCodeAt(i);
      if (ch === "\\") out += "\\\\";
      else if (ch === '"') out += '\\"';
      else if (ch === "\n") out += "\\n";
      else if (ch === "\r") out += "\\r";
      else if (ch === "\t") out += "\\t";
      else if (code < 0x20) {
        var hex = code.toString(16);
        while (hex.length < 4) hex = "0" + hex;
        out += "\\u" + hex;
      } else out += ch;
    }
    return out + '"';
  };

  var jsonStringify = (value: unknown): string => {
    if (value === null || typeof value === "undefined") return "null";
    if (typeof value === "boolean") return value ? "true" : "false";
    if (typeof value === "number") return isFinite(value) ? String(value) : "null";
    if (typeof value === "string") return quoteString(value);
    if (Object.prototype.toString.call(value) === "[object Array]") {
      var arr = value as unknown[];
      var parts: string[] = [];
      for (var i = 0; i < arr.length; i++) {
        parts.push(jsonStringify(arr[i]));
      }
      return "[" + parts.join(",") + "]";
    }
    if (typeof value === "object") {
      var obj = value as { [k: string]: unknown };
      var entries: string[] = [];
      for (var key in obj) {
        if (Object.prototype.hasOwnProperty.call(obj, key)) {
          var v = obj[key];
          if (typeof v !== "undefined" && typeof v !== "function") {
            entries.push(quoteString(key) + ":" + jsonStringify(v));
          }
        }
      }
      return "{" + entries.join(",") + "}";
    }
    return "null";
  };

  // Only ever parses our own serialized output (settings blob round-trip).
  // eval is acceptable here because input source is controlled.
  var jsonParse = (text: string): unknown => {
    // biome-ignore lint/security/noGlobalEval: ExtendScript JSON polyfill
    return eval("(" + text + ")");
  };

  interface JsonShim {
    stringify(value: unknown): string;
    parse(text: string): unknown;
  }
  interface HasJson {
    JSON: JsonShim;
  }
  // ExtendScript exposes the engine globals via `$.global`. Outside of
  // ExtendScript (test runner), the implicit `this` at module scope is the
  // global. tsdown's IIFE wrapper preserves that.
  var globalHost: HasJson =
    typeof $ !== "undefined" && $ && $.global
      ? ($.global as unknown as HasJson)
      : (this as unknown as HasJson);
  globalHost.JSON = { stringify: jsonStringify, parse: jsonParse };
}

export {};
