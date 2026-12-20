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
  set container(container) {
    this._container = container;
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
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CREDITFURNI_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let furniMessage = roomWidgetMessage;
        let roomObject = this._container?.roomEngine?.getRoomObject(
          furniMessage.roomId,
          furniMessage.id,
          furniMessage.category,
        );
        if (roomObject == null || !this._container?.isOwnerOfFurniture(roomObject)) return null;
        let model = roomObject.getModel();
        if (model == null) return null;
        let number = model.getNumber(RoomObjectVariableEnum.FURNITURE_CREDIT_VALUE);
        let isNftCredit = model.getString(RoomObjectVariableEnum.FURNITURE_NFT_CREDIT) === "true";
        if (isNftCredit && !(this._container.config?.getBoolean("nft.credit.converting.enabled") ?? false)) return null;
        this._container.events?.dispatchEvent?.(
          new RoomWidgetCreditFurniUpdateEvent(
            RoomWidgetCreditFurniUpdateEvent.UPDATE_CREDIT_FURNI,
            furniMessage.id,
            number,
            isNftCredit,
          ),
        );
        break;
      }
      case RoomWidgetCreditFurniRedeemMessage.REDEEM: {
        if (!(roomWidgetMessage instanceof RoomWidgetCreditFurniRedeemMessage)) break;
        let redeemMessage = roomWidgetMessage;
        this._container?.roomSession?.sendCreditFurniRedeemMessage(redeemMessage.objectId);
        break;
      }
    }
    return null;
  }
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  update() {}
};
