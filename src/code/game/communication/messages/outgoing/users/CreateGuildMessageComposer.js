var CreateGuildMessageComposer = class {
  static {
    __name(this, "CreateGuildMessageComposer");
  }
  _data = [];
  constructor(name, description, roomId, colorA, colorB, badgeParts) {
    this._data.push(name);
    this._data.push(description);
    this._data.push(roomId);
    this._data.push(colorA);
    this._data.push(colorB);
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
