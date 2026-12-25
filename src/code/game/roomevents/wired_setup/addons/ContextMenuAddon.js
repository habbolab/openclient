var ContextMenuAddon = class extends DefaultAddonType {
  static {
    __name(this, "ContextMenuAddon");
  }
  _editing = null;
  _type = 1;
  _menuIdInput;
  _buttonText;
  _visible;
  _enabled;
  _restrictionsPreset;
  get code() {
    return AddonCodes.CONTEXT_MENU;
  }
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get widthModifier() {
    return 1.2;
  }
  get allowScrolling() {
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
    if (this._editing != null) {
      this.restrictAllowedUserSources();
      this._restrictionsPreset.updateSectionVisibility(this._type === 1);
      for (let i = 0; i < 12; i++) this.roomEventsCtrl.updateSourceContainer(WiredInputSourcePicker.MERGED_SOURCE, i);
      this.roomEventsCtrl.resizeFrame();
    }
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    this._menuIdInput = presetManager.createTextInput(new TextInputParam("", 32, null, -1, "a-zA-Z_0-9 "));
    this._menuIdInput.addListener(this.onMenuIdChanged.bind(this));
    this._buttonText = presetManager.createTextInput(
      new TextInputParam("", 100, null, -1, null, true, "${wiredfurni.context_menu.text.tooltip}"),
    );
    this._visible = presetManager.createVariablePredicateListPreset(
      0,
      "${wiredfurni.context_menu.visibility}",
      "${wiredfurni.context_menu.conditions.always_visible}",
    );
    this._enabled = presetManager.createVariablePredicateListPreset(
      2,
      "${wiredfurni.context_menu.enabled}",
      "${wiredfurni.context_menu.conditions.always_enabled}",
    );
    this._restrictionsPreset = presetManager.createContextMenuRestrictionsPreset();
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.context_menu.id}", this._menuIdInput),
      presetManager.createSection("${wiredfurni.context_menu.text}", this._buttonText),
      this._restrictionsPreset,
      this._visible,
      this._enabled,
    );
  }
  onEditStart(editing) {
    this._editing = editing;
    this._type = editing.getInt(0);
    this._menuIdInput.text = editing.getString(0);
    this._buttonText.text = editing.getString(1);
    this._visible.initialize(editing);
    this._enabled.initialize(editing);
    this._restrictionsPreset.initialize(editing);
    this.restrictAllowedUserSources();
  }
  restrictAllowedUserSources() {
    if (this._editing != null) {
      this._visible.updateTargets(this.mergedSourceOptions(0));
      this._enabled.updateTargets(this.mergedSourceOptions(0));
      for (let i = 0; i < 12; i++) {
        let allowedUserSources = this._editing.inputSourcesConf.getAllowedUserSources(i);
        allowedUserSources.length = 0;
        allowedUserSources.push(0);
        if (this._type === 1) {
          allowedUserSources.push(11);
        } else {
          this._editing.userSourceTypes[i] = 0;
        }
      }
    }
  }
  onEditEnd() {
    this._visible.close();
    this._enabled.close();
    this._editing = null;
  }
  readIntParamsFromForm() {
    let intParams = [this._type];
    for (let i = 0; i < VariablePredicateListPreset.MAX_CONDITION_COUNT; i++)
      intParams.push(...this._visible.condition(i).intParams, ...this._enabled.condition(i).intParams);
    return intParams.concat(this._restrictionsPreset.intParams);
  }
  readVariableIdsFromForm() {
    let variableIds = [];
    for (let i = 0; i < VariablePredicateListPreset.MAX_CONDITION_COUNT; i++)
      variableIds.push(...this._visible.condition(i).variableIds, ...this._enabled.condition(i).variableIds);
    return variableIds;
  }
  onMenuIdChanged(text) {
    let menuId = text.split(" ").join("_").toLowerCase();
    if (this._menuIdInput.text !== menuId) {
      this._menuIdInput.text = menuId;
    }
  }
  readStringParamFromForm() {
    return this._menuIdInput.text + "	" + this._buttonText.text;
  }
  validate() {
    return this._menuIdInput.text.length > 0 && !/^\w{1,32}$/.test(this._menuIdInput.text)
      ? this.loc("wiredfurni.error.context_menu.invalid_id")
      : (this._menuIdInput.text.length > 0 && this._buttonText.text.replace(/^\s+|\s+$/g, "").length === 0) ||
          this._buttonText.text.length > 100 ||
          /[\t\r\n]/.test(this._buttonText.text)
        ? this.loc("wiredfurni.error.context_menu.invalid_text")
        : this._visible.validationError || this._enabled.validationError;
  }
  mergedSelections() {
    let selections = [];
    for (let i = 0; i < 12; i++) selections.push([i, i]);
    return selections;
  }
  hasCustomTypePicker(selectionIndex) {
    return true;
  }
  mergedSourceOptions(selectionIndex) {
    return this._type === 1 ? [-10, 1] : [-10, 0, 1];
  }
  predicate(index) {
    return (index % 4 < 2 ? this._visible : this._enabled).condition(Math.trunc(index / 4));
  }
  getMergedType(index) {
    return index % 2 === 0 ? this.predicate(index).target : this.predicate(index).reference.target;
  }
  setMergedType(index, type) {
    if (index % 2 === 0) {
      this.predicate(index).syncClaimedSourceType(type);
    } else {
      this.predicate(index).reference.target = type;
    }
  }
  isInputSourceDisabled(index, sourceType) {
    return !this.predicate(index).enabled || (index % 2 === 1 && !this.predicate(index).isMatchMode);
  }
};
