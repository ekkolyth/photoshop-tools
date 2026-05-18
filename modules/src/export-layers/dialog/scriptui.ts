// Narrow ScriptUI control shims + helper accessors. types-for-adobe's
// _Control is intentionally minimal; the dialog produced from our resource
// string exposes typed properties on each control kind.

export interface ScriptUICheckbox {
  value: boolean;
  enabled: boolean;
  onClick: (() => void) | undefined;
}
export interface ScriptUIRadioButton {
  value: boolean;
  enabled: boolean;
  onClick: (() => void) | undefined;
}
export interface ScriptUIEditText {
  text: string;
  enabled: boolean;
  onChange: (() => void) | undefined;
}
export interface ScriptUISlider {
  value: number;
  enabled: boolean;
  onChanging: (() => void) | undefined;
}
export interface ScriptUIStaticText {
  text: string;
  enabled: boolean;
}
export interface ScriptUIDropDown {
  selection: { index: number } | number | null;
  enabled: boolean;
  onChange: (() => void) | undefined;
}
export interface ScriptUIButton {
  enabled: boolean;
  onClick: (() => void) | undefined;
}
export interface ScriptUIGroup {
  enabled: boolean;
}
export interface ScriptUITabbedPanel {
  selection: { properties: { name: string } } | number | null;
  children: ReadonlyArray<{ properties: { name: string } }>;
}
export interface ScriptUIWindow {
  findElement(name: string): unknown;
  center(): void;
  show(): number;
  close(result?: number): void;
  onClose: (() => boolean) | undefined;
}

export function get<T>(win: ScriptUIWindow, name: string): T {
  return win.findElement(name) as T;
}

export function setDropdown(win: ScriptUIWindow, name: string, index: number): void {
  var dd = get<ScriptUIDropDown>(win, name);
  dd.selection = index;
}

export function setCheckbox(win: ScriptUIWindow, name: string, value: boolean): void {
  get<ScriptUICheckbox>(win, name).value = value;
}

export function setText(win: ScriptUIWindow, name: string, value: string): void {
  get<ScriptUIEditText>(win, name).text = value;
}

export function setLabel(win: ScriptUIWindow, name: string, value: string): void {
  get<ScriptUIStaticText>(win, name).text = value;
}

export function setSlider(win: ScriptUIWindow, name: string, value: number): void {
  get<ScriptUISlider>(win, name).value = value;
}

export function setGroupEnabled(win: ScriptUIWindow, name: string, enabled: boolean): void {
  get<ScriptUIGroup>(win, name).enabled = enabled;
}
