var BorderSection = class extends AbstractSectionPreset {
  static {
    __name(this, "BorderSection");
  }
  constructor(userDefinedRoomEvents, presetManager, wiredStyle) {
    super(userDefinedRoomEvents, presetManager, wiredStyle);
  }
  setupPreset(title, content, sectionParam = null) {
    this.initializeSection(
      title,
      this._presetManager.createPaddedContainerPreset(
        content,
        this._presetWiredStyle.paddedSectionLeft,
        this._presetWiredStyle.paddedSectionTop,
        this._presetWiredStyle.paddedSectionLeft,
        this._presetWiredStyle.paddedSectionTop,
        this._presetWiredStyle.createBorder(),
      ),
    );
  }
};
