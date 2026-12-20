var VariablePredicateListPreset = class VariablePredicateListPreset extends WiredUIPreset {
  constructor(userDefinedRoomEvents, presetManager, wiredStyle, claimedSourceId, title, r81689d722ae387) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
    this._claimedSourceId = claimedSourceId;
    this._r81689d722ae387 = r81689d722ae387;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = wiredStyle.softTextColor;
    this._hint = presetManager.createText(r81689d722ae387, textParam);
    this._counter = presetManager.createText("", new TextParam(TextParam.MODE_STRETCH));
    this._rows = [
      presetManager._rb221244412ad14(claimedSourceId, title, this._rdc463d5cad5d6c(0)),
      presetManager._rb221244412ad14(claimedSourceId + 4, title, this._rdc463d5cad5d6c(1)),
      presetManager._rb221244412ad14(claimedSourceId + 8, title, this._rdc463d5cad5d6c(2)),
    ];
    this._r9ae7b73cff2da1 = presetManager.createButton(
      "${wiredfurni.context_menu.conditions.add}",
      this._rf083df82c7bf3f.bind(this),
    );
    this._content = presetManager.createSimpleListView(true, [
      this._hint,
      this._rows[0],
      this._rows[1],
      this._rows[2],
      this._r9ae7b73cff2da1,
    ]);
    this._content.spacing = 5;
    let sectionParam = new SectionParam();
    sectionParam.addHeaderOption(this._counter);
    this._section = presetManager.createSection(title, this._content, sectionParam);
    this.refresh();
  }
  static {
    __name(this, "VariablePredicateListPreset");
  }
  static _r3e285c48db3d99 = 3;
  _rows;
  _r9ae7b73cff2da1;
  _hint;
  _counter;
  _content;
  _section;
  initialize(event) {
    for (let i = 0; i < VariablePredicateListPreset._r3e285c48db3d99; i++)
      this._rows[i].init(event, 1 + (this._claimedSourceId / 2 + i * 2) * 7);
    this.refresh();
  }
  condition(index) {
    return this._rows[index];
  }
  _r47b8971a9a2a3e(targets) {
    for (let row of this._rows) row._r47b8971a9a2a3e(targets);
  }
  get validationError() {
    for (let row of this._rows) {
      let validationError = row.validationError;
      if (validationError != null) return validationError;
    }
    return null;
  }
  _rf083df82c7bf3f() {
    for (let i = 0; i < VariablePredicateListPreset._r3e285c48db3d99; i++) {
      let row = this._rows[i];
      if (!row.enabled) {
        row.reset();
        row.enabled = true;
        this.refresh();
        this._r11d78ba396a65d(i);
        this._roomEvents.wiredCtrl.resizeFrame();
        row.open();
        return;
      }
    }
  }
  _rdc463d5cad5d6c(index) {
    return () => {
      this._rows[index].reset();
      this.refresh();
      this._r11d78ba396a65d(index);
      this._roomEvents.wiredCtrl.resizeFrame();
    };
  }
  _r11d78ba396a65d(index) {
    let sourceId = this._claimedSourceId + index * 4;
    this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, sourceId);
    this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, sourceId + 1);
  }
  refresh() {
    let count = 0;
    for (let row of this._rows) {
      row.visible = row.enabled;
      if (row.enabled) {
        count++;
      }
    }
    this._r9ae7b73cff2da1.visible = count < VariablePredicateListPreset._r3e285c48db3d99;
    this._hint.text = count === 0 ? this._r81689d722ae387 : "${wiredfurni.context_menu.conditions.all}";
    this._counter.text = this.localizations.getLocalizationWithParams(
      "wiredfurni.context_menu.conditions.count",
      "",
      "count",
      String(count),
      "max",
      String(VariablePredicateListPreset._r3e285c48db3d99),
    );
    this._section.resize();
  }
  close() {
    for (let row of this._rows) row.close();
  }
  get window() {
    return this._section.window;
  }
  get childPresets() {
    return [this._section];
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._section.resizeToWidth(width);
  }
  dispose() {
    if (!this.disposed) {
      this.close();
      super.dispose();
      this._rows.length = 0;
      this._r9ae7b73cff2da1 = null;
      this._hint = null;
      this._counter = null;
      this._content = null;
      this._section = null;
    }
  }
};
