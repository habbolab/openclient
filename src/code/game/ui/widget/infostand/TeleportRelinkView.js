var TeleportRelinkView = class TeleportRelinkView {
  constructor(host, container, connection, roomId, claimedSourceId) {
    this._host = host;
    this._container = container;
    this._connection = connection;
    this._roomId = roomId;
    this._claimedSourceId = claimedSourceId;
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
    let number = t.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
    let a = number == null ? null : e.sessionDataManager?.getFloorItemData(number);
    return a?.canRelink === true ? a.localizedName || a.className : null;
  }
  get isOpen() {
    return this._window != null;
  }
  open() {
    let roomEngine = this._container.roomEngine;
    let content = this._host.assets?.getAssetByName("teleport_relink_xml")?.content;
    if (roomEngine == null || !(content instanceof xmlFactory)) return false;
    let OBJECT_CATEGORY_FURNITURE = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let roomObjectCount = roomEngine.getRoomObjectCount(this._roomId, OBJECT_CATEGORY_FURNITURE);
    for (let i = 0; i < roomObjectCount; i++) {
      let roomObjectWithIndex = roomEngine.getRoomObjectWithIndex(this._roomId, i, OBJECT_CATEGORY_FURNITURE);
      if (roomObjectWithIndex == null || roomObjectWithIndex.getId() === this._claimedSourceId) continue;
      let relinkableName = TeleportRelinkView.getRelinkableName(this._container, roomObjectWithIndex);
      if (relinkableName != null) {
        let location = roomObjectWithIndex.getLocation();
        let l = location != null ? ` (${location.x}, ${location.y})` : "";
        this._targets.push({
          id: roomObjectWithIndex.getId(),
          label: `${relinkableName}${l} #${roomObjectWithIndex.getId()}`,
        });
      }
    }
    this._window = this._host.windowManager?.buildFromXML(content, 1);
    this._selector = this._window?.findChildByName("teleport_relink_target");
    this._confirm = this._window?.findChildByName("teleport_relink_confirm") ?? null;
    if (this._window == null || this._selector == null || this._confirm == null) {
      this.dispose();
      return false;
    }
    this._window.caption = this.text("teleport.relink", "Relink teleport");
    this._window.center();
    let childByName = this._window.findChildByName("teleport_relink_label");
    if (childByName != null) {
      childByName.caption =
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
    roomEngine.events.addEventListener?.(RoomEngineObjectEvent.SELECTED, this.onObjectSelected);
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
    let index = this._targets.findIndex((r) => r.id === e.objectId);
    if (index >= 0) {
      this._selector.selection = index + 1;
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
    let roomEngine = this._container.roomEngine;
    let OBJECT_CATEGORY_FURNITURE = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let roomObject = roomEngine?.getRoomObject(this._roomId, this._claimedSourceId, OBJECT_CATEGORY_FURNITURE) ?? null;
    let roomObject2 = roomEngine?.getRoomObject(this._roomId, e.id, OBJECT_CATEGORY_FURNITURE) ?? null;
    if (
      TeleportRelinkView.getRelinkableName(this._container, roomObject) == null ||
      TeleportRelinkView.getRelinkableName(this._container, roomObject2) == null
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
  onResult(event) {
    if (this._purchasePending) {
      let { success: parser } = event.getParser();
      this.dispose();
      this.showResult(parser);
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
