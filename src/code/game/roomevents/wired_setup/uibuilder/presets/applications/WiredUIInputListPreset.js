var WiredUIInputListPreset = class WiredUIInputListPreset extends WiredUIPreset {
  static {
    __name(this, "WiredUIInputListPreset");
  }
  static _r664f53a500dbf3 = 10;
  static _r65ee976de4d2e3 = ["key_left", "key_right", "key_up", "key_down", "key_space", "key_enter"];
  _rows = [];
  _content;
  _r9ae7b73cff2da1;
  _count = 0;
  setupPreset() {
    for (let i = 0; i < WiredUIInputListPreset._r664f53a500dbf3; i++) {
      let verticalSplitter = this._presetManager.createVerticalSplitter(() => this._rdde1e741e4df52(i));
      this._rows.push(verticalSplitter);
      verticalSplitter.visible = false;
    }
    this._r9ae7b73cff2da1 = this._presetManager.createButton("${wired.ui.input.add}", () => this._r87acba90fa1247());
    this._content = this._presetManager.createSimpleListView(true, [...this._rows, this._r9ae7b73cff2da1]);
  }
  initialize(e) {
    this.close();
    let t = this.buildOptions(e.wiredContext._furniVariableInfo?.paths ?? []);
    let r = e.stringParam ? e.stringParam.split("	") : [];
    this._count = Math.max(1, Math.min(this._rows.length, r.length));
    this._rows.forEach((a, s) => a.initialize(t, r[s] ?? ""));
    this._r232e852804ab17();
  }
  buildOptions(e) {
    let t = [];
    for (let a of e) {
      let s = a.split(".");
      let o = t;
      for (let [d, c] of s.entries()) {
        let f = o.find((l) => l.label === c);
        if (!f) {
          f = new HierarchicalDropdownOption(c, d === s.length - 1 ? a : null);
          o.push(f);
        }
        o = f.children;
      }
    }
    t.find((a) => a.label === "keyboard")?.children.sort((a, s) => {
      let index = WiredUIInputListPreset._r65ee976de4d2e3.indexOf(a.label);
      let index2 = WiredUIInputListPreset._r65ee976de4d2e3.indexOf(s.label);
      return index >= 0 || index2 >= 0 ? index - index2 : a.label < s.label ? -1 : a.label > s.label ? 1 : 0;
    });
    return t;
  }
  _r87acba90fa1247() {
    if (!(this._count >= this._rows.length)) {
      this._rows[this._count++].select("");
      this._r232e852804ab17();
    }
  }
  _rdde1e741e4df52(e) {
    if (!(this._count <= 1)) {
      this.close();
      for (let i = e; i < this._count - 1; i++) this._rows[i].select(this._rows[i + 1].value);
      this._rows[--this._count].select("");
      this._r232e852804ab17();
    }
  }
  _r232e852804ab17() {
    this._rows.forEach((e, t) => {
      e.visible = t < this._count;
      e._r70f14ec26f52a7 = this._count > 1;
    });
    this._r9ae7b73cff2da1.visible = this._count < this._rows.length;
    this._content.resize();
  }
  get stringParam() {
    return this._rows
      .slice(0, this._count)
      .map((e) => e.value)
      .join("	");
  }
  get validationError() {
    if (!this.stringParam) return null;
    let e = this.stringParam.split("	");
    return e.some((t, r) => !t || e.indexOf(t) !== r)
      ? this.localizations.getLocalization("wired.ui.input.invalid_selection")
      : null;
  }
  close() {
    for (let e of this._rows) e.close();
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._content.resizeToWidth(e);
  }
  dispose() {
    if (!this.disposed) {
      this.close();
      super.dispose();
    }
  }
};
