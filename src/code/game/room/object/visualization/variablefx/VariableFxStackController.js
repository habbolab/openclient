var VariableFxStackController = class {
  static {
    __name(this, "VariableFxStackController");
  }
  _lastStatusDataUpdateId = -1;
  _lastManagerUpdateId = -1;
  reconcile(e, t, r, a, s, o, d) {
    let c = e == null ? -1 : e.updateId;
    let f = t == null ? -1 : t.updateId;
    let l = false;
    if (s == null || (c === this._lastStatusDataUpdateId && f === this._lastManagerUpdateId)) return false;
    let b = new HabboMap();
    if (e != null && t != null)
      for (let _ = 0; _ < e.statusesByConfig.length; _++) {
        let u = Number(e.statusesByConfig.getKey(_)) | 0;
        let p = t.getConfig(u);
        let m = e.statusesByConfig.getWithIndex(_);
        for (let v = 0; v < m.length; v++) {
          let w = m.getKey(v);
          let I = m.getWithIndex(v);
          let C = this.getVariableFxAddition(s, u, w);
          if (C == null) {
            C = new VariableFxStackAddition(u, w, t, r, a);
            l = true;
          }
          s.add(C, o, I.createdAt, u, w, p == null ? 0 : p.stackOrder);
          if (C.show(I, d)) {
            l = true;
          }
          this.markSeen(b, u, w);
        }
      }
    for (let _ of this.getVariableFxAdditions(s))
      if (!this.hasSeen(b, _.configId, _.variableId)) {
        if (_.hide(d)) {
          l = true;
        }
      }
    this.disposeSeenMap(b);
    this._lastStatusDataUpdateId = c;
    this._lastManagerUpdateId = f;
    return l;
  }
  getVariableFxAddition(e, t, r) {
    for (let a of this.getVariableFxAdditions(e)) if (a.configId === t && a.variableId === r) return a;
    return null;
  }
  getVariableFxAdditions(e) {
    let t = [];
    for (let r of e.getAdditions())
      if (r instanceof VariableFxStackAddition) {
        t.push(r);
      }
    return t;
  }
  markSeen(e, t, r) {
    let a = e.getValue(t);
    if (a == null) {
      a = new HabboMap();
      e.add(t, a);
    }
    if (!a.hasKey(r)) {
      a.add(r, true);
    }
  }
  hasSeen(e, t, r) {
    let a = e.getValue(t);
    return a != null && a.hasKey(r);
  }
  disposeSeenMap(e) {
    for (let t of e.getValues()) t.dispose();
    e.dispose();
  }
};
