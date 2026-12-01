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
    let t = this._presetWiredStyle.createInnerBorder();
    let r = this._presetWiredStyle.sectionSpacing;
    let a = [];
    let s = [];
    let o = false;
    let d = false;
    for (let c = 0; c < e.length; c += 1) {
      let f = e[c];
      if (f instanceof FooterPreset) {
        f.splitterVisible = false;
        d = true;
        let l = this._presetManager.createSimpleListView(true, s);
        l.spacing = 0;
        l.backgroundColor = this._presetWiredStyle.backgroundColor;
        let b = this._presetManager.createPaddedContainerPreset(l, 9, 8, 9, 8, t);
        a.push(b);
      }
      if (!o || d) a.push(f);
      else {
        s.push(f);
        if (s.length > 1) {
          let l = this._presetManager.createSpacer(r);
          f.blendSpacer = l;
          s.push(l);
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
