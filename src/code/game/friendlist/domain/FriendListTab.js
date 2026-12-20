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
  constructor(friendList, id, tabView, name, footerName, headerPicName) {
    this._id = id;
    this._name = name;
    this._tabView = tabView;
    this._footerName = footerName;
    this._headerPicName = headerPicName;
    this._tabView.init(friendList);
  }
  setSelected(selected) {
    if (selected) {
      this._newMessageArrived = false;
    }
    this._selected = selected;
  }
  setNewMessageArrived(newMessageArrived) {
    if (this.selected) {
      this._newMessageArrived = false;
    } else {
      this._newMessageArrived = newMessageArrived;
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
  set view(view) {
    this._view = view;
  }
};
