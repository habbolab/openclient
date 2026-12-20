var CreateGuildMessageComposer = class {
  static {
    __name(this, "CreateGuildMessageComposer");
  }
  _data = [];
  constructor(name, description, r, a, s, badgeParts) {
    this._data.push(name);
    this._data.push(description);
    this._data.push(r);
    this._data.push(a);
    this._data.push(s);
    this._data.push(badgeParts.length);
    for (let i = 0; i < badgeParts.length; i++) this._data.push(badgeParts[i] | 0);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
