var GuestRoomDoorbell = class {
  constructor(navigator) {
    this._navigator = navigator;
  }
  static {
    __name(this, "GuestRoomDoorbell");
  }
  _window = null;
  _roomData = null;
  _isWaitingAtDoor = false;
  show(roomData, t = null, isWaitingAtDoor = false) {
    if (
      roomData == null ||
      ((this._roomData = roomData),
      (this._isWaitingAtDoor = isWaitingAtDoor),
      this.createWindow(),
      this._window == null)
    )
      return;
    if (t != null) {
      t.offset(-(this._window.width / 2), -(this._window.height / 2));
      this._window.setGlobalPosition(t);
    }
    this._window.visible = true;
    this._window.activate();
    let childByName = this._window.findChildByName("room_name");
    if (childByName != null) {
      childByName.text = roomData.roomName;
    }
    if (this._isWaitingAtDoor) {
      this.setText("info", "${navigator.doorbell.waiting}");
      this.setText("cancel", "${navigator.doorbell.button.cancel.entering}");
      this.showButton("ring", false);
    } else {
      this.setText("info", "${navigator.doorbell.info}");
      this.setText("cancel", "${generic.cancel}");
      this.showButton("ring", true);
    }
  }
  showWaiting() {
    if (this._roomData != null) {
      this.show(this._roomData, null, true);
    }
  }
  showNoAnswer() {
    if (this._window != null) {
      this._window.visible = true;
      this._window.activate();
      this.setText("info", "${navigator.doorbell.no.answer}");
      this.showButton("ring", false);
    }
  }
  dispose() {
    this._window?.dispose();
    this._window = null;
    this._navigator = null;
    this._roomData = null;
  }
  hide() {
    if (this._window != null) {
      this._window.visible = false;
    }
  }
  showButton(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.visible = t;
    }
  }
  createWindow() {
    if (this._window != null) return;
    let assetByName = this._navigator?.assets.getAssetByName("doorbell_xml");
    this._window = this._navigator?.windowManager.buildFromXML(assetByName?.content, 2);
    if (this._window == null) return;
    let childByName = this._window.findChildByName("ring");
    let childByName2 = this._window.findChildByName("cancel_region");
    let childByTag = this._window.findChildByTag("close");
    childByName?.addEventListener(WindowMouseEvent.CLICK, this.ringDoorbell);
    childByName2?.addEventListener(WindowMouseEvent.CLICK, this.close);
    childByTag?.addEventListener(WindowMouseEvent.CLICK, this.close);
  }
  setText(e, t) {
    let childByName = this._window?.findChildByName(e);
    if (childByName != null) {
      childByName.caption = t;
    }
  }
  ringDoorbell = __name((e) => {
    if (this._roomData != null) {
      this._navigator?.goToRoom(this._roomData.flatId, true);
      this.hide();
    }
  }, "ringDoorbell");
  close = __name((e) => {
    if (this._window != null) {
      if (this._isWaitingAtDoor) {
        this._navigator?.send(new QuitMessageComposer());
      }
      this._window.dispose();
      this._window = null;
    }
  }, "close");
};
