var Friend = class {
  static {
    __name(this, "Friend");
  }
  static GENDER_FEMALE = 70;
  static GENDER_MALE = 77;
  _id = 0;
  _name = "";
  _gender = 0;
  _online = false;
  _followingAllowed = false;
  _figure = "";
  _motto = "";
  _lastAccess = "";
  _categoryId = 0;
  _selected = false;
  _disposed = false;
  _view = null;
  _face = null;
  _realName = "";
  _persistedMessageUser = false;
  _pocketHabboUser = false;
  _vipMember = false;
  _relationshipStatus = 0;
  constructor(friendData) {
    if (friendData != null) {
      this._id = friendData.id;
      this._name = friendData.name;
      this._gender = friendData.gender;
      this._online = friendData.online;
      this._followingAllowed = friendData.followingAllowed && friendData.online;
      this._figure = friendData.figure;
      this._motto = friendData.motto;
      this._lastAccess = friendData.lastAccess;
      this._categoryId = FriendCategory.CATID_ONLINE;
      this._realName = friendData.realName;
      this._persistedMessageUser = friendData.persistedMessageUser;
      this._vipMember = friendData.vipMember;
      this._pocketHabboUser = friendData.pocketHabboUser;
      this._relationshipStatus = friendData.relationshipStatus;
    }
  }
  dispose() {
    if (!this._disposed) {
      this._face?.dispose();
      this._face = null;
      this._disposed = true;
      this._view = null;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get id() {
    return this._id;
  }
  set id(id) {
    this._id = id;
  }
  get name() {
    return this._name;
  }
  set name(name) {
    this._name = name;
  }
  get gender() {
    return this._gender;
  }
  set gender(gender) {
    this._gender = gender;
  }
  get online() {
    return this._online;
  }
  set online(online) {
    this._online = online;
  }
  get followingAllowed() {
    return this._followingAllowed;
  }
  set followingAllowed(followingAllowed) {
    this._followingAllowed = followingAllowed;
  }
  get figure() {
    return this._figure;
  }
  set figure(figure) {
    this._figure = figure;
  }
  get motto() {
    return this._motto;
  }
  set motto(motto) {
    this._motto = motto;
  }
  get lastAccess() {
    return this._lastAccess;
  }
  set lastAccess(lastAccess) {
    this._lastAccess = lastAccess;
  }
  get categoryId() {
    return this._categoryId;
  }
  set categoryId(categoryId) {
    this._categoryId = categoryId;
  }
  get selected() {
    return this._selected;
  }
  set selected(selected) {
    this._selected = selected;
  }
  get view() {
    return this._view;
  }
  set view(view) {
    this._view = view;
  }
  get face() {
    return this._face;
  }
  set face(face) {
    this._face = face;
  }
  get realName() {
    return this._realName;
  }
  set realName(realName) {
    this._realName = realName;
  }
  get persistedMessageUser() {
    return this._persistedMessageUser;
  }
  set persistedMessageUser(persistedMessageUser) {
    this._persistedMessageUser = persistedMessageUser;
  }
  get pocketHabboUser() {
    return this._pocketHabboUser;
  }
  set pocketHabboUser(pocketHabboUser) {
    this._pocketHabboUser = pocketHabboUser;
  }
  get relationshipStatus() {
    return this._relationshipStatus;
  }
  get vipMember() {
    return this._vipMember;
  }
  set vipMember(vipMember) {
    this._vipMember = vipMember;
  }
  isGroupFriend() {
    return this._id < 0;
  }
};
