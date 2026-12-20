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
  initialize(event) {
    this.close();
    let options = this.buildOptions(event.wiredContext._furniVariableInfo?.paths ?? []);
    let values = event.stringParam ? event.stringParam.split("	") : [];
    this._count = Math.max(1, Math.min(this._rows.length, values.length));
    this._rows.forEach((row, index) => row.initialize(options, values[index] ?? ""));
    this._r232e852804ab17();
  }
  buildOptions(paths) {
    let options = [];
    for (let path of paths) {
      let segments = path.split(".");
      let level = options;
      for (let [index, label] of segments.entries()) {
        let option = level.find((existing) => existing.label === label);
        if (!option) {
          option = new HierarchicalDropdownOption(label, index === segments.length - 1 ? path : null);
          level.push(option);
        }
        level = option.children;
      }
    }
    options
      .find((option) => option.label === "keyboard")
      ?.children.sort((first, second) => {
        let firstIndex = WiredUIInputListPreset._r65ee976de4d2e3.indexOf(first.label);
        let secondIndex = WiredUIInputListPreset._r65ee976de4d2e3.indexOf(second.label);
        return firstIndex >= 0 || secondIndex >= 0
          ? firstIndex - secondIndex
          : first.label < second.label
            ? -1
            : first.label > second.label
              ? 1
              : 0;
      });
    return options;
  }
  _r87acba90fa1247() {
    if (!(this._count >= this._rows.length)) {
      this._rows[this._count++].select("");
      this._r232e852804ab17();
    }
  }
  _rdde1e741e4df52(rowIndex) {
    if (!(this._count <= 1)) {
      this.close();
      for (let i = rowIndex; i < this._count - 1; i++) this._rows[i].select(this._rows[i + 1].value);
      this._rows[--this._count].select("");
      this._r232e852804ab17();
    }
  }
  _r232e852804ab17() {
    this._rows.forEach((row, index) => {
      row.visible = index < this._count;
      row._r70f14ec26f52a7 = this._count > 1;
    });
    this._r9ae7b73cff2da1.visible = this._count < this._rows.length;
    this._content.resize();
  }
  get stringParam() {
    return this._rows
      .slice(0, this._count)
      .map((row) => row.value)
      .join("	");
  }
  get validationError() {
    if (!this.stringParam) return null;
    let values = this.stringParam.split("	");
    return values.some((value, index) => !value || values.indexOf(value) !== index)
      ? this.localizations.getLocalization("wired.ui.input.invalid_selection")
      : null;
  }
  close() {
    for (let row of this._rows) row.close();
  }
  get window() {
    return this._content.window;
  }
  get childPresets() {
    return [this._content];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._content.resizeToWidth(width);
  }
  dispose() {
    if (!this.disposed) {
      this.close();
      super.dispose();
    }
  }
};
