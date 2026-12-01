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
  constructor(e) {
    if (e != null) {
      this._id = e.id;
      this._name = e.name;
      this._gender = e.gender;
      this._online = e.online;
      this._followingAllowed = e.followingAllowed && e.online;
      this._figure = e.figure;
      this._motto = e.motto;
      this._lastAccess = e.lastAccess;
      this._categoryId = FriendCategory.CATID_ONLINE;
      this._realName = e.realName;
      this._persistedMessageUser = e.persistedMessageUser;
      this._vipMember = e.vipMember;
      this._pocketHabboUser = e.pocketHabboUser;
      this._relationshipStatus = e.relationshipStatus;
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
  set id(e) {
    this._id = e;
  }
  get name() {
    return this._name;
  }
  set name(e) {
    this._name = e;
  }
  get gender() {
    return this._gender;
  }
  set gender(e) {
    this._gender = e;
  }
  get online() {
    return this._online;
  }
  set online(e) {
    this._online = e;
  }
  get followingAllowed() {
    return this._followingAllowed;
  }
  set followingAllowed(e) {
    this._followingAllowed = e;
  }
  get figure() {
    return this._figure;
  }
  set figure(e) {
    this._figure = e;
  }
  get motto() {
    return this._motto;
  }
  set motto(e) {
    this._motto = e;
  }
  get lastAccess() {
    return this._lastAccess;
  }
  set lastAccess(e) {
    this._lastAccess = e;
  }
  get categoryId() {
    return this._categoryId;
  }
  set categoryId(e) {
    this._categoryId = e;
  }
  get selected() {
    return this._selected;
  }
  set selected(e) {
    this._selected = e;
  }
  get view() {
    return this._view;
  }
  set view(e) {
    this._view = e;
  }
  get face() {
    return this._face;
  }
  set face(e) {
    this._face = e;
  }
  get realName() {
    return this._realName;
  }
  set realName(e) {
    this._realName = e;
  }
  get persistedMessageUser() {
    return this._persistedMessageUser;
  }
  set persistedMessageUser(e) {
    this._persistedMessageUser = e;
  }
  get pocketHabboUser() {
    return this._pocketHabboUser;
  }
  set pocketHabboUser(e) {
    this._pocketHabboUser = e;
  }
  get relationshipStatus() {
    return this._relationshipStatus;
  }
  get vipMember() {
    return this._vipMember;
  }
  set vipMember(e) {
    this._vipMember = e;
  }
  isGroupFriend() {
    return this._id < 0;
  }
};
