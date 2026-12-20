var ApplicationDomain = class {
  constructor(definitions) {
    this._definitions = definitions;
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
