var AvatarActionManager = class {
  static {
    __name(this, "AvatarActionManager");
  }
  _assets;
  _actions = new Map();
  _defaultAction = null;
  _defaultLayActionDefinition = null;
  constructor(e, t) {
    this._assets = e;
    this.updateActions(t);
  }
  updateActions(e) {
    let t = getXmlChildren(e, "action");
    for (let r of t) {
      let a = getXmlAttribute(r, "state");
      if (a !== "") {
        this._actions.set(a, new AvatarActionDefinition(r));
      }
    }
    this.parseActionOffsets();
  }
  parseActionOffsets() {
    for (let e of this._actions.values()) {
      let t = e.state;
      if (!this._assets.hasAsset(`action_offset_${t}`)) continue;
      let r = this._assets.getAssetByName(`action_offset_${t}`)?.content;
      if (r != null)
        for (let a of getXmlChildren(r, "offset")) {
          let s = getXmlAttribute(a, "size");
          let o = getXmlIntAttribute(a, "direction");
          let d = getXmlIntAttribute(a, "x");
          let c = getXmlIntAttribute(a, "y");
          let f = Number.parseFloat(getXmlAttribute(a, "z", "0"));
          e.setOffsets(s, o, [d, c, Number.isNaN(f) ? 0 : f]);
        }
    }
  }
  getActionDefinition(e) {
    for (let t of this._actions.values()) if (t.id === e) return t;
    return null;
  }
  getActionDefinitionWithState(e) {
    return this._actions.get(e) ?? null;
  }
  getDefaultAction() {
    if (this._defaultAction != null) return this._defaultAction;
    for (let e of this._actions.values())
      if (e.isDefault) {
        this._defaultAction = e;
        return e;
      }
    return null;
  }
  getDefaultLayAction() {
    if (this._defaultLayActionDefinition != null) return this._defaultLayActionDefinition;
    let e = this.getDefaultAction();
    return e == null
      ? null
      : ((this._defaultLayActionDefinition = e.copy()),
        this._defaultLayActionDefinition.setGeometryType("swhorizontal"),
        this._defaultLayActionDefinition.setState("lay"),
        this._defaultLayActionDefinition.setAssetPartDefinition("lay"),
        this._defaultLayActionDefinition);
  }
  getCanvasOffsets(e, t, r) {
    let a = null;
    for (let s of e) {
      let o = this._actions.get(s.actionType);
      if (o?.getOffsets(t, r) != null) {
        a = o.getOffsets(t, r);
      }
    }
    return a;
  }
  sortActions(e) {
    let t = this.filterActions(e);
    let r = [];
    for (let a of t) {
      let s = this._actions.get(a.actionType);
      if (s != null) {
        a.definition = s;
        r.push(a);
      }
    }
    r.sort((a, s) => {
      let o = a.definition?.precedence ?? 0;
      let d = s.definition?.precedence ?? 0;
      return o < d ? 1 : o > d ? -1 : 0;
    });
    return r;
  }
  filterActions(e) {
    let t = [];
    let r = [];
    for (let a of e) {
      let s = this._actions.get(a.actionType);
      if (s != null) {
        r = r.concat(s.getPrevents(a.actionParameter));
      }
    }
    for (let a of e) {
      let s = a.actionType;
      if (a.actionType === "fx") {
        s += `.${a.actionParameter}`;
      }
      if (!r.includes(s)) {
        t.push(a);
      }
    }
    return t;
  }
};
