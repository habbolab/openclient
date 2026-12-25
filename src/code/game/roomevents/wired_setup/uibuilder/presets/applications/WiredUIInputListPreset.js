var WiredUIInputListPreset = class WiredUIInputListPreset extends WiredUIPreset {
  static {
    __name(this, "WiredUIInputListPreset");
  }
  static MAX_INPUT_COUNT = 10;
  static KEYBOARD_KEY_ORDER = ["key_left", "key_right", "key_up", "key_down", "key_space", "key_enter"];
  _rows = [];
  _content;
  _addButton;
  _count = 0;
  setupPreset() {
    for (let i = 0; i < WiredUIInputListPreset.MAX_INPUT_COUNT; i++) {
      let verticalSplitter = this._presetManager.createVerticalSplitter(() => this.removeInput(i));
      this._rows.push(verticalSplitter);
      verticalSplitter.visible = false;
    }
    this._addButton = this._presetManager.createButton("${wired.ui.input.add}", () => this.addInput());
    this._content = this._presetManager.createSimpleListView(true, [...this._rows, this._addButton]);
  }
  initialize(event) {
    this.close();
    let options = this.buildOptions(event.wiredContext._furniVariableInfo?.paths ?? []);
    let values = event.stringParam ? event.stringParam.split("	") : [];
    this._count = Math.max(1, Math.min(this._rows.length, values.length));
    this._rows.forEach((row, index) => row.initialize(options, values[index] ?? ""));
    this._refreshRows();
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
        let firstIndex = WiredUIInputListPreset.KEYBOARD_KEY_ORDER.indexOf(first.label);
        let secondIndex = WiredUIInputListPreset.KEYBOARD_KEY_ORDER.indexOf(second.label);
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
  addInput() {
    if (!(this._count >= this._rows.length)) {
      this._rows[this._count++].select("");
      this._refreshRows();
    }
  }
  removeInput(rowIndex) {
    if (!(this._count <= 1)) {
      this.close();
      for (let i = rowIndex; i < this._count - 1; i++) this._rows[i].select(this._rows[i + 1].value);
      this._rows[--this._count].select("");
      this._refreshRows();
    }
  }
  _refreshRows() {
    this._rows.forEach((row, index) => {
      row.visible = index < this._count;
      row.removeEnabled = this._count > 1;
    });
    this._addButton.visible = this._count < this._rows.length;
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
