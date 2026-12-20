var WindowParser = class WindowParser {
  static {
    __name(this, "WindowParser");
  }
  static ELEMENT_TAG_EXCLUDE = "_EXCLUDE";
  static ELEMENT_TAG_INCLUDE = "_INCLUDE";
  static ELEMENT_TAG_TEMP = "_TEMP";
  static LAYOUT = "layout";
  static WINDOW = "window";
  static VARIABLES = "variables";
  static FILTERS = "filters";
  static NAME = "name";
  static STYLE = "style";
  static DYNAMIC_STYLE = "dynamic_style";
  static PARAMS = "params";
  static TAGS = "tags";
  static X = "x";
  static Y = "y";
  static WIDTH = "width";
  static HEIGHT = "height";
  static VISIBLE = "visible";
  static CAPTION = "caption";
  static ID = "id";
  static BACKGROUND = "background";
  static BLEND = "blend";
  static CLIPPING = "clipping";
  static COLOR = "color";
  static THRESHOLD = "treshold";
  static CHILDREN = "children";
  static WIDTH_MIN = "width_min";
  static WIDTH_MAX = "width_max";
  static HEIGHT_MIN = "height_min";
  static HEIGHT_MAX = "height_max";
  static TRUE = "true";
  static ZERO = "0";
  static VAR = "$";
  static COMMA = ",";
  static EMPTY = "";
  static TRIM_START_REGEXP = /^(\s|\n|\r|\t|\v)*/m;
  static TRIM_END_REGEXP = /(\s|\n|\r|\t|\v)*$/;
  _typeCodesByName;
  _typeNamesByCode;
  _paramCodesByName;
  _paramNamesByCode;
  _parsedLayoutCache;
  _context;
  _childElementsCache = new WeakMap();
  _childrenByTagCache = new WeakMap();
  _attributeCache = new WeakMap();
  _propertyArrayCache = new WeakMap();
  _disposed = false;
  get disposed() {
    return this._disposed;
  }
  constructor(context) {
    this._context = context;
    this._typeCodesByName = {};
    this._typeNamesByCode = {};
    TypeCodeTable.fillTables(this._typeCodesByName, this._typeNamesByCode);
    this._paramCodesByName = {};
    this._paramNamesByCode = {};
    ParamCodeTable.fillTables(this._paramCodesByName, this._paramNamesByCode);
    this._parsedLayoutCache = new HabboMap();
  }
  dispose() {
    if (!this._disposed) {
      for (let key of Object.keys(this._typeCodesByName)) delete this._typeCodesByName[key];
      for (let key of Object.keys(this._typeNamesByCode)) delete this._typeNamesByCode[Number(key)];
      for (let key of Object.keys(this._paramCodesByName)) delete this._paramCodesByName[key];
      for (let key of Object.keys(this._paramNamesByCode)) delete this._paramNamesByCode[Number(key)];
      this._parsedLayoutCache.dispose();
      this._context = null;
      this._disposed = true;
    }
  }
  parseAndConstruct(layoutXml, windowModel, map) {
    let layoutElement = layoutXml.toDomElement();
    if (layoutElement == null) return null;
    let lastWindow = null;
    let element = layoutElement;
    if (getXmlNodeName(element) === WindowParser.LAYOUT) {
      if (layoutXml.child(WindowParser.VARIABLES).length() > 0) {
        let variablesElement = this.firstChildByTag(element, WindowParser.VARIABLES);
        let variableListElement = variablesElement != null ? this.firstChildElement(variablesElement) : null;
        let variableList =
          variableListElement != null
            ? new XMLList(this.childElements(variableListElement).map((child) => new XML(child)))
            : xmlFactory().children();
        if (variableList.length() > 0) {
          if (map == null) {
            map = new HabboMap();
          }
          XMLVariableParser.parseVariableList(variableList, map);
        }
      }
      let filtersElement = this.firstChildByTag(element, WindowParser.FILTERS);
      let filterElements = filtersElement != null ? this.childElements(filtersElement) : [];
      if (filterElements.length > 0) {
        let filters = [];
        for (let filterElement of filterElements) {
          let filter = this.buildBitmapFilter(filterElement);
          if (filter != null) {
            filters.push(filter);
          }
        }
        if (windowModel != null) {
          windowModel.filters = filters;
        }
      }
      let windowElements = this.childrenByTag(element, WindowParser.WINDOW);
      switch (windowElements.length) {
        case 0:
          return null;
        case 1:
          element = windowElements[0] ?? element;
          break;
        default:
          for (let windowElement of windowElements)
            lastWindow = this.parseSingleWindowEntity(windowElement, windowModel, map);
          return lastWindow;
      }
    }
    if (getXmlNodeName(element) === WindowParser.WINDOW) {
      let childElements = this.childElements(element);
      if (childElements.length > 1) {
        for (let childElement of childElements)
          lastWindow = this.parseSingleWindowEntity(childElement, windowModel, map);
        return lastWindow;
      }
      element = childElements[0] ?? element;
    }
    return this.parseSingleWindowEntity(element, windowModel, map);
  }
  parseSingleWindowXml(xml, windowController, map) {
    let element = xml.toDomElement();
    return element == null ? null : this.parseSingleWindowEntity(element, windowController, map);
  }
  parseSingleWindowEntity(element, windowController, map) {
    if (this._context == null) return null;
    let caption = WindowParser.EMPTY;
    let visible = true;
    let clipping = true;
    let colorString = "0x00ffffff";
    let blend = 1;
    let background = false;
    let mouseThreshold = 10;
    let style = windowController != null ? windowController.style : 0;
    let dynamicStyle = "";
    let param = 0;
    let tagString = WindowParser.EMPTY;
    let id = 0;
    let type = this._typeCodesByName[getXmlNodeName(element)] ?? 0;
    let name = unescape(String(this.parseAttribute(element, WindowParser.NAME, map, WindowParser.EMPTY)));
    style = Number(this.parseAttribute(element, WindowParser.STYLE, map, style));
    dynamicStyle = String(this.parseAttribute(element, WindowParser.DYNAMIC_STYLE, map, WindowParser.EMPTY));
    param = Number(this.parseAttribute(element, WindowParser.PARAMS, map, param));
    tagString = unescape(String(this.parseAttribute(element, WindowParser.TAGS, map, tagString)));
    let flashRectangle = new FlashRectangle();
    flashRectangle.x = Number(this.parseAttribute(element, WindowParser.X, map, WindowParser.ZERO));
    flashRectangle.y = Number(this.parseAttribute(element, WindowParser.Y, map, WindowParser.ZERO));
    flashRectangle.width = Number(this.parseAttribute(element, WindowParser.WIDTH, map, WindowParser.ZERO));
    flashRectangle.height = Number(this.parseAttribute(element, WindowParser.HEIGHT, map, WindowParser.ZERO));
    visible = this.parseAttribute(element, WindowParser.VISIBLE, map, String(visible)) === WindowParser.TRUE;
    id = Number(this.parseAttribute(element, WindowParser.ID, map, String(id)));
    let paramsElement = this.firstChildByTag(element, WindowParser.PARAMS);
    let paramElements = paramsElement != null ? this.childElements(paramsElement) : [];
    for (let paramElement of paramElements) {
      let paramName = String(this.parseAttribute(paramElement, WindowParser.NAME, map, WindowParser.EMPTY));
      let paramCode = this._paramCodesByName[paramName];
      if (paramCode != null) param |= paramCode;
      else
        throw new Error(
          `Unknown window parameter "${paramElement.getAttribute(WindowParser.NAME) ?? WindowParser.EMPTY}"!`,
        );
    }
    caption =
      (param & WindowParam.WINDOW_PARAM_INHERIT_CAPTION) !== 0
        ? (windowController?.caption ?? WindowParser.EMPTY)
        : WindowParser.EMPTY;
    caption = unescape(String(this.parseAttribute(element, WindowParser.CAPTION, map, caption)));
    let tags = null;
    if (tagString !== WindowParser.EMPTY) {
      tags = tagString.split(WindowParser.COMMA).map((tag) => WindowParser.trimWhiteSpace(tag ?? WindowParser.EMPTY));
    }
    let variablesElement = this.firstChildByTag(element, WindowParser.VARIABLES);
    let createdWindow = this._context.create(
      name,
      null,
      type,
      style,
      param,
      flashRectangle,
      null,
      isIterableWindow(windowController) ? null : windowController,
      id,
      this.parsePropertyArray(variablesElement),
      dynamicStyle,
      tags,
    );
    if (createdWindow == null) return null;
    if (this.hasAttribute(element, WindowParser.WIDTH_MIN)) {
      createdWindow.limits.minWidth = Number(
        this.parseAttribute(element, WindowParser.WIDTH_MIN, map, createdWindow.limits.minWidth),
      );
    }
    if (this.hasAttribute(element, WindowParser.WIDTH_MAX)) {
      createdWindow.limits.maxWidth = Number(
        this.parseAttribute(element, WindowParser.WIDTH_MAX, map, createdWindow.limits.maxWidth),
      );
    }
    if (this.hasAttribute(element, WindowParser.HEIGHT_MIN)) {
      createdWindow.limits.minHeight = Number(
        this.parseAttribute(element, WindowParser.HEIGHT_MIN, map, createdWindow.limits.minHeight),
      );
    }
    if (this.hasAttribute(element, WindowParser.HEIGHT_MAX)) {
      createdWindow.limits.maxHeight = Number(
        this.parseAttribute(element, WindowParser.HEIGHT_MAX, map, createdWindow.limits.maxHeight),
      );
    }
    createdWindow.limits.limit();
    background =
      this.parseAttribute(element, WindowParser.BACKGROUND, map, String(createdWindow.background)) ===
      WindowParser.TRUE;
    blend = Number(this.parseAttribute(element, WindowParser.BLEND, map, String(createdWindow.blend)));
    clipping =
      this.parseAttribute(element, WindowParser.CLIPPING, map, String(createdWindow.clipping)) === WindowParser.TRUE;
    colorString = String(this.parseAttribute(element, WindowParser.COLOR, map, String(createdWindow.color)));
    mouseThreshold = Number(
      this.parseAttribute(element, WindowParser.THRESHOLD, map, String(createdWindow.mouseThreshold)),
    );
    if (createdWindow.caption !== caption) {
      createdWindow.caption = caption;
    }
    if (createdWindow.blend !== blend) {
      createdWindow.blend = blend;
    }
    if (createdWindow.visible !== visible) {
      createdWindow.visible = visible;
    }
    if (createdWindow.clipping !== clipping) {
      createdWindow.clipping = clipping;
    }
    if (createdWindow.background !== background) {
      createdWindow.background = background;
    }
    if (createdWindow.mouseThreshold !== mouseThreshold) {
      createdWindow.mouseThreshold = mouseThreshold;
    }
    let color = colorString.charAt(1) === WindowParser.X ? parseInt(colorString, 16) : Number(colorString);
    if (createdWindow.color !== color) {
      createdWindow.color = color;
    }
    let filtersElement = this.firstChildByTag(element, WindowParser.FILTERS);
    let filterElements = filtersElement != null ? this.childElements(filtersElement) : [];
    if (filterElements.length > 0) {
      let filters = [];
      for (let filterElement of filterElements) {
        let filter = this.buildBitmapFilter(filterElement);
        if (filter != null) {
          filters.push(filter);
        }
      }
      createdWindow.filters = filters;
    }
    if (windowController != null && isIterableWindow(windowController)) {
      if (
        createdWindow.x !== flashRectangle.x ||
        createdWindow.y !== flashRectangle.y ||
        createdWindow.width !== flashRectangle.width ||
        createdWindow.height !== flashRectangle.height
      ) {
        if (
          (param & WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_MASK) ===
          WindowParam.WINDOW_PARAM_RELATIVE_HORIZONTAL_SCALE_CENTER
        ) {
          createdWindow.x = flashRectangle.x;
        }
        if (
          (param & WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_MASK) ===
          WindowParam.WINDOW_PARAM_RELATIVE_VERTICAL_SCALE_CENTER
        ) {
          createdWindow.y = flashRectangle.y;
        }
      }
      let iterator = null;
      try {
        iterator = windowController.iterator;
      } catch {
        iterator = null;
      }
      if (iterator != null) {
        writeWindowProperty(iterator, iterator.length, createdWindow);
      } else {
        windowController.addChild(createdWindow);
      }
    }
    let childrenElement = this.firstChildByTag(element, WindowParser.CHILDREN);
    if (childrenElement != null) {
      let childElements = this.childElements(childrenElement);
      if (isAutoRearrangeWindow(createdWindow)) {
        createdWindow.setAutoRearrange(false);
      }
      for (let childElement of childElements) this.parseSingleWindowEntity(childElement, createdWindow, map);
    }
    if (isAutoRearrangeWindow(createdWindow)) {
      createdWindow.setAutoRearrange(true);
    }
    return createdWindow;
  }
  hasAttribute(element, name) {
    return element instanceof Element
      ? this.cachedAttribute(element, name) != null
      : element.attribute(name).length() > 0;
  }
  parseAttribute(element, attributeName, map, defaultValue) {
    let rawValue =
      element instanceof Element
        ? this.cachedAttribute(element, attributeName)
        : element.attribute(attributeName).length() > 0
          ? String(element.attribute(attributeName))
          : null;
    if (rawValue == null) return defaultValue;
    let value = rawValue;
    if (map != null && value.charAt(0) === WindowParser.VAR) {
      let property = map.getProperty(value.slice(1));
      if (property == null) throw new Error(`Shared variable not defined: "${rawValue}"!`);
      value = String(property);
    }
    return value;
  }
  parsePropertyArray(element) {
    if (element == null) return [];
    let cached = this._propertyArrayCache.get(element);
    if (cached != null) return cached.slice();
    let properties = XMLPropertyArrayParser.parse(
      new XMLList(this.childElements(element).map((child) => new XML(child))),
    );
    this._propertyArrayCache.set(element, properties);
    return properties.slice();
  }
  windowToXMLString(windowModel) {
    if (windowModel.dynamicStyle.length < 3) {
      windowModel.dynamicStyle = "";
    }
    if (windowModel.dynamicStyle !== "") {
      windowModel.setParamFlag(WindowParam.WINDOW_PARAM_USE_PARENT_GRAPHIC_CONTEXT, false);
    }
    let typeName = this._typeNamesByCode[windowModel.type] ?? WindowParser.EMPTY;
    let limits = windowModel.limits;
    let container = windowModel;
    let xml =
      `<${typeName} x="${windowModel.x}" y="${windowModel.y}" width="${windowModel.width}" height="${windowModel.height}" params="${windowModel.param}" style="${windowModel.style}"` +
      (windowModel.dynamicStyle !== WindowParser.EMPTY
        ? ` dynamic_style="${windowModel.dynamicStyle}"`
        : WindowParser.EMPTY) +
      (windowModel.name !== WindowParser.EMPTY ? ` name="${escape(windowModel.name)}"` : WindowParser.EMPTY) +
      (windowModel.caption !== WindowParser.EMPTY ? ` caption="${escape(windowModel.caption)}"` : WindowParser.EMPTY) +
      (windowModel.id !== 0 ? ` id="${windowModel.id}"` : WindowParser.EMPTY) +
      (windowModel.color !== 16777215
        ? ` color="0x${windowModel.alpha.toString(16)}${windowModel.color.toString(16)}"`
        : WindowParser.EMPTY) +
      (windowModel.blend !== 1 ? ` blend="${windowModel.blend}"` : WindowParser.EMPTY) +
      (windowModel.visible !== true ? ` visible="${windowModel.visible}"` : WindowParser.EMPTY) +
      (windowModel.clipping !== true ? ` clipping="${windowModel.clipping}"` : WindowParser.EMPTY) +
      (windowModel.background !== false ? ` background="${windowModel.background}"` : WindowParser.EMPTY) +
      (windowModel.mouseThreshold !== 10 ? ` treshold="${windowModel.mouseThreshold}"` : WindowParser.EMPTY) +
      (windowModel.tags.length > 0 ? ` tags="${escape(windowModel.tags.toString())}"` : WindowParser.EMPTY) +
      (limits.minWidth > Number.MIN_SAFE_INTEGER ? ` width_min="${limits.minWidth}"` : WindowParser.EMPTY) +
      (limits.maxWidth < Number.MAX_SAFE_INTEGER ? ` width_max="${limits.maxWidth}"` : WindowParser.EMPTY) +
      (limits.minHeight > Number.MIN_SAFE_INTEGER ? ` height_min="${limits.minHeight}"` : WindowParser.EMPTY) +
      (limits.maxHeight < Number.MAX_SAFE_INTEGER ? ` height_max="${limits.maxHeight}"` : WindowParser.EMPTY) +
      ">\r";
    if (windowModel.filters && windowModel.filters.length > 0) {
      xml += "	<filters>\r";
      for (let filter of windowModel.filters) xml += `		${this.filterToXmlString(filter)}\r`;
      xml += "	</filters>\r";
    }
    let childrenXml = WindowParser.EMPTY;
    if (isIterableWindow(container)) {
      let iterator = container.iterator;
      for (let i = 0; i < iterator.length; i++) {
        let child = readWindowProperty(iterator, i);
        if (child != null && child.tags.indexOf(WindowParser.ELEMENT_TAG_EXCLUDE) === -1) {
          childrenXml += this.windowToXMLString(child);
        }
      }
    } else
      for (let i = 0; i < container.numChildren; i++) {
        let child = container.getChildAt(i);
        if (child != null && child.tags.indexOf(WindowParser.ELEMENT_TAG_EXCLUDE) === -1) {
          childrenXml += this.windowToXMLString(child);
        }
      }
    if (childrenXml.length > 0) {
      xml += `	<children>\r${childrenXml}	</children>\r`;
    }
    let properties = windowModel.properties;
    if (properties != null && properties.length > 0) {
      let variablesXml = "	<variables>\r";
      let hasValidProperty = false;
      for (let property of properties)
        if (property.valid) {
          variablesXml += `		${property.toXMLString()}\r`;
          hasValidProperty = true;
        }
      variablesXml += "	</variables>\r";
      if (hasValidProperty) {
        xml += variablesXml;
      }
    }
    xml += `</${typeName}>\r`;
    return xml;
  }
  buildBitmapFilter(element) {
    switch (getXmlNodeName(element)) {
      case "DropShadowFilter":
        return new FlashDropShadowFilter(
          Number(this.parseAttribute(element, "distance", null, "0")),
          Number(this.parseAttribute(element, "angle", null, "45")),
          Number(this.parseAttribute(element, "color", null, "0")),
          Number(this.parseAttribute(element, "alpha", null, "1")),
          Number(this.parseAttribute(element, "blurX", null, "0")),
          Number(this.parseAttribute(element, "blurY", null, "0")),
          Number(this.parseAttribute(element, "strength", null, "1")),
          Number(this.parseAttribute(element, "quality", null, "1")),
          this.parseAttribute(element, "inner", null, "false") === "true",
          this.parseAttribute(element, "knockout", null, "false") === "true",
          this.parseAttribute(element, "hideObject", null, "false") === "true",
        );
      default:
        return null;
    }
  }
  childElements(element) {
    let cached = this._childElementsCache.get(element);
    if (cached != null) return cached;
    let children = Array.from(element.children);
    this._childElementsCache.set(element, children);
    return children;
  }
  childrenByTag(element, tag) {
    let cacheByTag = this._childrenByTagCache.get(element);
    if (cacheByTag == null) {
      cacheByTag = new Map();
      this._childrenByTagCache.set(element, cacheByTag);
    }
    let cached = cacheByTag.get(tag);
    if (cached != null) return cached;
    let children = this.childElements(element).filter((child) => getXmlNodeName(child) === tag);
    cacheByTag.set(tag, children);
    return children;
  }
  firstChildElement(element) {
    return this.childElements(element)[0] ?? null;
  }
  firstChildByTag(element, tag) {
    return this.childrenByTag(element, tag)[0] ?? null;
  }
  cachedAttribute(element, name) {
    let attributes = this._attributeCache.get(element);
    if (attributes == null) {
      attributes = new Map();
      this._attributeCache.set(element, attributes);
    }
    if (attributes.has(name)) return attributes.get(name) ?? null;
    let attribute = element.getAttribute(name);
    attributes.set(name, attribute);
    return attribute;
  }
  filterToXmlString(bitmapFilter) {
    if (bitmapFilter instanceof FlashDropShadowFilter) {
      let xml = "<DropShadowFilter";
      xml += bitmapFilter.distance !== 0 ? ` distance="${bitmapFilter.distance}"` : "";
      xml += bitmapFilter.angle !== 45 ? ` angle="${bitmapFilter.angle}"` : "";
      xml += bitmapFilter.color !== 0 ? ` color="${bitmapFilter.color}"` : "";
      xml += bitmapFilter.alpha !== 1 ? ` alpha="${bitmapFilter.alpha}"` : "";
      xml += bitmapFilter.blurX !== 0 ? ` blurX="${bitmapFilter.blurX}"` : "";
      xml += bitmapFilter.blurY !== 0 ? ` blurY="${bitmapFilter.blurY}"` : "";
      xml += bitmapFilter.strength !== 1 ? ` strength="${bitmapFilter.strength}"` : "";
      xml += bitmapFilter.quality !== 1 ? ` quality="${bitmapFilter.quality}"` : "";
      xml += bitmapFilter.inner !== false ? ` inner="${bitmapFilter.inner}"` : "";
      xml += bitmapFilter.knockout !== false ? ` knockout="${bitmapFilter.knockout}"` : "";
      xml += bitmapFilter.hideObject !== false ? ` hideObject="${bitmapFilter.hideObject}"` : "";
      xml += " />";
      return xml;
    }
    return WindowParser.EMPTY;
  }
  static trimWhiteSpace(text) {
    return text
      .replace(WindowParser.TRIM_END_REGEXP, WindowParser.EMPTY)
      .replace(WindowParser.TRIM_START_REGEXP, WindowParser.EMPTY);
  }
};
