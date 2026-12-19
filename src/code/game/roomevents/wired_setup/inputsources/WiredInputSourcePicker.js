var WiredInputSourcePicker = class WiredInputSourcePicker {
  constructor(e, t, r) {
    this._roomEvents = e;
    this._sourceType = t;
    this._id = r;
    if (this._sourceType === WiredInputSourcePicker.MERGED_SOURCE) {
      this._r2f0e34c96cdd69 = new Map();
    }
  }
  static {
    __name(this, "WiredInputSourcePicker");
  }
  static FURNI_SOURCE = 0;
  static USER_SOURCE = 1;
  static MERGED_SOURCE = 2;
  static _rec5f8fad947a38 = 0;
  static STUFF_PICKING_MODE_1 = 1;
  static STUFF_PICKING_MODE_2 = 2;
  _disposed = false;
  _re5a31217ba8024 = null;
  _element = null;
  _r2f0e34c96cdd69 = null;
  _r3bdb5fe12aa33c = "";
  _r3d0ea19e72de39 = WiredInputSourcePicker._rec5f8fad947a38;
  _r82197236ac1ce6 = false;
  _disabled = false;
  _rbd415165939f41 = false;
  _rda11c6981b0379 = false;
  get disposed() {
    return this._disposed;
  }
  get sourceType() {
    return this._sourceType;
  }
  set sourceType(e) {
    e |= 0;
    let t = WiredInputSourcePicker;
    if (this._sourceType !== t.MERGED_SOURCE || this._re5a31217ba8024 == null || this._element == null) return;
    let r = this._r1ec55f1c1e795a(this._element);
    if (r == null) return;
    let a = this._element.getMergedType(this._id);
    let s = r[0] | 0;
    let o = r[1] | 0;
    let d = t._r7ff39b52a79213(this._re5a31217ba8024, a);
    if (a === t.FURNI_SOURCE && t._ra2982ade9987e5(d, s)) {
      this._r2f0e34c96cdd69.set(a, d[s]);
    } else {
      if (a === t.USER_SOURCE && t._ra2982ade9987e5(d, o)) {
        this._r2f0e34c96cdd69.set(a, d[o]);
      }
    }
    this._element.setMergedType(this._id, e);
    let c = e === t.FURNI_SOURCE ? s : e === t.USER_SOURCE ? o : 0;
    if (e === t.FURNI_SOURCE || e === t.USER_SOURCE) {
      let f = t._recb7370f665d33(this._re5a31217ba8024.inputSourcesConf, e, c);
      d = t._r7ff39b52a79213(this._re5a31217ba8024, e);
      if (f != null && f.length > 0 && t._ra2982ade9987e5(d, c)) {
        let l = this._r2f0e34c96cdd69.get(e);
        d[c] = l !== void 0 && f.includes(l) ? l : f[0];
      }
    }
    this.refreshContainer(this._re5a31217ba8024, this._element);
  }
  get id() {
    return this._id;
  }
  get selectedText() {
    return this._r3bdb5fe12aa33c;
  }
  get isButtonsDisabled() {
    return this._r82197236ac1ce6;
  }
  get stuffPickingSpecialMode() {
    return this._r3d0ea19e72de39;
  }
  get disabled() {
    return this._disabled;
  }
  onChangeInputSource(e) {
    let t = WiredInputSourcePicker;
    if (this._re5a31217ba8024 == null || this._element == null) return;
    let r = this._sourceType;
    let a = this._id;
    if (r !== t.FURNI_SOURCE && r !== t.USER_SOURCE) {
      let c = this._r1ec55f1c1e795a(this._element);
      if (c == null) return;
      r = this._element.getMergedType(this._id);
      if (r === t.FURNI_SOURCE) a = c[0] | 0;
      else if (r === t.USER_SOURCE) a = c[1] | 0;
      else return;
    }
    let s = t._recb7370f665d33(this._re5a31217ba8024.inputSourcesConf, r, a);
    let o = t._r7ff39b52a79213(this._re5a31217ba8024, r);
    if (s == null || s.length === 0 || !t._ra2982ade9987e5(o, a)) return;
    let d = s.indexOf(o[a]);
    if (d === -1) {
      d = 0;
    } else {
      d = e ? (d + 1) % s.length : (d - 1 + s.length) % s.length;
    }
    o[a] = s[d];
    this.refreshContainer(this._re5a31217ba8024, this._element);
  }
  refreshContainer(e, t) {
    if (e == null || t == null) return;
    if (this._re5a31217ba8024 !== e || this._element !== t) {
      this._re5a31217ba8024 = e;
      this._element = t;
      if (this._sourceType === WiredInputSourcePicker.MERGED_SOURCE) {
        this._r2f0e34c96cdd69 = new Map();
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
      let p = this._r1ec55f1c1e795a(t);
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
    let f = r._r7ff39b52a79213(e, o);
    if (r._ra2982ade9987e5(f, d)) {
      a = f[d] | 0;
    }
    let l = r._recb7370f665d33(e.inputSourcesConf, o, d);
    let b = r._rd8c7bd78c20631(e.inputSourcesConf, o);
    this._rbd415165939f41 = r._ra2982ade9987e5(f, d) && r._ra2982ade9987e5(b, d) && a !== b[d];
    this._rda11c6981b0379 = l != null && l.length > 1;
    let _ = c ? `wiredfurni.params.sources.${s}` : `wiredfurni.params.sources.${s}.${a}`;
    let u = this._roomEvents.localization.getLocalization(_, _);
    this._r3d0ea19e72de39 = WiredInputSourcePicker._rec5f8fad947a38;
    if (s === "furni") {
      let p = e.inputSourcesConf.isDualFurniPickingMode();
      let m = this.wiredCtrl.hidePickFurniInstructions;
      let v = null;
      let w = WiredInputSourcePicker._rec5f8fad947a38;
      if (a === InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_1 || a === InputSourcesConf.FURNI_SOURCE_SNAPSHOT) {
        v = this.wiredCtrl.getStuffIds();
        w = WiredInputSourcePicker.STUFF_PICKING_MODE_1;
      } else {
        if (a === InputSourcesConf.FURNI_SOURCE_FURNI_PICKS_2) {
          v = this.wiredCtrl.getStuffIds2();
          w = WiredInputSourcePicker.STUFF_PICKING_MODE_2;
        }
      }
      if (p && w !== WiredInputSourcePicker._rec5f8fad947a38) {
        this._r3d0ea19e72de39 = w;
      }
      if (w !== r._rec5f8fad947a38 && (p || (m && v != null))) {
        this._rda11c6981b0379 = true;
      }
      if ((p || m) && v != null) {
        u += ` [${v.length}/${e.furniLimit}]`;
      }
    }
    this._r82197236ac1ce6 = c;
    this._r3bdb5fe12aa33c = u;
    this._disabled = t.isInputSourceDisabled(this._id, this._sourceType);
  }
  dispose() {
    if (!this._disposed) {
      this._roomEvents = null;
      this._re5a31217ba8024 = null;
      this._element = null;
      this._r2f0e34c96cdd69 = null;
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
    return this._rbd415165939f41;
  }
  get hasMeaningfulSelection() {
    return this._rda11c6981b0379;
  }
  static _ra2982ade9987e5(e, t) {
    return e != null && t >= 0 && t < e.length;
  }
  _r1ec55f1c1e795a(e) {
    if (e == null) return null;
    let t = e.mergedSelections();
    if (!WiredInputSourcePicker._ra2982ade9987e5(t, this._id)) return null;
    let r = t[this._id];
    return Array.isArray(r) && r.length >= 2 ? r : null;
  }
  static _recb7370f665d33(e, t, r) {
    return e == null
      ? null
      : t === this.FURNI_SOURCE && r >= 0 && r < e.amountFurniSelections
        ? e.getAllowedFurniSources(r)
        : t === this.USER_SOURCE && r >= 0 && r < e.amountUserSelections
          ? e.getAllowedUserSources(r)
          : null;
  }
  static _r7ff39b52a79213(e, t) {
    return e == null
      ? null
      : t === this.FURNI_SOURCE
        ? e.furniSourceTypes
        : t === this.USER_SOURCE
          ? e.userSourceTypes
          : null;
  }
  static _rd8c7bd78c20631(e, t) {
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
