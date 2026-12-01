var TeleportRelinkView = class TeleportRelinkView {
  constructor(e, t, r, a, s) {
    this._host = e;
    this._container = t;
    this._connection = r;
    this._roomId = a;
    this._claimedSourceId = s;
  }
  static {
    __name(this, "TeleportRelinkView");
  }
  _window = null;
  _selector = null;
  _confirm = null;
  _targets = [];
  _purchasePending = false;
  _result = new TeleportRelinkResultMessageEvent((e) => {
    if (e instanceof TeleportRelinkResultMessageEvent) {
      this.onResult(e);
    }
  });
  static getRelinkableName(e, t) {
    if (t == null || !e.isOwnerOfFurniture(t)) return null;
    let r = t.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
    let a = r == null ? null : e.sessionDataManager?.getFloorItemData(r);
    return a?.canRelink === true ? a.localizedName || a.className : null;
  }
  get isOpen() {
    return this._window != null;
  }
  open() {
    let e = this._container.roomEngine;
    let t = this._host.assets?.getAssetByName("teleport_relink_xml")?.content;
    if (e == null || !(t instanceof xmlFactory)) return false;
    let r = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let a = e.getRoomObjectCount(this._roomId, r);
    for (let o = 0; o < a; o++) {
      let d = e.getRoomObjectWithIndex(this._roomId, o, r);
      if (d == null || d.getId() === this._claimedSourceId) continue;
      let c = TeleportRelinkView.getRelinkableName(this._container, d);
      if (c != null) {
        let f = d.getLocation();
        let l = f != null ? ` (${f.x}, ${f.y})` : "";
        this._targets.push({ id: d.getId(), label: `${c}${l} #${d.getId()}` });
      }
    }
    this._window = this._host.windowManager?.buildFromXML(t, 1);
    this._selector = this._window?.findChildByName("teleport_relink_target");
    this._confirm = this._window?.findChildByName("teleport_relink_confirm") ?? null;
    if (this._window == null || this._selector == null || this._confirm == null) {
      this.dispose();
      return false;
    }
    this._window.caption = this.text("teleport.relink", "Relink teleport");
    this._window.center();
    let s = this._window.findChildByName("teleport_relink_label");
    if (s != null) {
      s.caption =
        this._targets.length > 0
          ? this.text("teleport.relink.select", "Choose another teleport in this room.")
          : this.text("teleport.relink.none", "No other eligible teleports in this room.");
    }
    this._selector.populate([
      this.text("teleport.relink.select.target", "Select teleport"),
      ...this._targets.map((o) => o.label),
    ]);
    this._selector.selection = 0;
    if (this._targets.length === 0) {
      this._selector.disable();
    }
    this._confirm.caption = this.text("teleport.relink", "Relink");
    this._confirm.disable();
    this._window.procedure = this.onWindowEvent;
    this._connection.addMessageEvent(this._result);
    e.events.addEventListener?.(RoomEngineObjectEvent.SELECTED, this.onObjectSelected);
    return true;
  }
  dispose() {
    this._connection.removeMessageEvent(this._result);
    this._container.roomEngine?.events.removeEventListener?.(RoomEngineObjectEvent.SELECTED, this.onObjectSelected);
    this._window?.dispose();
    this._window = null;
    this._selector = null;
    this._confirm = null;
    this._targets = [];
    this._purchasePending = false;
  }
  text(e, t) {
    return this._host.localizations?.getLocalization(e, t) ?? t;
  }
  onObjectSelected = __name((e) => {
    if (
      !(e instanceof RoomEngineObjectEvent) ||
      this._purchasePending ||
      this._selector == null ||
      e.roomId !== this._roomId ||
      e.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let t = this._targets.findIndex((r) => r.id === e.objectId);
    if (t >= 0) {
      this._selector.selection = t + 1;
      this._confirm?.enable();
    }
  }, "onObjectSelected");
  onWindowEvent = __name((e, t) => {
    if (!(!(e instanceof WindowEvent) || this._purchasePending)) {
      if (e.type === WindowMouseEvent.CLICK && t === this._confirm) {
        this.submit();
      } else {
        if (
          e.type === WindowMouseEvent.CLICK &&
          this._window != null &&
          (t === this._window.findChildByTag("close") || t === this._window.findChildByName("teleport_relink_cancel"))
        ) {
          this.dispose();
        } else {
          if (e.type === WindowEvent.WINDOW_EVENT_SELECTED && t === this._selector) {
            if ((this._selector?.selection ?? 0) > 0) {
              this._confirm?.enable();
            } else {
              this._confirm?.disable();
            }
          }
        }
      }
    }
  }, "onWindowEvent");
  submit() {
    let e = this._targets[(this._selector?.selection ?? 0) - 1];
    if (e == null || this._container.roomSession?.roomId !== this._roomId) return;
    let t = this._container.roomEngine;
    let r = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let a = t?.getRoomObject(this._roomId, this._claimedSourceId, r) ?? null;
    let s = t?.getRoomObject(this._roomId, e.id, r) ?? null;
    if (
      TeleportRelinkView.getRelinkableName(this._container, a) == null ||
      TeleportRelinkView.getRelinkableName(this._container, s) == null
    ) {
      this.dispose();
      this.showResult(false);
      return;
    }
    this._purchasePending = this._connection.send(new RelinkTeleportMessageComposer(this._claimedSourceId, e.id));
    if (this._purchasePending) {
      this._confirm?.disable();
      this._selector?.disable();
    }
  }
  onResult(e) {
    if (this._purchasePending) {
      let { success: t } = e.getParser();
      this.dispose();
      this.showResult(t);
    }
  }
  showResult(e) {
    this._host.windowManager?.alert(
      this.text("teleport.relink", "Relink teleport"),
      e
        ? this.text("teleport.relink.success", "Teleports linked.")
        : this.text("teleport.relink.failure", "The teleports could not be linked."),
      0,
      null,
    );
  }
};
