var VariableAddonImportAddon = class extends AbstractVariableAddonSharingAddon {
  static {
    __name(this, "VariableAddonImportAddon");
  }
  get code() {
    return AddonCodes.VARIABLE_ADDON_IMPORT;
  }
  get usageInfoLocalization() {
    return "${wiredfurni.params.variables.addon_import.usage_info}";
  }
};
