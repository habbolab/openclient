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
  _result = new TeleportRelinkResultMessageEvent((event) => {
    if (event instanceof TeleportRelinkResultMessageEvent) {
      this.onResult(event);
    }
  });
  static getRelinkableName(container, roomObject) {
    if (roomObject == null || !container.isOwnerOfFurniture(roomObject)) return null;
    let number = roomObject.getModel()?.getNumber(RoomObjectVariableEnum.FURNITURE_TYPE_ID);
    let furniData = number == null ? null : container.sessionDataManager?.getFloorItemData(number);
    return furniData?.canRelink === true ? furniData.localizedName || furniData.className : null;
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
        let locationText = location != null ? ` (${location.x}, ${location.y})` : "";
        this._targets.push({
          id: roomObjectWithIndex.getId(),
          label: `${relinkableName}${locationText} #${roomObjectWithIndex.getId()}`,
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
    let teleportRelinkLabel = this._window.findChildByName("teleport_relink_label");
    if (teleportRelinkLabel != null) {
      teleportRelinkLabel.caption =
        this._targets.length > 0
          ? this.text("teleport.relink.select", "Choose another teleport in this room.")
          : this.text("teleport.relink.none", "No other eligible teleports in this room.");
    }
    this._selector.populate([
      this.text("teleport.relink.select.target", "Select teleport"),
      ...this._targets.map((target) => target.label),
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
  text(key, defaultText) {
    return this._host.localizations?.getLocalization(key, defaultText) ?? defaultText;
  }
  onObjectSelected = __name((event) => {
    if (
      !(event instanceof RoomEngineObjectEvent) ||
      this._purchasePending ||
      this._selector == null ||
      event.roomId !== this._roomId ||
      event.category !== RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE
    )
      return;
    let index = this._targets.findIndex((target) => target.id === event.objectId);
    if (index >= 0) {
      this._selector.selection = index + 1;
      this._confirm?.enable();
    }
  }, "onObjectSelected");
  onWindowEvent = __name((event, target) => {
    if (!(!(event instanceof WindowEvent) || this._purchasePending)) {
      if (event.type === WindowMouseEvent.CLICK && target === this._confirm) {
        this.submit();
      } else {
        if (
          event.type === WindowMouseEvent.CLICK &&
          this._window != null &&
          (target === this._window.findChildByTag("close") ||
            target === this._window.findChildByName("teleport_relink_cancel"))
        ) {
          this.dispose();
        } else {
          if (event.type === WindowEvent.WINDOW_EVENT_SELECTED && target === this._selector) {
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
    let target = this._targets[(this._selector?.selection ?? 0) - 1];
    if (target == null || this._container.roomSession?.roomId !== this._roomId) return;
    let roomEngine = this._container.roomEngine;
    let OBJECT_CATEGORY_FURNITURE = RoomObjectCategoryEnum.OBJECT_CATEGORY_FURNITURE;
    let roomObject = roomEngine?.getRoomObject(this._roomId, this._claimedSourceId, OBJECT_CATEGORY_FURNITURE) ?? null;
    let targetRoomObject = roomEngine?.getRoomObject(this._roomId, target.id, OBJECT_CATEGORY_FURNITURE) ?? null;
    if (
      TeleportRelinkView.getRelinkableName(this._container, roomObject) == null ||
      TeleportRelinkView.getRelinkableName(this._container, targetRoomObject) == null
    ) {
      this.dispose();
      this.showResult(false);
      return;
    }
    this._purchasePending = this._connection.send(new RelinkTeleportMessageComposer(this._claimedSourceId, target.id));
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
  showResult(success) {
    this._host.windowManager?.alert(
      this.text("teleport.relink", "Relink teleport"),
      success
        ? this.text("teleport.relink.success", "Teleports linked.")
        : this.text("teleport.relink.failure", "The teleports could not be linked."),
      0,
      null,
    );
  }
};
