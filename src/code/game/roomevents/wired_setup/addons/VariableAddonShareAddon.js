var VariableAddonShareAddon = class extends AbstractVariableAddonSharingAddon {
  static {
    __name(this, "VariableAddonShareAddon");
  }
  _synchronizeButton;
  buildInputs(presetManager, wiredStyle, wiredUIBuilder) {
    super.buildInputs(presetManager, wiredStyle, wiredUIBuilder);
    this._synchronizeButton = presetManager.createButton("${wiredfurni.params.variables.addon_share.synchronize}", () =>
      this.synchronize(),
    );
    wiredUIBuilder.addElements(
      presetManager.createPaddedContainerPreset(
        this._synchronizeButton,
        wiredStyle.sectionLeftRightMargin,
        0,
        wiredStyle.sectionLeftRightMargin,
        0,
      ),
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
