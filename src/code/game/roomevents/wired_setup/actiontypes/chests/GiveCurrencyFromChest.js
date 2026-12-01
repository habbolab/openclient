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
  onEditStart(e) {
    super.onEditStart(e);
    let t = e.intParams[5] ?? 0;
    this._earningsCategoryDropdown.selectedId = t;
  }
  buildInputs(e, t, r) {
    let a = [
      new ExpandableDropdownOption(11, "${wiredfurni.params.earnings_category.11}"),
      new ExpandableDropdownOption(13, "${wiredfurni.params.earnings_category.13}"),
    ];
    this._earningsCategoryDropdown = e.createDropdown(new DropdownParam("${wiredfurni.params.earnings_category}", a));
    this._earningsCategorySection = e.createSection(
      "${wiredfurni.params.earnings_category}",
      this._earningsCategoryDropdown,
      SectionParam.COLLAPSED,
    );
    super.buildInputs(e, t, r);
  }
  finalizeBuilding(e) {
    super.finalizeBuilding(e);
    e.addElements(this._earningsCategorySection);
  }
};
