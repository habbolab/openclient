var WiredInputSourcePicker = class WiredInputSourcePicker {
  constructor(e, t, r) {
    this._roomEvents = e;
    this._sourceType = t;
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
    let r = this.getMergedSelection(this._element);
    if (r == null) return;
    let a = this._element.getMergedType(this._id);
    let s = r[0] | 0;
    let o = r[1] | 0;
    let d = t.getSelectedSources(this._triggerable, a);
    if (a === t.FURNI_SOURCE && t.hasIndex(d, s)) {
      this._selectionCache.set(a, d[s]);
    } else {
      if (a === t.USER_SOURCE && t.hasIndex(d, o)) {
        this._selectionCache.set(a, d[o]);
      }
    }
    this._element.setMergedType(this._id, e);
    let c = e === t.FURNI_SOURCE ? s : e === t.USER_SOURCE ? o : 0;
    if (e === t.FURNI_SOURCE || e === t.USER_SOURCE) {
      let f = t.getAllowedSources(this._triggerable.inputSourcesConf, e, c);
      d = t.getSelectedSources(this._triggerable, e);
      if (f != null && f.length > 0 && t.hasIndex(d, c)) {
        let l = this._selectionCache.get(e);
        d[c] = l !== void 0 && f.includes(l) ? l : f[0];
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
  onChangeInputSource(e) {
    let t = WiredInputSourcePicker;
    if (this._triggerable == null || this._element == null) return;
    let r = this._sourceType;
    let a = this._id;
    if (r !== t.FURNI_SOURCE && r !== t.USER_SOURCE) {
      let c = this.getMergedSelection(this._element);
      if (c == null) return;
      r = this._element.getMergedType(this._id);
      if (r === t.FURNI_SOURCE) a = c[0] | 0;
      else if (r === t.USER_SOURCE) a = c[1] | 0;
      else return;
    }
    let s = t.getAllowedSources(this._triggerable.inputSourcesConf, r, a);
    let o = t.getSelectedSources(this._triggerable, r);
    if (s == null || s.length === 0 || !t.hasIndex(o, a)) return;
    let d = s.indexOf(o[a]);
    if (d === -1) {
      d = 0;
    } else {
      d = e ? (d + 1) % s.length : (d - 1 + s.length) % s.length;
    }
    o[a] = s[d];
    this.refreshContainer(this._triggerable, this._element);
  }
  refreshContainer(e, t) {
    if (e == null || t == null) return;
    if (this._triggerable !== e || this._element !== t) {
      this._triggerable = e;
      this._element = t;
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
      let p = this.getMergedSelection(t);
      let m = t.getMergedType(this._id);
      if (p != null && m === r.FURNI_SOURCE) {
        s = "furni";
        o = r.FURNI_SOURCE;
        d = p[0] | 0;
      } else {
        if (p != null && m === r.USER_SOURCE) {
          s = "users";
          o = r.USER_SOURCE;
          d = p[1] | 0;
        } else {
          c = true;
          s = r.getTypeNameForSource(m);
        }
      }
    }
    let f = r.getSelectedSources(e, o);
    if (r.hasIndex(f, d)) {
      a = f[d] | 0;
    }
    let l = r.getAllowedSources(e.inputSourcesConf, o, d);
    let b = r.getDefaultSources(e.inputSourcesConf, o);
    this._usesNonDefaultSelection = r.hasIndex(f, d) && r.hasIndex(b, d) && a !== b[d];
    this._hasMeaningfulSelection = l != null && l.length > 1;
    let _ = c ? `wiredfurni.params.sources.${s}` : `wiredfurni.params.sources.${s}.${a}`;
    let u = this._roomEvents.localization.getLocalization(_, _);
    this._stuffPickingSpecialMode = WiredInputSourcePicker.STUFF_PICKING_MODE_NONE;
    if (s === "furni") {
      let p = e.inputSourcesConf.isDualFurniPickingMode();
      let m = this.wiredCtrl.hidePickFurniInstructions;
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
      if (w !== r.STUFF_PICKING_MODE_NONE && (p || (m && v != null))) {
        this._hasMeaningfulSelection = true;
      }
      if ((p || m) && v != null) {
        u += ` [${v.length}/${e.furniLimit}]`;
      }
    }
    this._isButtonsDisabled = c;
    this._selectedText = u;
    this._disabled = t.isInputSourceDisabled(this._id, this._sourceType);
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
  getMergedSelection(e) {
    if (e == null) return null;
    let t = e.mergedSelections();
    if (!WiredInputSourcePicker.hasIndex(t, this._id)) return null;
    let r = t[this._id];
    return Array.isArray(r) && r.length >= 2 ? r : null;
  }
  static getAllowedSources(e, t, r) {
    return e == null
      ? null
      : t === this.FURNI_SOURCE && r >= 0 && r < e.amountFurniSelections
        ? e.getAllowedFurniSources(r)
        : t === this.USER_SOURCE && r >= 0 && r < e.amountUserSelections
          ? e.getAllowedUserSources(r)
          : null;
  }
  static getSelectedSources(e, t) {
    return e == null
      ? null
      : t === this.FURNI_SOURCE
        ? e.furniSourceTypes
        : t === this.USER_SOURCE
          ? e.userSourceTypes
          : null;
  }
  static getDefaultSources(e, t) {
    return e == null
      ? null
      : t === this.FURNI_SOURCE
        ? e.defaultFurniSources
        : t === this.USER_SOURCE
          ? e.defaultUserSources
          : null;
  }
  get wiredCtrl() {
    return this._roomEvents.wiredCtrl;
  }
};
