var Localization = class {
  constructor(manager, key, currentValue = null) {
    this._manager = manager;
    this._key = key;
    this._currentValue = currentValue;
  }
  static {
    __name(this, "Localization");
  }
  _parameters = null;
  _listeners = null;
  get isInitialized() {
    return this._currentValue != null;
  }
  get value() {
    return this.fillParameterValues();
  }
  get raw() {
    return this._currentValue;
  }
  getValueWithParameter(parameterName, value) {
    let map = new Map(this._parameters);
    map.set(parameterName, { id: "%", value });
    return this.fillParameterValues(map);
  }
  setValue(currentValue) {
    this._currentValue = currentValue;
    this.updateListeners();
  }
  registerListener(localizable) {
    this._listeners ??= [];
    if (!this._listeners.includes(localizable)) {
      this._listeners.push(localizable);
    }
    localizable.localization = this._manager.interpolate(this.value ?? "");
  }
  removeListener(localizable) {
    if (this._listeners == null) return;
    let index = this._listeners.indexOf(localizable);
    if (index >= 0) {
      this._listeners.splice(index, 1);
    }
  }
  registerParameter(parameterName, value, id = "%") {
    this._parameters ??= new globalThis.Map();
    this._parameters.set(parameterName, { id, value });
    this.updateListeners();
  }
  updateListeners() {
    let interpolated = this._manager.interpolate(this.value ?? "");
    for (let localizable of this._listeners ?? []) localizable.localization = interpolated;
  }
  fillParameterValues(parameters = this._parameters) {
    let text = this._currentValue;
    if (text == null) return null;
    if (parameters != null)
      for (let [parameterName, parameter] of parameters) {
        let pattern = `${parameter.id}${parameterName}${parameter.id}`;
        let regExp = new RegExp(pattern, "gim");
        text = text.replace(regExp, parameter.value);
        if (text.toLowerCase().includes(`${parameter.id}{${parameterName}`)) {
          let pluralForm = 3;
          switch (Number.parseInt(parameter.value, 10)) {
            case 0:
              pluralForm = 1;
              break;
            case 1:
              pluralForm = 2;
              break;
          }
          let regExp = new RegExp(`${parameter.id}\\{${parameterName}\\|([^|]*)\\|([^|]*)\\|([^}]*)\\}`, "gim");
          let doubledIdPattern = new RegExp(`${parameter.id}${parameter.id}`, "gim");
          text = text.replace(regExp, `$${pluralForm}`);
          text = text.replace(doubledIdPattern, parameter.value);
        }
      }
    let placeholderPattern = /%%%([A-Za-z0-9_])+%%%/g;
    let placeholders = text.match(placeholderPattern);
    if (placeholders != null)
      for (let i = placeholders.length - 1; i >= 0; i--) {
        let placeholderName = placeholders[i].substring(3, placeholders[i].length - 3);
        let placeholderKey = `${this._key}.${placeholderName}`;
        let localization = this._manager.getLocalization(placeholderKey, placeholderName);
        text = text.replace(placeholders[i], localization);
      }
    return text;
  }
};
