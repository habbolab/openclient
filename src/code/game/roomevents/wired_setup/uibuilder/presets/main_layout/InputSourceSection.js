var InputSourceSection = class extends AbstractSectionPreset {
  static {
    __name(this, "InputSourceSection");
  }
  _control;
  _syncingSourceType = false;
  setupPreset(title, control, sourceOptions = null, hasCustomTypePicker = false) {
    this._control = control;
    let sectionParam = null;
    if (control.baseSourceType === WiredInputSourcePicker.MERGED_SOURCE && !hasCustomTypePicker) {
      sectionParam = new SectionParam(new SourceTypeSelectorParam(sourceOptions, this));
    }
    for (let headerOption of control.dualPickHeaderOptions) {
      sectionParam ??= new SectionParam();
      sectionParam.addHeaderOption(headerOption);
    }
    this._syncingSourceType = true;
    try {
      this.initializeSection(title, control, sectionParam);
    } finally {
      this._syncingSourceType = false;
    }
    this._control.layoutRefreshCallback = () => this._section.refreshAlignments();
  }
  set sourceType(sourceType) {
    if (!this._syncingSourceType) {
      this._control.changeMergedType(sourceType | 0);
    }
  }
  syncSourceType(sourceOptions, mergedType) {
    let sourceTypeSelector = this._section.getSourceTypeSelector();
    if (sourceTypeSelector != null) {
      this._syncingSourceType = true;
      try {
        sourceTypeSelector.reinit(sourceOptions, mergedType | 0);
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
