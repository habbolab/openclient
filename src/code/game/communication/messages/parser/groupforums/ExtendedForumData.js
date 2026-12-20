var ExtendedForumData = class ExtendedForumData extends ForumData {
  static {
    __name(this, "ExtendedForumData");
  }
  _readPermissions = 0;
  _postMessagePermissions = 0;
  _postThreadPermissions = 0;
  _moderatePermissions = 0;
  _readPermissionError = "";
  _postMessagePermissionError = "";
  _postThreadPermissionError = "";
  _moderatePermissionError = "";
  _reportPermissionError = "";
  _canChangeSettings = false;
  _isStaff = false;
  static readFromMessage(wrapper) {
    let extendedForumData = new ExtendedForumData();
    ForumData.fillFromMessage(extendedForumData, wrapper);
    extendedForumData._readPermissions = wrapper.readInteger();
    extendedForumData._postMessagePermissions = wrapper.readInteger();
    extendedForumData._postThreadPermissions = wrapper.readInteger();
    extendedForumData._moderatePermissions = wrapper.readInteger();
    extendedForumData._readPermissionError = wrapper.readString();
    extendedForumData._postMessagePermissionError = wrapper.readString();
    extendedForumData._postThreadPermissionError = wrapper.readString();
    extendedForumData._moderatePermissionError = wrapper.readString();
    extendedForumData._reportPermissionError = wrapper.readString();
    extendedForumData._canChangeSettings = wrapper.readBoolean();
    extendedForumData._isStaff = wrapper.readBoolean();
    return extendedForumData;
  }
  get readPermissions() {
    return this._readPermissions;
  }
  get postMessagePermissions() {
    return this._postMessagePermissions;
  }
  get postThreadPermissions() {
    return this._postThreadPermissions;
  }
  get moderatePermissions() {
    return this._moderatePermissions;
  }
  get canRead() {
    return this._readPermissionError.length === 0;
  }
  get canReport() {
    return true;
  }
  get canPostMessage() {
    return this._postMessagePermissionError.length === 0;
  }
  get canPostThread() {
    return this._postThreadPermissionError.length === 0;
  }
  get canModerate() {
    return this._moderatePermissionError.length === 0;
  }
  get canChangeSettings() {
    return this._canChangeSettings;
  }
  get isStaff() {
    return this._isStaff;
  }
  get readPermissionError() {
    return this._readPermissionError;
  }
  get postMessagePermissionError() {
    return this._postMessagePermissionError;
  }
  get postThreadPermissionError() {
    return this._postThreadPermissionError;
  }
  get moderatePermissionError() {
    return this._moderatePermissionError;
  }
  get reportPermissionError() {
    return this._reportPermissionError;
  }
};
