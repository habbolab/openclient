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
    let intParams = super.readIntParamsFromForm();
    intParams.push(this._earningsCategoryDropdown.selectedId);
    return intParams;
  }
  onEditStart(triggerable) {
    super.onEditStart(triggerable);
    let earningsCategory = triggerable.intParams[5] ?? 0;
    this._earningsCategoryDropdown.selectedId = earningsCategory;
  }
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let earningsOptions = [
      new ExpandableDropdownOption(11, "${wiredfurni.params.earnings_category.11}"),
      new ExpandableDropdownOption(13, "${wiredfurni.params.earnings_category.13}"),
    ];
    this._earningsCategoryDropdown = presetManager.createDropdown(
      new DropdownParam("${wiredfurni.params.earnings_category}", earningsOptions),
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
