var ApplicationDomain = class {
  constructor(definitions) {
    this._definitions = definitions;
  }
  static {
    __name(this, "ApplicationDomain");
  }
  hasDefinition(name) {
    return this._definitions.has(name);
  }
  getDefinition(name) {
    return this._definitions.get(name) ?? null;
  }
};
