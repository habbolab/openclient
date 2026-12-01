var FriendListTab = class {
  static {
    __name(this, "FriendListTab");
  }
  _id;
  _name;
  _footerName;
  _headerPicName;
  _tabView;
  _newMessageArrived = false;
  _selected = false;
  _view = null;
  constructor(e, t, r, a, s, o) {
    this._id = t;
    this._name = a;
    this._tabView = r;
    this._footerName = s;
    this._headerPicName = o;
    this._tabView.init(e);
  }
  setSelected(e) {
    if (e) {
      this._newMessageArrived = false;
    }
    this._selected = e;
  }
  setNewMessageArrived(e) {
    if (this.selected) {
      this._newMessageArrived = false;
    } else {
      this._newMessageArrived = e;
    }
  }
  get newMessageArrived() {
    return this._newMessageArrived;
  }
  get id() {
    return this._id;
  }
  get name() {
    return this._name;
  }
  get footerName() {
    return this._footerName;
  }
  get headerPicName() {
    return this._headerPicName;
  }
  get selected() {
    return this._selected;
  }
  get tabView() {
    return this._tabView;
  }
  get view() {
    return this._view;
  }
  set view(e) {
    this._view = e;
  }
};
