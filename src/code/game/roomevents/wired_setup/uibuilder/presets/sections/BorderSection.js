var BorderSection = class extends AbstractSectionPreset {
  static {
    __name(this, "BorderSection");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r = null) {
    this.initializeSection(
      e,
      this._presetManager.createPaddedContainerPreset(
        t,
        this._presetWiredStyle.paddedSectionLeft,
        this._presetWiredStyle.paddedSectionTop,
        this._presetWiredStyle.paddedSectionLeft,
        this._presetWiredStyle.paddedSectionTop,
        this._presetWiredStyle.createBorder(),
      ),
    );
  }
};
