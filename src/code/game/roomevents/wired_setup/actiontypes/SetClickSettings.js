var SetClickSettings = class extends DefaultActionType {
  static {
    __name(this, "SetClickSettings");
  }
  _userClickDropdown = null;
  _furniClickDropdown = null;
  get code() {
    return ActionTypeCodes.SET_CLICK_SETTINGS;
  }
  get inputMode() {
    return DefaultActionType.INPUTS_TYPE_UI_BUILDER;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let userOptions = [
      new ExpandableDropdownOption(0, "${wiredfurni.params.click_settings.user.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.click_settings.user.1}"),
      new ExpandableDropdownOption(2, "${wiredfurni.params.click_settings.user.2}"),
    ];
    this._userClickDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.click_settings.user}", userOptions),
    );
    let furniOptions = [
      new ExpandableDropdownOption(0, "${wiredfurni.params.click_settings.furni.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.click_settings.furni.1}"),
    ];
    this._furniClickDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.click_settings.furni}", furniOptions),
    );
    wiredUIBuilder.addElements(
      presetManager.createSection("${wiredfurni.params.click_settings.user}", this._userClickDropdown),
      presetManager.createSection("${wiredfurni.params.click_settings.furni}", this._furniClickDropdown),
    );
  }
  onEditStart(triggerable) {
    this._userClickDropdown.selectedId = triggerable.getInt(0);
    this._furniClickDropdown.selectedId = triggerable.getInt(1);
  }
  readIntParamsFromForm() {
    return [this._userClickDropdown.selectedId, this._furniClickDropdown.selectedId];
  }
};
