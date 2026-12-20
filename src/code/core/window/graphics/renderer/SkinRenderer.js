var SkinRenderer = class {
  static {
    __name(this, "SkinRenderer");
  }
  static ETCHING_POSITION = new Map([
    [TextStyle.TOP_LEFT, { x: -1, y: -1 }],
    [TextStyle.TOP, { x: 0, y: -1 }],
    [TextStyle.TOP_RIGHT, { x: 1, y: -1 }],
    [TextStyle.LEFT, { x: -1, y: 0 }],
    [TextStyle.RIGHT, { x: 1, y: 0 }],
    [TextStyle.BOTTOM_LEFT, { x: -1, y: 1 }],
    [TextStyle.BOTTOM, { x: 0, y: 1 }],
    [TextStyle.BOTTOM_RIGHT, { x: 1, y: 1 }],
  ]);
  _templatesByName = new Map();
  _templatesByState = new Map();
  _layoutsByName = new Map();
  _layoutsByState = new Map();
  _name;
  _disposed = false;
  constructor(name) {
    this._name = name;
  }
  get name() {
    return this._name;
  }
  get disposed() {
    return this._disposed;
  }
  parse(soundAsset, t, assetLibraryCollection) {}
  dispose() {
    if (!this._disposed) {
      for (let e of this._layoutsByName.values()) e.dispose();
      for (let e of this._templatesByName.values()) e.dispose();
      this._layoutsByName.clear();
      this._layoutsByState.clear();
      this._templatesByName.clear();
      this._templatesByState.clear();
      this._disposed = true;
    }
  }
  draw(windowModel, bitmapData, r, a, s) {}
  isStateDrawable(e) {
    return false;
  }
  getLayoutByState(e) {
    return this._layoutsByState.get(e) ?? null;
  }
  registerLayoutForRenderState(e, t) {
    let r = this._layoutsByName.get(t) ?? null;
    if (r == null) throw new Error(`Layout "${t}" not found in renderer!`);
    this._layoutsByState.set(e, r);
  }
  removeLayoutFromRenderState(e) {
    this._layoutsByState.delete(e);
  }
  hasLayoutForState(e) {
    return this._layoutsByState.has(e);
  }
  getTemplateByState(e) {
    return this._templatesByState.get(e) ?? null;
  }
  registerTemplateForRenderState(e, t) {
    let r = this._templatesByName.get(t) ?? null;
    if (r == null) {
      let a = Array.from(this._templatesByName.keys()).join(", ");
      throw new Error(`Template "${t}" not found in renderer! Available templates: [${a}]`);
    }
    this._templatesByState.set(e, r);
  }
  removeTemplateFromRenderState(e) {
    this._templatesByState.delete(e);
  }
  hasTemplateForState(e) {
    return this._templatesByState.has(e);
  }
  addLayout(skinLayout) {
    this._layoutsByName.set(skinLayout.name, skinLayout);
    return skinLayout;
  }
  getLayoutByName(e) {
    return this._layoutsByName.get(e) ?? null;
  }
  removeLayout(skinLayout) {
    let t = this._layoutsByName.get(skinLayout.name) ?? null;
    if (t != null) {
      for (let [r, a] of this._layoutsByState.entries())
        if (a === t) {
          this.removeLayoutFromRenderState(r);
        }
      this._layoutsByName.delete(skinLayout.name);
    }
    return t;
  }
  addTemplate(skinTemplate) {
    this._templatesByName.set(skinTemplate.name, skinTemplate);
    return skinTemplate;
  }
  getTemplateByName(e) {
    return this._templatesByName.get(e) ?? null;
  }
  removeTemplate(skinTemplate) {
    let t = this._templatesByName.get(skinTemplate.name) ?? null;
    if (t != null) {
      for (let [r, a] of this._templatesByState.entries())
        if (a === t) {
          this.removeTemplateFromRenderState(r);
        }
      this._templatesByName.delete(skinTemplate.name);
    }
    return t;
  }
};
