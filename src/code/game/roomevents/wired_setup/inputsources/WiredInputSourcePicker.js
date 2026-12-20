var WiredInputSourcePicker = class WiredInputSourcePicker {
  constructor(roomEvents, sourceType, r) {
    this._roomEvents = roomEvents;
    this._sourceType = sourceType;
    this._id = r;
    if (this._sourceType === WiredInputSourcePicker.MERGED_SOURCE) {
      this._selectionCache = new Map();
    }
  }
  static {
    __name(this, "WiredInputSourcePicker");
  }
  static FURNI_SOURCE = 0;
  static USER_SOURCE = 1;
  static MERGED_SOURCE = 2;
  static STUFF_PICKING_MODE_NONE = 0;
  static STUFF_PICKING_MODE_1 = 1;
  static STUFF_PICKING_MODE_2 = 2;
  _disposed = false;
  _triggerable = null;
  _element = null;
  _selectionCache = null;
  _selectedText = "";
  _stuffPickingSpecialMode = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
  _isButtonsDisabled = false;
  _disabled = false;
  _usesNonDefaultSelection = false;
  _hasMeaningfulSelection = false;
  get disposed() {
    return this._disposed;
  }
  get sourceType() {
    return this._sourceType;
  }
  set sourceType(e) {
    e |= 0;
    let t = WiredInputSourcePicker;
    if (this._sourceType !== t.MERGED_SOURCE || this._triggerable == null || this._element == null) return;
    let mergedSelection = this.getMergedSelection(this._element);
    if (mergedSelection == null) return;
    let mergedType = this._element.getMergedType(this._id);
    let s = mergedSelection[0] | 0;
    let o = mergedSelection[1] | 0;
    let d = t.getSelectedSources(this._triggerable, mergedType);
    if (mergedType === t.FURNI_SOURCE && t.hasIndex(d, s)) {
      this._selectionCache.set(mergedType, d[s]);
    } else {
      if (mergedType === t.USER_SOURCE && t.hasIndex(d, o)) {
        this._selectionCache.set(mergedType, d[o]);
      }
    }
    this._element.setMergedType(this._id, e);
    let c = e === t.FURNI_SOURCE ? s : e === t.USER_SOURCE ? o : 0;
    if (e === t.FURNI_SOURCE || e === t.USER_SOURCE) {
      let allowedSources = t.getAllowedSources(this._triggerable.inputSourcesConf, e, c);
      d = t.getSelectedSources(this._triggerable, e);
      if (allowedSources != null && allowedSources.length > 0 && t.hasIndex(d, c)) {
        let l = this._selectionCache.get(e);
        d[c] = l !== void 0 && allowedSources.includes(l) ? l : allowedSources[0];
      }
    }
    this.refreshContainer(this._triggerable, this._element);
  }
  get id() {
    return this._id;
  }
  get selectedText() {
    return this._selectedText;
  }
  get isButtonsDisabled() {
    return this._isButtonsDisabled;
  }
  get stuffPickingSpecialMode() {
    return this._stuffPickingSpecialMode;
  }
  get disabled() {
    return this._disabled;
  }
  onChangeInputSource(event) {
    let t = WiredInputSourcePicker;
    if (this._triggerable == null || this._element == null) return;
    let r = this._sourceType;
    let a = this._id;
    if (r !== t.FURNI_SOURCE && r !== t.USER_SOURCE) {
      let mergedSelection = this.getMergedSelection(this._element);
      if (mergedSelection == null) return;
      r = this._element.getMergedType(this._id);
      if (r === t.FURNI_SOURCE) a = mergedSelection[0] | 0;
      else if (r === t.USER_SOURCE) a = mergedSelection[1] | 0;
      else return;
    }
    let allowedSources = t.getAllowedSources(this._triggerable.inputSourcesConf, r, a);
    let selectedSources = t.getSelectedSources(this._triggerable, r);
    if (allowedSources == null || allowedSources.length === 0 || !t.hasIndex(selectedSources, a)) return;
    let d = allowedSources.indexOf(selectedSources[a]);
    if (d === -1) {
      d = 0;
    } else {
      d = event ? (d + 1) % allowedSources.length : (d - 1 + allowedSources.length) % allowedSources.length;
    }
    selectedSources[a] = allowedSources[d];
    this.refreshContainer(this._triggerable, this._element);
  }
  refreshContainer(triggerable, element) {
    if (triggerable == null || element == null) return;
    if (this._triggerable !== triggerable || this._element !== element) {
      this._triggerable = triggerable;
      this._element = element;
      if (this._sourceType === WiredInputSourcePicker.MERGED_SOURCE) {
        this._selectionCache = new Map();
      }
    }
    let r = WiredInputSourcePicker;
    let a = 0;
    let s = "";
    let o = -1;
    let d = -1;
    let c = false;
    if (this._sourceType === r.FURNI_SOURCE) {
      s = "furni";
      o = r.FURNI_SOURCE;
      d = this._id;
    } else if (this._sourceType === r.USER_SOURCE) {
      s = "users";
      o = r.USER_SOURCE;
      d = this._id;
    } else {
      let mergedSelection = this.getMergedSelection(element);
      let mergedType = element.getMergedType(this._id);
      if (mergedSelection != null && mergedType === r.FURNI_SOURCE) {
        s = "furni";
        o = r.FURNI_SOURCE;
        d = mergedSelection[0] | 0;
      } else {
        if (mergedSelection != null && mergedType === r.USER_SOURCE) {
          s = "users";
          o = r.USER_SOURCE;
          d = mergedSelection[1] | 0;
        } else {
          c = true;
          s = r.getTypeNameForSource(mergedType);
        }
      }
    }
    let selectedSources = r.getSelectedSources(triggerable, o);
    if (r.hasIndex(selectedSources, d)) {
      a = selectedSources[d] | 0;
    }
    let allowedSources = r.getAllowedSources(triggerable.inputSourcesConf, o, d);
    let defaultSources = r.getDefaultSources(triggerable.inputSourcesConf, o);
    this._usesNonDefaultSelection =
      r.hasIndex(selectedSources, d) && r.hasIndex(defaultSources, d) && a !== defaultSources[d];
    this._hasMeaningfulSelection = allowedSources != null && allowedSources.length > 1;
    let _ = c ? `wiredfurni.params.sources.${s}` : `wiredfurni.params.sources.${s}.${a}`;
    let u = this._roomEvents.localization.getLocalization(_, _);
    this._stuffPickingSpecialMode = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
    if (s === "furni") {
      let p = triggerable.inputSourcesConf.isDualFurniPickingMode();
      let hidePickFurniInstructions = this.wiredCtrl.hidePickFurniInstructions;
      let v = null;
      let w = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
      if (a === InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1 || a === InputSourcesConf.FURNI_SOURCE_SNAPSHOT) {
        v = this.wiredCtrl.getStuffIds();
        w = WiredInputSourcePicker.STUFF_PICKING_MODE_1;
      } else {
        if (a === InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) {
          v = this.wiredCtrl.getStuffIds2();
          w = WiredInputSourcePicker.STUFF_PICKING_MODE_2;
        }
      }
      if (p && w !== WiredInputSourcePicker.STUFF_PICKING_MODE_NONE) {
        this._stuffPickingSpecialMode = w;
      }
      if (w !== r.STUFF_PICKING_MODE_NONE && (p || (hidePickFurniInstructions && v != null))) {
        this._hasMeaningfulSelection = true;
      }
      if ((p || hidePickFurniInstructions) && v != null) {
        u += ` [${v.length}/${triggerable.furniLimit}]`;
      }
    }
    this._isButtonsDisabled = c;
    this._selectedText = u;
    this._disabled = element.isInputSourceDisabled(this._id, this._sourceType);
  }
  dispose() {
    if (!this._disposed) {
      this._roomEvents = null;
      this._triggerable = null;
      this._element = null;
      this._selectionCache = null;
      this._disposed = true;
    }
  }
  static getTypeNameForSource(e) {
    return e === WiredInputSourcePicker.FURNI_SOURCE
      ? "furni"
      : e === WiredInputSourcePicker.USER_SOURCE
        ? "users"
        : e === VariableExtraSourceTypes.CONTEXT_SOURCE
          ? "context"
          : e === VariableExtraSourceTypes.GLOBAL_SOURCE
            ? "global"
            : "";
  }
  static getColorForSourceType(e) {
    e |= 0;
    return e === this.USER_SOURCE
      ? 2526761
      : e === this.FURNI_SOURCE
        ? 12228630
        : e === VariableExtraSourceTypes.CONTEXT_SOURCE
          ? 11558430
          : 1934221;
  }
  get usesNonDefaultSelection() {
    return this._usesNonDefaultSelection;
  }
  get hasMeaningfulSelection() {
    return this._hasMeaningfulSelection;
  }
  static hasIndex(e, t) {
    return e != null && t >= 0 && t < e.length;
  }
  getMergedSelection(defaultElement) {
    if (defaultElement == null) return null;
    let t = defaultElement.mergedSelections();
    if (!WiredInputSourcePicker.hasIndex(t, this._id)) return null;
    let r = t[this._id];
    return Array.isArray(r) && r.length >= 2 ? r : null;
  }
  static getAllowedSources(inputSourcesConf, t, r) {
    return inputSourcesConf == null
      ? null
      : t === this.FURNI_SOURCE && r >= 0 && r < inputSourcesConf.amountFurniSelections
        ? inputSourcesConf.getAllowedFurniSources(r)
        : t === this.USER_SOURCE && r >= 0 && r < inputSourcesConf.amountUserSelections
          ? inputSourcesConf.getAllowedUserSources(r)
          : null;
  }
  static getSelectedSources(triggerable, t) {
    return triggerable == null
      ? null
      : t === this.FURNI_SOURCE
        ? triggerable.furniSourceTypes
        : t === this.USER_SOURCE
          ? triggerable.userSourceTypes
          : null;
  }
  static getDefaultSources(inputSourcesConf, t) {
    return inputSourcesConf == null
      ? null
      : t === this.FURNI_SOURCE
        ? inputSourcesConf.defaultFurniSources
        : t === this.USER_SOURCE
          ? inputSourcesConf.defaultUserSources
          : null;
  }
  get wiredCtrl() {
    return this._roomEvents.wiredCtrl;
  }
};
