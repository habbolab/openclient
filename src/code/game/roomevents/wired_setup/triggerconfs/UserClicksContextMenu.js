var UserClicksContextMenu = class extends DefaultTriggerConf {
  static {
    __name(this, "UserClicksContextMenu");
  }
  _type = 1;
  _options = null;
  _selection;
  get code() {
    return TriggerConfCodes.USER_CLICKS_CONTEXT_MENU;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get forceHidePickFurniInstructions() {
    return true;
  }
  getHeaderSourceTypeSelectorParam(triggerable) {
    return new SourceTypeSelectorParam([0, 1], this, triggerable.getInt(0));
  }
  get headerSourceType() {
    return this._type;
  }
  set sourceType(type) {
    this._type = type;
    this.refreshOptions(this.readStringParamFromForm());
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._selection = presetManager.createDropdown(new DropdownParam("${wiredfurni.context_menu.choose}"));
    wiredUIBuilder.addElements(presetManager.createSection("${wiredfurni.context_menu.id}", this._selection));
  }
  onEditStart(event) {
    this._type = event.getInt(0);
    this._options = event.wiredContext._userVariableInfo;
    this.refreshOptions(event.stringParam);
  }
  refreshOptions(displayString) {
    let dropdownOptions = [new ExpandableDropdownOption(-1, "${wiredfurni.context_menu.unconfigured}")];
    let selectedId = -1;
    if (this._options != null)
      for (let i = 0; i < this._options.ids.length; i++)
        if (this._options.isUserContextList[i] === (this._type === 1)) {
          dropdownOptions.push(new ExpandableDropdownOption(this._options.ids[i], this._options.displayNames[i]));
          if (this._options.displayNames[i] === displayString) {
            selectedId = this._options.ids[i];
          }
        }
    this._selection.reinit(dropdownOptions, selectedId);
  }
  readIntParamsFromForm() {
    return [this._type];
  }
  readStringParamFromForm() {
    return this._selection.selectedId === -1 ? "" : (this._selection.selected?.displayString ?? "");
  }
};
