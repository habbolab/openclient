var GroupsOverviewList = class GroupsOverviewList {
  constructor(controller, container) {
    this._controller = controller;
    this._container = container;
    this._template = this.list.removeListItemAt(0);
  }
  static {
    __name(this, "GroupsOverviewList");
  }
  static _r88860856850bc9 = [];
  _rows = [];
  _template;
  _disposed = false;
  getRow(e) {
    let t = GroupsOverviewList._r88860856850bc9.pop() ?? new GroupsOverviewListItem(this._template);
    t.initialize(this._controller, e);
    return t;
  }
  _r0ac601c0d7e5f9(e) {
    this.clear();
    for (let t of e) {
      let row = this.getRow(t);
      this._rows.push(row);
      this.list.addListItem(row.window);
    }
    this._r50f1d8da258b80();
    this.list.scrollV = 0;
  }
  _r1a725ed4733423(e) {
    let row = this.getRow(e);
    this._rows.unshift(row);
    this.list.addListItemAt(row.window, 0);
    this._r50f1d8da258b80();
  }
  recycle(e) {
    this.list.removeListItem(e.window);
    e.recycle();
    GroupsOverviewList._r88860856850bc9.push(e);
  }
  clear() {
    this._rows.forEach((e) => this.recycle(e));
    this._rows.length = 0;
  }
  _rde1a57a0731286(e) {
    let index = this._rows.findIndex((r) => r._reaf86645649809 === e);
    if (!(index < 0)) {
      this.recycle(this._rows[index]);
      this._rows.splice(index, 1);
      this._r50f1d8da258b80();
    }
  }
  _r50f1d8da258b80() {
    let e = this._template.width + (this.list.isScrollBarVisible ? 0 : 10);
    for (let t of this._rows) t.window.width = e;
  }
  _rc89e32e6426729(e, t) {
    this._rows.find((r) => r._reaf86645649809 === e)?._rc89e32e6426729(t || this._controller._re290057eafffdf);
  }
  _r4c8bc238756907() {
    for (let e of this._rows)
      e._rc89e32e6426729(this._controller._re290057eafffdf || this._controller._r1e2c504e096f51(e._reaf86645649809));
  }
  _ra95c81d45e15ff(e) {
    this._rows.find((t) => t.groupId === e.groupId)?._ra95c81d45e15ff(e);
  }
  dispose() {
    if (!this._disposed) {
      this.clear();
      this._template.dispose();
      this._disposed = true;
    }
  }
  get disposed() {
    return this._disposed;
  }
  get list() {
    return this._container.findChildByName("groups_list");
  }
};
