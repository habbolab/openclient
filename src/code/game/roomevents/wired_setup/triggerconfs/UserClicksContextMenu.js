var UserClicksContextMenu = class extends DefaultTriggerConf {
  static {
    __name(this, "UserClicksContextMenu");
  }
  _type = 1;
  _options = null;
  _selection;
  get code() {
    return TriggerConfCodes._r5b52bd8192bb1a;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  getHeaderSourceTypeSelectorParam(e) {
    return new SourceTypeSelectorParam([0, 1], this, e.getInt(0));
  }
  get headerSourceType() {
    return this._type;
  }
  set sourceType(e) {
    this._type = e;
    this.refreshOptions(this.readStringParamFromForm());
  }
  buildInputs(e, t, r) {
    this._selection = e.createDropdown(new DropdownParam("${wiredfurni.context_menu.choose}"));
    r.addElements(e.createSection("${wiredfurni.context_menu.id}", this._selection));
  }
  onEditStart(e) {
    this._type = e.getInt(0);
    this._options = e.wiredContext._userVariableInfo;
    this.refreshOptions(e.stringParam);
  }
  refreshOptions(e) {
    let t = [new ExpandableDropdownOption(-1, "${wiredfurni.context_menu.unconfigured}")];
    let r = -1;
    if (this._options != null)
      for (let a = 0; a < this._options.ids.length; a++)
        if (this._options._r8885aa9c66cfa0[a] === (this._type === 1)) {
          t.push(new ExpandableDropdownOption(this._options.ids[a], this._options._re6c450a244fa1d[a]));
          if (this._options._re6c450a244fa1d[a] === e) {
            r = this._options.ids[a];
          }
        }
    this._selection.reinit(t, r);
  }
  readIntParamsFromForm() {
    return [this._type];
  }
  readStringParamFromForm() {
    return this._selection.selectedId === -1 ? "" : (this._selection.selected?.displayString ?? "");
  }
};
