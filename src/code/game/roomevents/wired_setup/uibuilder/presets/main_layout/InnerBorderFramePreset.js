var InnerBorderFramePreset = class extends FramePreset {
  static {
    __name(this, "InnerBorderFramePreset");
  }
  constructor(e, t, r) {
    super(e, t, r);
  }
  setupPreset(e, t, r, a, s = false) {
    super.setupPreset(e, t, r, a, s);
  }
  createListView(e) {
    let innerBorder = this._presetWiredStyle.createInnerBorder();
    let sectionSpacing = this._presetWiredStyle.sectionSpacing;
    let a = [];
    let s = [];
    let o = false;
    let d = false;
    for (let i = 0; i < e.length; i += 1) {
      let f = e[i];
      if (f instanceof FooterPreset) {
        f.splitterVisible = false;
        d = true;
        let simpleListView = this._presetManager.createSimpleListView(true, s);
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
        a.push(paddedContainerPreset);
      }
      if (!o || d) a.push(f);
      else {
        s.push(f);
        if (s.length > 1) {
          let spacer = this._presetManager.createSpacer(sectionSpacing);
          f.blendSpacer = spacer;
          s.push(spacer);
        }
        if (s.length === 1 && (f instanceof SectionPreset || f instanceof AbstractSectionPreset)) {
          f.splitterVisible = false;
        }
      }
      if (f instanceof HeaderPreset) {
        this._headerPreset = f;
        o = true;
      }
    }
    this._listViewPreset = this._presetManager.createSimpleListView(true, a);
    this._listViewPreset.backgroundColor = this._presetWiredStyle.frameColor;
  }
};
