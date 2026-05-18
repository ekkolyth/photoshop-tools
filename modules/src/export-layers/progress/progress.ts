import { readText } from "@lib/fs";

export interface ProgressBar {
  show(message: string, maxValue: number): void;
  tick(message?: string): void;
  cancelled(): boolean;
  close(): void;
}

var REPAINT_EVERY = 30;

var NOOP: ProgressBar = {
  show: () => {},
  tick: () => {},
  cancelled: () => false,
  close: () => {},
};

// Runtime shape of a Window created from a ScriptUI resource string —
// types-for-adobe's Window constructor doesn't model resource strings or the
// dynamic children they produce, and _Control omits .update().
interface ProgressWindow {
  lblMessage: { text: string };
  barRow: {
    bar: { value: number; maxvalue: number };
    cancelBtn: { onClick: () => void };
  };
  onClose: () => boolean;
  center(): void;
  show(): void;
  hide(): void;
  update(): void;
}

// Window constructor accepts a resource string at runtime even though the
// declared signature only permits "dialog" | "palette" | "window".
interface WindowFromResource {
  new (resource: string): ProgressWindow;
}

function loadResource(): string | null {
  try {
    var scriptDir = new File($.fileName).parent.fsName;
    return readText(scriptDir + "/progress-bar.json");
  } catch (_e) {
    return null;
  }
}

export function createProgressBar(): ProgressBar {
  var rsrc = loadResource();
  if (!rsrc) return NOOP;

  var win: ProgressWindow;
  try {
    var Ctor = Window as unknown as WindowFromResource;
    win = new Ctor(rsrc);
  } catch (_e) {
    return NOOP;
  }

  var userCancelled = false;
  var tickCount = 0;

  win.barRow.cancelBtn.onClick = () => {
    userCancelled = true;
  };
  win.onClose = () => {
    userCancelled = true;
    return false;
  };

  return {
    show: (message, maxValue) => {
      win.lblMessage.text = message;
      win.barRow.bar.maxvalue = maxValue;
      win.barRow.bar.value = 0;
      win.center();
      win.show();
      app.refresh();
    },
    tick: (message) => {
      win.barRow.bar.value = win.barRow.bar.value + 1;
      if (message) {
        win.lblMessage.text = message;
      }
      tickCount++;
      if (tickCount % REPAINT_EVERY === 0) {
        app.refresh();
      } else {
        win.update();
      }
    },
    cancelled: () => userCancelled,
    close: () => {
      win.hide();
    },
  };
}
