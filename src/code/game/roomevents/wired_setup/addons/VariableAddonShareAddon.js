var VariableAddonShareAddon = class extends AbstractVariableAddonSharingAddon {
  static {
    __name(this, "VariableAddonShareAddon");
  }
  _synchronizeButton;
  buildInputs(e, t, r) {
    super.buildInputs(e, t, r);
    this._synchronizeButton = e.createButton("${wiredfurni.params.variables.addon_share.synchronize}", () =>
      this.synchronize(),
    );
    r.addElements(
      e.createPaddedContainerPreset(this._synchronizeButton, t.sectionLeftRightMargin, 0, t.sectionLeftRightMargin, 0),
    );
  }
  onEditInitialized() {
    this._synchronizeButton.disabled = !this.roomEvents.wiredMenu.hasWritePermission;
  }
  synchronize() {
    this.roomEvents.send(new SynchronizeSharedAddonsMessageComposer(this.roomEventsCtrl.getCurrentWiredId()));
  }
  get code() {
    return AddonCodes.VARIABLE_ADDON_SHARE;
  }
  get usageInfoLocalization() {
    return "${wiredfurni.params.variables.addon_share.usage_info}";
  }
};
