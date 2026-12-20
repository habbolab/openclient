var GiveCurrencyFromChest = class extends AbstractGiveFromChest {
  static {
    __name(this, "GiveCurrencyFromChest");
  }
  _earningsCategoryDropdown = null;
  _earningsCategorySection = null;
  get code() {
    return ActionTypeCodes.GIVE_CURRENCY_FROM_CHEST;
  }
  readIntParamsFromForm() {
    let e = super.readIntParamsFromForm();
    e.push(this._earningsCategoryDropdown.selectedId);
    return e;
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let t = triggerable.intParams[5] ?? 0;
    this._earningsCategoryDropdown.selectedId = t;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let a = [
      new ExpandableDropdownOption(11, "${wiredfurni.params.earnings_category.11}"),
      new ExpandableDropdownOption(13, "${wiredfurni.params.earnings_category.13}"),
    ];
    this._earningsCategoryDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.earnings_category}", a),
    );
    this._earningsCategorySection = presetManager.createSection(
      "${wiredfurni.params.earnings_category}",
      this._earningsCategoryDropdown,
      SectionParam.COLLAPSED,
    );
    super.buildInputs(presetManager, wiredStyle, wiredUIBuilder);
  }
  finalizeBuilding(wiredUIBuilder) {
    super.finalizeBuilding(wiredUIBuilder);
    wiredUIBuilder.addElements(this._earningsCategorySection);
  }
};
