var AvatarActionManager = class {
  static {
    __name(this, "AvatarActionManager");
  }
  _assets;
  _actions = new Map();
  _defaultAction = null;
  _defaultLayActionDefinition = null;
  constructor(assets, t) {
    this._assets = assets;
    this.updateActions(t);
  }
  updateActions(e) {
    let xmlChildren = getXmlChildren(e, "action");
    for (let r of xmlChildren) {
      let xmlAttribute = getXmlAttribute(r, "state");
      if (xmlAttribute !== "") {
        this._actions.set(xmlAttribute, new AvatarActionDefinition(r));
      }
    }
    this.parseActionOffsets();
  }
  parseActionOffsets() {
    for (let e of this._actions.values()) {
      let state = e.state;
      if (!this._assets.hasAsset(`action_offset_${state}`)) continue;
      let content = this._assets.getAssetByName(`action_offset_${state}`)?.content;
      if (content != null)
        for (let a of getXmlChildren(content, "offset")) {
          let xmlAttribute = getXmlAttribute(a, "size");
          let xmlIntAttribute = getXmlIntAttribute(a, "direction");
          let xmlIntAttribute2 = getXmlIntAttribute(a, "x");
          let xmlIntAttribute3 = getXmlIntAttribute(a, "y");
          let f = Number.parseFloat(getXmlAttribute(a, "z", "0"));
          e.setOffsets(xmlAttribute, xmlIntAttribute, [xmlIntAttribute2, xmlIntAttribute3, Number.isNaN(f) ? 0 : f]);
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
    let defaultAction = this.getDefaultAction();
    return defaultAction == null
      ? null
      : ((this._defaultLayActionDefinition = defaultAction.copy()),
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
      let precedence = a.definition?.precedence ?? 0;
      let precedence2 = s.definition?.precedence ?? 0;
      return precedence < precedence2 ? 1 : precedence > precedence2 ? -1 : 0;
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
