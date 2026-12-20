var FlashStyleSheet = class {
  static {
    __name(this, "FlashStyleSheet");
  }
  _styles = new globalThis.Map();
  parseCSS(css) {
    let rulePattern = /([^{]+)\{([^}]*)\}/g;
    let match;
    for (; (match = rulePattern.exec(css)) != null;) {
      let selector = match[1]?.trim();
      let declarations = match[2] ?? "";
      if (!selector) continue;
      let style = {};
      for (let declaration of declarations.split(";")) {
        let [rawName, rawValue] = declaration.split(":");
        let propertyName = rawName?.trim();
        let propertyValue = rawValue?.trim();
        if (!(!propertyName || !propertyValue)) {
          style[this.cssNameToCamelCase(propertyName)] = propertyValue;
        }
      }
      this._styles.set(selector, style);
    }
  }
  getStyle(selector) {
    return this._styles.get(selector) ?? null;
  }
  setStyle(selector, style) {
    this._styles.set(selector, { ...style });
  }
  cssNameToCamelCase(name) {
    return name.replace(/-([a-z])/g, (match, letter) => letter.toUpperCase());
  }
};
