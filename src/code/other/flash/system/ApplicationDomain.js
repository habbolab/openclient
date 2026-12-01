var ApplicationDomain = class {
  constructor(e) {
    this._definitions = e;
  }
  static {
    __name(this, "ApplicationDomain");
  }
  hasDefinition(e) {
    return this._definitions.has(e);
  }
  getDefinition(e) {
    return this._definitions.get(e) ?? null;
  }
};
