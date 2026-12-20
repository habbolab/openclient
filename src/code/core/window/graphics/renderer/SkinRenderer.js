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
  parse(soundAsset, statesXml, assetLibraryCollection) {}
  dispose() {
    if (!this._disposed) {
      for (let layout of this._layoutsByName.values()) layout.dispose();
      for (let template of this._templatesByName.values()) template.dispose();
      this._layoutsByName.clear();
      this._layoutsByState.clear();
      this._templatesByName.clear();
      this._templatesByState.clear();
      this._disposed = true;
    }
  }
  draw(windowModel, bitmapData, rect, state, unused) {}
  isStateDrawable(state) {
    return false;
  }
  getLayoutByState(state) {
    return this._layoutsByState.get(state) ?? null;
  }
  registerLayoutForRenderState(state, layoutName) {
    let layout = this._layoutsByName.get(layoutName) ?? null;
    if (layout == null) throw new Error(`Layout "${layoutName}" not found in renderer!`);
    this._layoutsByState.set(state, layout);
  }
  removeLayoutFromRenderState(state) {
    this._layoutsByState.delete(state);
  }
  hasLayoutForState(state) {
    return this._layoutsByState.has(state);
  }
  getTemplateByState(state) {
    return this._templatesByState.get(state) ?? null;
  }
  registerTemplateForRenderState(state, templateName) {
    let template = this._templatesByName.get(templateName) ?? null;
    if (template == null) {
      let availableTemplates = Array.from(this._templatesByName.keys()).join(", ");
      throw new Error(`Template "${templateName}" not found in renderer! Available templates: [${availableTemplates}]`);
    }
    this._templatesByState.set(state, template);
  }
  removeTemplateFromRenderState(state) {
    this._templatesByState.delete(state);
  }
  hasTemplateForState(state) {
    return this._templatesByState.has(state);
  }
  addLayout(skinLayout) {
    this._layoutsByName.set(skinLayout.name, skinLayout);
    return skinLayout;
  }
  getLayoutByName(name) {
    return this._layoutsByName.get(name) ?? null;
  }
  removeLayout(skinLayout) {
    let layout = this._layoutsByName.get(skinLayout.name) ?? null;
    if (layout != null) {
      for (let [state, stateLayout] of this._layoutsByState.entries())
        if (stateLayout === layout) {
          this.removeLayoutFromRenderState(state);
        }
      this._layoutsByName.delete(skinLayout.name);
    }
    return layout;
  }
  addTemplate(skinTemplate) {
    this._templatesByName.set(skinTemplate.name, skinTemplate);
    return skinTemplate;
  }
  getTemplateByName(name) {
    return this._templatesByName.get(name) ?? null;
  }
  removeTemplate(skinTemplate) {
    let template = this._templatesByName.get(skinTemplate.name) ?? null;
    if (template != null) {
      for (let [state, stateTemplate] of this._templatesByState.entries())
        if (stateTemplate === template) {
          this.removeTemplateFromRenderState(state);
        }
      this._templatesByName.delete(skinTemplate.name);
    }
    return template;
  }
};
