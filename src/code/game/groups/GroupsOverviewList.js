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
  getRow(entry) {
    let row = GroupsOverviewList._r88860856850bc9.pop() ?? new GroupsOverviewListItem(this._template);
    row.initialize(this._controller, entry);
    return row;
  }
  _r0ac601c0d7e5f9(entries) {
    this.clear();
    for (let entry of entries) {
      let row = this.getRow(entry);
      this._rows.push(row);
      this.list.addListItem(row.window);
    }
    this._r50f1d8da258b80();
    this.list.scrollV = 0;
  }
  _r1a725ed4733423(entry) {
    let row = this.getRow(entry);
    this._rows.unshift(row);
    this.list.addListItemAt(row.window, 0);
    this._r50f1d8da258b80();
  }
  recycle(row) {
    this.list.removeListItem(row.window);
    row.recycle();
    GroupsOverviewList._r88860856850bc9.push(row);
  }
  clear() {
    this._rows.forEach((row) => this.recycle(row));
    this._rows.length = 0;
  }
  _rde1a57a0731286(groupId) {
    let index = this._rows.findIndex((row) => row._reaf86645649809 === groupId);
    if (!(index < 0)) {
      this.recycle(this._rows[index]);
      this._rows.splice(index, 1);
      this._r50f1d8da258b80();
    }
  }
  _r50f1d8da258b80() {
    let rowWidth = this._template.width + (this.list.isScrollBarVisible ? 0 : 10);
    for (let row of this._rows) row.window.width = rowWidth;
  }
  _rc89e32e6426729(groupId, disabled) {
    this._rows
      .find((row) => row._reaf86645649809 === groupId)
      ?._rc89e32e6426729(disabled || this._controller._re290057eafffdf);
  }
  _r4c8bc238756907() {
    for (let row of this._rows)
      row._rc89e32e6426729(
        this._controller._re290057eafffdf || this._controller._r1e2c504e096f51(row._reaf86645649809),
      );
  }
  _ra95c81d45e15ff(summary) {
    this._rows.find((row) => row.groupId === summary.groupId)?._ra95c81d45e15ff(summary);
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
