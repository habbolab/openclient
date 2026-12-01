var FurnitureCreditWidgetHandler = class {
  static {
    __name(this, "FurnitureCreditWidgetHandler");
  }
  _previewerDisposed = false;
  _container = null;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.FURNI_CREDIT_WIDGET;
  }
  set container(e) {
    this._container = e;
  }
  dispose() {
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CREDITFURNI_WIDGET,
      RoomWidgetCreditFurniRedeemMessage.REDEEM,
    ];
  }
  processWidgetMessage(e) {
    switch (e.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CREDITFURNI_WIDGET: {
        if (!(e instanceof RoomWidgetFurniToWidgetMessage)) break;
        let t = e;
        let r = this._container?.roomEngine?.getRoomObject(t.roomId, t.id, t.category);
        if (r == null || !this._container?.isOwnerOfFurniture(r)) return null;
        let a = r.getModel();
        if (a == null) return null;
        let s = a.getNumber(RoomObjectVariableEnum.FURNITURE_CREDIT_VALUE);
        let o = a.getString(RoomObjectVariableEnum.FURNITURE_NFT_CREDIT) === "true";
        if (o && !(this._container.config?.getBoolean("nft.credit.converting.enabled") ?? false)) return null;
        this._container.events?.dispatchEvent?.(
          new RoomWidgetCreditFurniUpdateEvent(RoomWidgetCreditFurniUpdateEvent.UPDATE_CREDIT_FURNI, t.id, s, o),
        );
        break;
      }
      case RoomWidgetCreditFurniRedeemMessage.REDEEM: {
        if (!(e instanceof RoomWidgetCreditFurniRedeemMessage)) break;
        let t = e;
        this._container?.roomSession?.sendCreditFurniRedeemMessage(t.objectId);
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(e) {}
  update() {}
};
