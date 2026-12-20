var UpdateForumSettingsMessageComposer = class {
  static {
    __name(this, "UpdateForumSettingsMessageComposer");
  }
  _array = [];
  constructor(groupId, readPermissions, postMessagePermissions, postThreadPermissions, moderatePermissions) {
    this._array = [groupId, readPermissions, postMessagePermissions, postThreadPermissions, moderatePermissions];
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
