var InnerBorderFramePreset = class extends FramePreset {
  static {
    __name(this, "InnerBorderFramePreset");
  }
  constructor(roomEvents, presetManager, presetWiredStyle) {
    super(roomEvents, presetManager, presetWiredStyle);
  }
  setupPreset(presets, onClosed, holderKey, code, mouseScalingTarget = false) {
    super.setupPreset(presets, onClosed, holderKey, code, mouseScalingTarget);
  }
  createListView(presets) {
    let innerBorder = this._presetWiredStyle.createInnerBorder();
    let sectionSpacing = this._presetWiredStyle.sectionSpacing;
    let listItems = [];
    let contentItems = [];
    let hasHeader = false;
    let hasFooter = false;
    for (let i = 0; i < presets.length; i += 1) {
      let preset = presets[i];
      if (preset instanceof FooterPreset) {
        preset.splitterVisible = false;
        hasFooter = true;
        let simpleListView = this._presetManager.createSimpleListView(true, contentItems);
        simpleListView.spacing = 0;
        simpleListView.backgroundColor = this._presetWiredStyle.backgroundColor;
        let paddedContainerPreset = this._presetManager.createPaddedContainerPreset(
          simpleListView,
          9,
          8,
          9,
          8,
          innerBorder,
        );
        listItems.push(paddedContainerPreset);
      }
      if (!hasHeader || hasFooter) listItems.push(preset);
      else {
        contentItems.push(preset);
        if (contentItems.length > 1) {
          let spacer = this._presetManager.createSpacer(sectionSpacing);
          preset.blendSpacer = spacer;
          contentItems.push(spacer);
        }
        if (contentItems.length === 1 && (preset instanceof SectionPreset || preset instanceof AbstractSectionPreset)) {
          preset.splitterVisible = false;
        }
      }
      if (preset instanceof HeaderPreset) {
        this._headerPreset = preset;
        hasHeader = true;
      }
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, listItems);
    this._listViewPreset.backgroundColor = this._presetWiredStyle.frameColor;
  }
};
