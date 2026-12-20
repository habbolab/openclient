var VariablePredicateListPreset = class VariablePredicateListPreset extends WiredUIPreset {
  constructor(t, r, a, claimedSourceId, o, r81689d722ae387) {
    super(t, r, a);
    this._claimedSourceId = claimedSourceId;
    this._r81689d722ae387 = r81689d722ae387;
    let textParam = new TextParam(TextParam.MODE_MULTILINE);
    textParam.textColor = a.softTextColor;
    this._hint = r.createText(r81689d722ae387, textParam);
    this._counter = r.createText("", new TextParam(TextParam.MODE_STRETCH));
    this._rows = [
      r._rb221244412ad14(claimedSourceId, o, this._rdc463d5cad5d6c(0)),
      r._rb221244412ad14(claimedSourceId + 4, o, this._rdc463d5cad5d6c(1)),
      r._rb221244412ad14(claimedSourceId + 8, o, this._rdc463d5cad5d6c(2)),
    ];
    this._r9ae7b73cff2da1 = r.createButton(
      "${wiredfurni.context_menu.conditions.add}",
      this._rf083df82c7bf3f.bind(this),
    );
    this._content = r.createSimpleListView(true, [
      this._hint,
      this._rows[0],
      this._rows[1],
      this._rows[2],
      this._r9ae7b73cff2da1,
    ]);
    this._content.spacing = 5;
    let sectionParam = new SectionParam();
    sectionParam.addHeaderOption(this._counter);
    this._section = r.createSection(o, this._content, sectionParam);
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
  initialize(t) {
    for (let i = 0; i < VariablePredicateListPreset._r3e285c48db3d99; i++)
      this._rows[i].init(t, 1 + (this._claimedSourceId / 2 + i * 2) * 7);
    this.refresh();
  }
  condition(t) {
    return this._rows[t];
  }
  _r47b8971a9a2a3e(t) {
    for (let r of this._rows) r._r47b8971a9a2a3e(t);
  }
  get validationError() {
    for (let t of this._rows) {
      let validationError = t.validationError;
      if (validationError != null) return validationError;
    }
    return null;
  }
  _rf083df82c7bf3f() {
    for (let i = 0; i < VariablePredicateListPreset._r3e285c48db3d99; i++) {
      let r = this._rows[i];
      if (!r.enabled) {
        r.reset();
        r.enabled = true;
        this.refresh();
        this._r11d78ba396a65d(i);
        this._roomEvents.wiredCtrl.resizeFrame();
        r.open();
        return;
      }
    }
  }
  _rdc463d5cad5d6c(t) {
    return () => {
      this._rows[t].reset();
      this.refresh();
      this._r11d78ba396a65d(t);
      this._roomEvents.wiredCtrl.resizeFrame();
    };
  }
  _r11d78ba396a65d(t) {
    let r = this._claimedSourceId + t * 4;
    this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, r);
    this._roomEvents.wiredCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, r + 1);
  }
  refresh() {
    let t = 0;
    for (let r of this._rows) {
      r.visible = r.enabled;
      if (r.enabled) {
        t++;
      }
    }
    this._r9ae7b73cff2da1.visible = t < VariablePredicateListPreset._r3e285c48db3d99;
    this._hint.text = t === 0 ? this._r81689d722ae387 : "${wiredfurni.context_menu.conditions.all}";
    this._counter.text = this.localizations.getLocalizationWithParams(
      "wiredfurni.context_menu.conditions.count",
      "",
      "count",
      String(t),
      "max",
      String(VariablePredicateListPreset._r3e285c48db3d99),
    );
    this._section.resize();
  }
  close() {
    for (let t of this._rows) t.close();
  }
  get window() {
    return this._section.window;
  }
  get childPresets() {
    return [this._section];
  }
  resizeToWidth(t) {
    super.resizeToWidth(t);
    this._section.resizeToWidth(t);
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
