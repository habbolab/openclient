var SubVariableCreatorPreset = class extends WiredUIPreset {
  static {
    __name(this, "SubVariableCreatorPreset");
  }
  _checkboxGroup;
  _subVariableIds;
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t) {
    this._subVariableIds = [];
    let r = [];
    for (let a = 0; a < t.length; a += 1) {
      let s = t[a];
      let o = `${e}${s.id}`;
      let d = new CheckboxOptionParam(`\${${o}}`);
      d.extra1 = this._presetManager
        .createTextInput(new TextInputParam(s.name, -1, null, 85, null, false))
        .alignRight();
      if (s.hasExtraText) {
        let c = new TextParam(TextParam.MODE_MULTILINE);
        c.textColor = this._presetWiredStyle.softTextColor;
        d.extra2 = this._presetManager.createText(`\${${o}.extra}`, c);
      }
      r.push(d);
      this._subVariableIds.push(s.id);
    }
    this._checkboxGroup = this._presetManager.createCheckboxGroup(r);
  }
  set mask(e) {
    for (let t = 0; t < this._checkboxGroup.numCheckboxes; t += 1) {
      let r = this._checkboxGroup.get(t);
      let a = this._subVariableIds[t];
      r.selected = (e & (1 << a)) > 0;
    }
  }
  get mask() {
    let e = 0;
    for (let t = 0; t < this._checkboxGroup.numCheckboxes; t += 1)
      if (this._checkboxGroup.get(t).selected) {
        let a = this._subVariableIds[t];
        e |= 1 << a;
      }
    return e;
  }
  get window() {
    return this._checkboxGroup.window;
  }
  resizeToWidth(e) {
    super.resizeToWidth(e);
    this._checkboxGroup.resizeToWidth(e);
  }
  get childPresets() {
    return [this._checkboxGroup];
  }
  dispose() {
    if (!this.disposed) {
      super.dispose();
      this._checkboxGroup = null;
      this._subVariableIds = null;
    }
  }
};
