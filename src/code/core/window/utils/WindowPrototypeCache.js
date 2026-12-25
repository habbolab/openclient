var WindowPrototypeCache = class {
  static {
    __name(this, "WindowPrototypeCache");
  }
  static _cache = new SingleWriteMap();
  static get(name, type, style, param, unused, rectangle, parent, procedure, properties, tags, id) {
    let cacheKey = (type << 16) | style;
    let prototype = this._cache.getValue(cacheKey) ?? null;
    return prototype == null || ((prototype = prototype.clone()), prototype == null)
      ? null
      : ((prototype.id = id),
        (prototype.tags = tags),
        (prototype.name = name),
        prototype.setParamFlag(param, true),
        (prototype.properties = properties),
        prototype.setRectangle(rectangle.x, rectangle.y, rectangle.width, rectangle.height),
        (prototype.parent = parent),
        (prototype.procedure = procedure),
        prototype);
  }
  static set(unused, unused2) {}
};
