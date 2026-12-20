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
    for (let i = 0; i < t.length; i += 1) {
      let s = t[i];
      let o = `${e}${s.id}`;
      let checkboxOptionParam = new CheckboxOptionParam(`\${${o}}`);
      checkboxOptionParam.extra1 = this._presetManager
        .createTextInput(new TextInputParam(s.name, -1, null, 85, null, false))
        .alignRight();
      if (s.hasExtraText) {
        let textParam = new TextParam(TextParam.MODE_MULTILINE);
        textParam.textColor = this._presetWiredStyle.softTextColor;
        checkboxOptionParam.extra2 = this._presetManager.createText(`\${${o}.extra}`, textParam);
      }
      r.push(checkboxOptionParam);
      this._subVariableIds.push(s.id);
    }
    this._checkboxGroup = this._presetManager.createCheckboxGroup(r);
  }
  set mask(e) {
    for (let i = 0; i < this._checkboxGroup.numCheckboxes; i += 1) {
      let r = this._checkboxGroup.get(i);
      let a = this._subVariableIds[i];
      r.selected = (e & (1 << a)) > 0;
    }
  }
  get mask() {
    let e = 0;
    for (let i = 0; i < this._checkboxGroup.numCheckboxes; i += 1)
      if (this._checkboxGroup.get(i).selected) {
        let a = this._subVariableIds[i];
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
