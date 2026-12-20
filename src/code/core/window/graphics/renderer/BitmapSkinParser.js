var BitmapSkinParser = class BitmapSkinParser {
  static {
    __name(this, "BitmapSkinParser");
  }
  static WINDOW_STATE_DEFAULT = "default";
  static WINDOW_STATE_ACTIVE = "active";
  static WINDOW_STATE_FOCUSED = "focused";
  static WINDOW_STATE_HOVERING = "hovering";
  static WINDOW_STATE_SELECTED = "selected";
  static WINDOW_STATE_PRESSED = "pressed";
  static WINDOW_STATE_DISABLED = "disabled";
  static WINDOW_STATE_LOCKED = "locked";
  static parseSkinDescription(description, statesSource, skinRenderer, layoutName, assetLibraryCollection) {
    let rootElement = this.coerceToDomElement(description);
    if (rootElement == null) return;
    let variables = this.parseVariables(this.getFirstChildElement(rootElement, "variables"));
    let map = new Map();
    let layouts = new Map();
    let firstChildElement = this.getFirstChildElement(rootElement, "templates");
    if (firstChildElement != null) {
      this.parseSkinTemplateList(skinRenderer, firstChildElement, map, variables, assetLibraryCollection);
    }
    let layoutsElement = this.getFirstChildElement(rootElement, "layouts");
    if (layoutsElement != null) {
      if (layoutName == null) this.parseSkinLayoutList(skinRenderer, layoutsElement, layouts, variables);
      else
        for (let layoutElement of this.getChildren(layoutsElement, "layout"))
          if (this.resolveSkinVariable(this.getAttribute(layoutElement, "name"), variables) === layoutName) {
            this.parseSkinLayout(skinRenderer, layoutElement, layouts, variables);
            break;
          }
    }
    let statesElement = this.findStatesElement(rootElement, statesSource);
    if (statesElement != null) {
      if (layoutName == null) {
        this.parseSkinRenderStateList(skinRenderer, statesElement, layouts, variables);
        return;
      }
      for (let stateElement of this.getChildren(statesElement, "state"))
        if (this.resolveSkinVariable(this.getAttribute(stateElement, "layout"), variables) === layoutName) {
          this.parseSkinRenderState(skinRenderer, stateElement, layouts, variables);
        }
    }
  }
  static parseSkinLayout(skinRenderer, layoutElement, layouts, variables) {
    let layoutName = this.resolveSkinVariable(this.getAttribute(layoutElement, "name"), variables);
    let transparent = this.getAttribute(layoutElement, "transparent") === "true";
    let attribute = this.getAttribute(layoutElement, "blendMode");
    let skinLayout = new SkinLayout(layoutName, transparent, attribute);
    let firstChildElement = this.getFirstChildElement(layoutElement, "entities");
    if (firstChildElement != null) {
      this.parseSkinLayoutEntityList(skinLayout, this.getChildren(firstChildElement, "entity"), variables);
    }
    layouts.set(layoutName, skinLayout);
    skinRenderer.addLayout(skinLayout);
  }
  static parseSkinLayoutList(skinRenderer, layoutsElement, layouts, variables) {
    for (let layoutElement of this.getChildren(layoutsElement, "layout"))
      this.parseSkinLayout(skinRenderer, layoutElement, layouts, variables);
  }
  static parseSkinLayoutEntity(entityElement, variables) {
    let id = Number(this.getAttribute(entityElement, "id") || 0);
    let attribute = this.getAttribute(entityElement, "name");
    let skinLayoutEntity = new SkinLayoutEntity(id, attribute);
    let colorizeAttribute = this.getAttribute(entityElement, "colorize");
    skinLayoutEntity.colorize = colorizeAttribute === "" ? true : colorizeAttribute === "true";
    let colorizeMethod = this.resolveSkinVariable(this.getAttribute(entityElement, "colorizeMethod"), variables);
    skinLayoutEntity.colorizeMethod =
      colorizeMethod === "" ? SkinLayoutEntity.COLORIZE_METHOD_MULTIPLY : colorizeMethod;
    let shade = this.resolveSkinVariable(this.getAttribute(entityElement, "shade"), variables);
    skinLayoutEntity.shade = shade === "" ? 0 : Number(shade);
    let colorText = this.readResolvedElementText(this.getFirstChildElement(entityElement, "color"), variables);
    skinLayoutEntity.color = colorText == null ? 0 : Number(colorText);
    let blendText = this.readResolvedElementText(this.getFirstChildElement(entityElement, "blend"), variables);
    skinLayoutEntity.blend = blendText == null ? 4294967295 : Number(blendText);
    let firstChildElement = this.getFirstChildElement(entityElement, "scale");
    if (firstChildElement != null) {
      skinLayoutEntity.scaleH = this.getScaleTypeByName(
        this.resolveSkinVariable(this.getAttribute(firstChildElement, "horizontal").toLowerCase(), variables),
      );
      skinLayoutEntity.scaleV = this.getScaleTypeByName(
        this.resolveSkinVariable(this.getAttribute(firstChildElement, "vertical").toLowerCase(), variables),
      );
    }
    let regionRectangleElement = this.getRegionRectangleElement(entityElement);
    if (regionRectangleElement != null) {
      skinLayoutEntity.region = new FlashRectangle(
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "x"), variables) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "y"), variables) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "width"), variables) || 0),
        Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "height"), variables) || 0),
      );
    }
    return skinLayoutEntity;
  }
  static parseSkinLayoutEntityList(skinLayout, entityElements, variables) {
    for (let entityElement of entityElements) skinLayout.addChild(this.parseSkinLayoutEntity(entityElement, variables));
  }
  static parseSkinTemplateList(skinRenderer, templatesElement, templates, variables, assetLibraryCollection) {
    for (let templateElement of this.getChildren(templatesElement, "template")) {
      let templateName = this.resolveSkinVariable(this.getAttribute(templateElement, "name"), variables);
      let assetName = this.resolveSkinVariable(this.getAttribute(templateElement, "asset"), variables);
      let asset = assetLibraryCollection.getAssetByName(assetName);
      if (asset == null) {
        assetName.length > 0;
      }
      let bitmapSkinTemplate = new BitmapSkinTemplate(templateName, asset);
      let firstChildElement = this.getFirstChildElement(templateElement, "entities");
      if (firstChildElement != null) {
        this.parseSkinTemplateEntityList(bitmapSkinTemplate, this.getChildren(firstChildElement, "entity"), variables);
      }
      templates.set(templateName, bitmapSkinTemplate);
      skinRenderer.addTemplate(bitmapSkinTemplate);
    }
  }
  static parseSkinTemplateEntityList(skinTemplate, entityElements, variables) {
    for (let entityElement of entityElements) {
      let entityName = this.resolveSkinVariable(this.getAttribute(entityElement, "name"), variables);
      let entityType = this.resolveSkinVariable(this.getAttribute(entityElement, "type"), variables);
      let entityId = Number(this.resolveSkinVariable(this.getAttribute(entityElement, "id"), variables) || 0);
      let regionRectangleElement = this.getRegionRectangleElement(entityElement);
      let entityRegion =
        regionRectangleElement == null
          ? new FlashRectangle()
          : new FlashRectangle(
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "x"), variables) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "y"), variables) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "width"), variables) || 0),
              Number(this.resolveSkinVariable(this.getAttribute(regionRectangleElement, "height"), variables) || 0),
            );
      skinTemplate.addChild(new BitmapSkinTemplateEntity(entityName, entityType, entityId, entityRegion));
    }
  }
  static parseSkinRenderState(skinRenderer, stateElement, layouts, variables) {
    let stateName = this.resolveSkinVariable(this.getAttribute(stateElement, "name"), variables);
    let layoutName = this.resolveSkinVariable(this.getAttribute(stateElement, "layout"), variables);
    let templateName = this.resolveSkinVariable(this.getAttribute(stateElement, "template"), variables);
    if ((layouts.get(layoutName) ?? null) == null)
      throw new Error(`State ${stateName} has invalid layout reference ${layoutName}!`);
    let stateFlagByName = this.getStateFlagByName(stateName);
    skinRenderer.registerLayoutForRenderState(stateFlagByName, layoutName);
    skinRenderer.registerTemplateForRenderState(stateFlagByName, templateName);
  }
  static parseSkinRenderStateList(skinRenderer, statesElement, layouts, variables) {
    for (let stateElement of this.getChildren(statesElement, "state"))
      this.parseSkinRenderState(skinRenderer, stateElement, layouts, variables);
  }
  static parseVariables(variablesElement) {
    let map = new Map();
    if (variablesElement == null) return map;
    let children = this.getChildren(variablesElement, "variable");
    if (children.length === 0) return map;
    let habboMap = new HabboMap();
    XMLVariableParser.parseVariableList(children, habboMap);
    for (let variableName of habboMap.getKeys()) {
      let value = habboMap.getValue(variableName);
      map.set(variableName, value);
    }
    return map;
  }
  static findStatesElement(rootElement, statesSource) {
    let statesSourceElement = this.coerceToDomElement(statesSource);
    if (statesSourceElement != null && statesSourceElement.tagName === "states") return statesSourceElement;
    if (statesSourceElement != null) {
      let firstChildElement = this.getFirstChildElement(statesSourceElement, "states");
      if (firstChildElement != null) return firstChildElement;
    }
    return this.getFirstChildElement(rootElement, "states");
  }
  static getStateFlagByName(stateName) {
    switch (stateName) {
      case BitmapSkinParser.WINDOW_STATE_ACTIVE:
        return WindowState.WINDOW_STATE_ACTIVE;
      case BitmapSkinParser.WINDOW_STATE_DEFAULT:
        return WindowState.WINDOW_STATE_DEFAULT;
      case BitmapSkinParser.WINDOW_STATE_FOCUSED:
        return WindowState.WINDOW_STATE_FOCUSED;
      case BitmapSkinParser.WINDOW_STATE_DISABLED:
        return WindowState.WINDOW_STATE_DISABLED;
      case BitmapSkinParser.WINDOW_STATE_HOVERING:
        return WindowState.WINDOW_STATE_HOVERING;
      case BitmapSkinParser.WINDOW_STATE_PRESSED:
        return WindowState.WINDOW_STATE_PRESSED;
      case BitmapSkinParser.WINDOW_STATE_SELECTED:
        return WindowState.WINDOW_STATE_SELECTED;
      case BitmapSkinParser.WINDOW_STATE_LOCKED:
        return WindowState.WINDOW_STATE_LOCKED;
      default:
        throw new Error(`Unknown window state: "${stateName}"!`);
    }
  }
  static getScaleTypeByName(scaleName) {
    switch (scaleName) {
      case "move":
        return SkinLayoutEntity.SCALE_TYPE_MOVE;
      case "strech":
        return SkinLayoutEntity.SCALE_TYPE_STRECH;
      case "tiled":
        return SkinLayoutEntity.SCALE_TYPE_TILED;
      case "center":
        return SkinLayoutEntity.SCALE_TYPE_CENTER;
      case "fixed":
      default:
        return SkinLayoutEntity.SCALE_TYPE_FIXED;
    }
  }
  static resolveSkinVariable(value, variables) {
    return value.startsWith("$") ? String(variables.get(value.slice(1)) ?? "") : value;
  }
  static readResolvedElementText(element, variables) {
    if (element == null) return null;
    let text = element.textContent?.trim() ?? "";
    return text.length === 0 ? null : this.resolveSkinVariable(text, variables);
  }
  static getAttribute(element, attributeName) {
    return element.getAttribute(attributeName) ?? "";
  }
  static getChildren(element, tagName) {
    return Array.from(element.children).filter((child) => child.tagName === tagName);
  }
  static getFirstChildElement(element, tagName) {
    return this.getChildren(element, tagName)[0] ?? null;
  }
  static getRegionRectangleElement(element) {
    let firstChildElement = this.getFirstChildElement(element, "region");
    return firstChildElement == null ? null : this.getFirstChildElement(firstChildElement, "Rectangle");
  }
  static coerceToDomElement(source) {
    return source instanceof XML
      ? source.toDomElement()
      : source instanceof XMLList
        ? source.toDomElements()[0]
        : source instanceof Element
          ? source
          : source instanceof Document
            ? source.documentElement
            : typeof source == "string"
              ? new DOMParser().parseFromString(source, "text/xml").documentElement
              : Array.isArray(source)
                ? source.find((child) => child instanceof Element)
                : source != null && typeof source == "object" && "length" in source
                  ? Array.from(source).find((child) => child instanceof Element)
                  : null;
  }
};
