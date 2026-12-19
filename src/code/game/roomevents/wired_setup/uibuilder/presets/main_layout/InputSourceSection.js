var InputSourceSection = class extends AbstractSectionPreset {
  static {
    __name(this, "InputSourceSection");
  }
  _control;
  _syncingSourceType = false;
  setupPreset(e, t, r = null, a = false) {
    this._control = t;
    let s = null;
    if (t.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE && !a) {
      s = new SectionParam(new SourceTypeSelectorParam(r, this));
    }
    for (let o of t.dualPickHeaderOptions) {
      s ??= new SectionParam();
      s.addHeaderOption(o);
    }
    this._syncingSourceType = true;
    try {
      this.initializeSection(e, t, s);
    } finally {
      this._syncingSourceType = false;
    }
    this._control.layoutRefreshCallback = () => this._section.refreshAlignments();
  }
  set sourceType(e) {
    if (!this._syncingSourceType) {
      this._control.changeMergedType(e | 0);
    }
  }
  syncSourceType(e, t) {
    let r = this._section.getSourceTypeSelector();
    if (r != null) {
      this._syncingSourceType = true;
      try {
        r.reinit(e, t | 0);
      } finally {
        this._syncingSourceType = false;
      }
      this._section.refreshAlignments();
    }
  }
  get control() {
    return this._control;
  }
  get baseSourceType() {
    return this._control.baseSourceType;
  }
  get id() {
    return this._control.id;
  }
  dispose() {
    if (!this.disposed) {
      this._control.layoutRefreshCallback = null;
      super.dispose();
      this._control = null;
    }
  }
};
