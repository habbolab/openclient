var GroupsOverviewList = class GroupsOverviewList {
  constructor(controller, container) {
    this._controller = controller;
    this._container = container;
    this._template = this.list.removeListItemAt(0);
  }
  static {
    __name(this, "GroupsOverviewList");
  }
  static _recycledRows = [];
  _rows = [];
  _template;
  _disposed = false;
  getRow(entry) {
    let row = GroupsOverviewList._recycledRows.pop() ?? new GroupsOverviewListItem(this._template);
    row.initialize(this._controller, entry);
    return row;
  }
  setEntries(entries) {
    this.clear();
    for (let entry of entries) {
      let row = this.getRow(entry);
      this._rows.push(row);
      this.list.addListItem(row.window);
    }
    this.updateRowWidths();
    this.list.scrollV = 0;
  }
  addEntry(entry) {
    let row = this.getRow(entry);
    this._rows.unshift(row);
    this.list.addListItemAt(row.window, 0);
    this.updateRowWidths();
  }
  recycle(row) {
    this.list.removeListItem(row.window);
    row.recycle();
    GroupsOverviewList._recycledRows.push(row);
  }
  clear() {
    this._rows.forEach((row) => this.recycle(row));
    this._rows.length = 0;
  }
  removeInvitation(groupId) {
    let index = this._rows.findIndex((row) => row.invitationId === groupId);
    if (!(index < 0)) {
      this.recycle(this._rows[index]);
      this._rows.splice(index, 1);
      this.updateRowWidths();
    }
  }
  updateRowWidths() {
    let rowWidth = this._template.width + (this.list.isScrollBarVisible ? 0 : 10);
    for (let row of this._rows) row.window.width = rowWidth;
  }
  setActionsDisabled(groupId, disabled) {
    this._rows
      .find((row) => row.invitationId === groupId)
      ?.setActionsDisabled(disabled || this._controller.isRejectingAll);
  }
  updateActionsDisabled() {
    for (let row of this._rows)
      row.setActionsDisabled(this._controller.isRejectingAll || this._controller.isActionPending(row.invitationId));
  }
  updateGroupSummary(summary) {
    this._rows.find((row) => row.groupId === summary.groupId)?.updateGroupSummary(summary);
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
