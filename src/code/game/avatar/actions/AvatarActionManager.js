var AvatarActionManager = class {
  static {
    __name(this, "AvatarActionManager");
  }
  _assets;
  _actions = new Map();
  _defaultAction = null;
  _defaultLayActionDefinition = null;
  constructor(assets, actionsXml) {
    this._assets = assets;
    this.updateActions(actionsXml);
  }
  updateActions(xml) {
    let xmlChildren = getXmlChildren(xml, "action");
    for (let actionXml of xmlChildren) {
      let xmlAttribute = getXmlAttribute(actionXml, "state");
      if (xmlAttribute !== "") {
        this._actions.set(xmlAttribute, new AvatarActionDefinition(actionXml));
      }
    }
    this.parseActionOffsets();
  }
  parseActionOffsets() {
    for (let definition of this._actions.values()) {
      let state = definition.state;
      if (!this._assets.hasAsset(`action_offset_${state}`)) continue;
      let content = this._assets.getAssetByName(`action_offset_${state}`)?.content;
      if (content != null)
        for (let offsetXml of getXmlChildren(content, "offset")) {
          let size = getXmlAttribute(offsetXml, "size");
          let direction = getXmlIntAttribute(offsetXml, "direction");
          let offsetX = getXmlIntAttribute(offsetXml, "x");
          let offsetY = getXmlIntAttribute(offsetXml, "y");
          let z = Number.parseFloat(getXmlAttribute(offsetXml, "z", "0"));
          definition.setOffsets(size, direction, [offsetX, offsetY, Number.isNaN(z) ? 0 : z]);
        }
    }
  }
  getActionDefinition(id) {
    for (let definition of this._actions.values()) if (definition.id === id) return definition;
    return null;
  }
  getActionDefinitionWithState(state) {
    return this._actions.get(state) ?? null;
  }
  getDefaultAction() {
    if (this._defaultAction != null) return this._defaultAction;
    for (let definition of this._actions.values())
      if (definition.isDefault) {
        this._defaultAction = definition;
        return definition;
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
  getCanvasOffsets(actions, size, direction) {
    let offsets = null;
    for (let action of actions) {
      let definition = this._actions.get(action.actionType);
      if (definition?.getOffsets(size, direction) != null) {
        offsets = definition.getOffsets(size, direction);
      }
    }
    return offsets;
  }
  sortActions(actions) {
    let filtered = this.filterActions(actions);
    let sorted = [];
    for (let action of filtered) {
      let definition = this._actions.get(action.actionType);
      if (definition != null) {
        action.definition = definition;
        sorted.push(action);
      }
    }
    sorted.sort((firstAction, secondAction) => {
      let precedence = firstAction.definition?.precedence ?? 0;
      let secondPrecedence = secondAction.definition?.precedence ?? 0;
      return precedence < secondPrecedence ? 1 : precedence > secondPrecedence ? -1 : 0;
    });
    return sorted;
  }
  filterActions(actions) {
    let allowed = [];
    let prevented = [];
    for (let action of actions) {
      let actionDefinition = this._actions.get(action.actionType);
      if (actionDefinition != null) {
        prevented = prevented.concat(actionDefinition.getPrevents(action.actionParameter));
      }
    }
    for (let action of actions) {
      let actionKey = action.actionType;
      if (action.actionType === "fx") {
        actionKey += `.${action.actionParameter}`;
      }
      if (!prevented.includes(actionKey)) {
        allowed.push(action);
      }
    }
    return allowed;
  }
};
