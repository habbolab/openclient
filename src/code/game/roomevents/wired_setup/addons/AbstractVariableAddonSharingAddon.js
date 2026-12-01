var AbstractVariableAddonSharingAddon = class extends DefaultAddonType {
  static {
    __name(this, "AbstractVariableAddonSharingAddon");
  }
  _categories;
  get inputMode() {
    return DefaultElement.INPUTS_TYPE_UI_BUILDER;
  }
  get usageInfoLocalization() {
    return null;
  }
  buildInputs(e, t, r) {
    let a = e.createUsageInfoSection(this.usageInfoLocalization);
    this._categories = e.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.variables.addon_sharing.text_connectors}", 0),
      new CheckboxOptionParam("${wiredfurni.params.variables.addon_sharing.subvariable_creators}", 1),
      new CheckboxOptionParam("${wiredfurni.params.variables.addon_sharing.variable_fx}", 2),
    ]);
    r.addElements(a, e.createSection("${wiredfurni.params.variables.addon_sharing.categories}", this._categories));
  }
  onEditStart(e) {
    for (let t = 0; t < 3; t++) this._categories.get(t).selected = e.getBoolean(t);
  }
  readIntParamsFromForm() {
    return [0, 1, 2].map((e) => (this._categories.get(e).selected ? 1 : 0));
  }
};
