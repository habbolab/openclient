var SubVariableCreatorPreset = class extends WiredUIPreset {
  static {
    __name(this, "SubVariableCreatorPreset");
  }
  _checkboxGroup;
  _subVariableIds;
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(keyPrefix, subVariables) {
    this._subVariableIds = [];
    let options = [];
    for (let i = 0; i < subVariables.length; i += 1) {
      let subVariable = subVariables[i];
      let localizationKey = `${keyPrefix}${subVariable.id}`;
      let checkboxOptionParam = new CheckboxOptionParam(`\${${localizationKey}}`);
      checkboxOptionParam.extra1 = this._presetManager
        .createTextInput(new TextInputParam(subVariable.name, -1, null, 85, null, false))
        .alignRight();
      if (subVariable.hasExtraText) {
        let textParam = new TextParam(TextParam.MODE_MULTILINE);
        textParam.textColor = this._presetWiredStyle.softTextColor;
        checkboxOptionParam.extra2 = this._presetManager.createText(`\${${localizationKey}.extra}`, textParam);
      }
      options.push(checkboxOptionParam);
      this._subVariableIds.push(subVariable.id);
    }
    this._checkboxGroup = this._presetManager.createCheckboxGroup(options);
  }
  set mask(mask) {
    for (let i = 0; i < this._checkboxGroup.numCheckboxes; i += 1) {
      let checkbox = this._checkboxGroup.get(i);
      let subVariableId = this._subVariableIds[i];
      checkbox.selected = (mask & (1 << subVariableId)) > 0;
    }
  }
  get mask() {
    let mask = 0;
    for (let i = 0; i < this._checkboxGroup.numCheckboxes; i += 1)
      if (this._checkboxGroup.get(i).selected) {
        let subVariableId = this._subVariableIds[i];
        mask |= 1 << subVariableId;
      }
    return mask;
  }
  get window() {
    return this._checkboxGroup.window;
  }
  resizeToWidth(width) {
    super.resizeToWidth(width);
    this._checkboxGroup.resizeToWidth(width);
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
