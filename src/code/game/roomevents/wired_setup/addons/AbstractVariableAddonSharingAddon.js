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
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    let usageInfoSection = presetManager.createUsageInfoSection(this.usageInfoLocalization);
    this._categories = presetManager.createCheckboxGroup([
      new CheckboxOptionParam("${wiredfurni.params.variables.addon_sharing.text_connectors}", 0),
      new CheckboxOptionParam("${wiredfurni.params.variables.addon_sharing.subvariable_creators}", 1),
      new CheckboxOptionParam("${wiredfurni.params.variables.addon_sharing.variable_fx}", 2),
    ]);
    wiredUIBuilder.addElements(
      usageInfoSection,
      presetManager.createSection("${wiredfurni.params.variables.addon_sharing.categories}", this._categories),
    );
  }
  onEditStart(triggerable) {
    for (let i = 0; i < 3; i++) this._categories.get(i).selected = triggerable.getBoolean(i);
  }
  readIntParamsFromForm() {
    return [0, 1, 2].map((categoryIndex) => (this._categories.get(categoryIndex).selected ? 1 : 0));
  }
};
