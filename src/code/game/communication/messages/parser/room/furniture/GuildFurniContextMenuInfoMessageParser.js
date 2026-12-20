var GuildFurniContextMenuInfoMessageParser = class {
  static {
    __name(this, "GuildFurniContextMenuInfoMessageParser");
  }
  _objectId = -1;
  _guildId = -1;
  _guildName = "";
  _guildHomeRoomId = -1;
  _userIsMember = false;
  _guildHasReadableForum = false;
  get objectId() {
    return this._objectId;
  }
  get guildId() {
    return this._guildId;
  }
  get guildName() {
    return this._guildName;
  }
  get guildHomeRoomId() {
    return this._guildHomeRoomId;
  }
  get userIsMember() {
    return this._userIsMember;
  }
  get guildHasReadableForum() {
    return this._guildHasReadableForum;
  }
  flush() {
    this._objectId = -1;
    this._guildId = -1;
    this._guildName = "";
    this._guildHomeRoomId = -1;
    this._userIsMember = false;
    this._guildHasReadableForum = false;
    return true;
  }
  parse(wrapper) {
    return wrapper
      ? ((this._objectId = wrapper.readInteger()),
        (this._guildId = wrapper.readInteger()),
        (this._guildName = wrapper.readString()),
        (this._guildHomeRoomId = wrapper.readInteger()),
        (this._userIsMember = wrapper.readBoolean()),
        (this._guildHasReadableForum = wrapper.readBoolean()),
        true)
      : false;
  }
};
