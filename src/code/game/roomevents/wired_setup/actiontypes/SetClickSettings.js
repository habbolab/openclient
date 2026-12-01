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
  buildInputs(e, t, r) {
    let a = [
      new ExpandableDropdownOption(0, "${wiredfurni.params.click_settings.user.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.click_settings.user.1}"),
      new ExpandableDropdownOption(2, "${wiredfurni.params.click_settings.user.2}"),
    ];
    this._userClickDropdown = e.createDropdown(new DropdownParam("${wiredfurni.params.click_settings.user}", a));
    let s = [
      new ExpandableDropdownOption(0, "${wiredfurni.params.click_settings.furni.0}"),
      new ExpandableDropdownOption(1, "${wiredfurni.params.click_settings.furni.1}"),
    ];
    this._furniClickDropdown = e.createDropdown(new DropdownParam("${wiredfurni.params.click_settings.furni}", s));
    r.addElements(
      e.createSection("${wiredfurni.params.click_settings.user}", this._userClickDropdown),
      e.createSection("${wiredfurni.params.click_settings.furni}", this._furniClickDropdown),
    );
  }
  onEditStart(e) {
    this._userClickDropdown.selectedId = e.getInt(0);
    this._furniClickDropdown.selectedId = e.getInt(1);
  }
  readIntParamsFromForm() {
    return [this._userClickDropdown.selectedId, this._furniClickDropdown.selectedId];
  }
};
