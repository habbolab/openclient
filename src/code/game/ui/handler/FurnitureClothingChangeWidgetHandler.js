var FurnitureClothingChangeWidgetHandler = class FurnitureClothingChangeWidgetHandler {
  static {
    __name(this, "FurnitureClothingChangeWidgetHandler");
  }
  static DEFAULT_BOY_CLOTHES = "hd-99999-99999.lg-270-62";
  static DEFAULT_GIRL_CLOTHES = "hd-99999-99999.ch-630-62.lg-695-62";
  static MALE = "M";
  static FEMALE = "F";
  _previewerDisposed = false;
  _container = null;
  _objectId = -1;
  get disposed() {
    return this._previewerDisposed;
  }
  get type() {
    return RoomWidgetEnum.CLOTHING_CHANGE;
  }
  set container(container) {
    this._container = container;
  }
  dispose() {
    this._container?.avatarEditor?.close(AvatarEditorInstanceId.FURNITURE_AVATAR_EDITOR);
    this._previewerDisposed = true;
    this._container = null;
  }
  getWidgetMessages() {
    return [
      RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CLOTHING_CHANGE_WIDGET,
      RoomWidgetClothingChangeMessage.REQUEST_EDITOR,
      RoomWidgetAvatarEditorMessage.WIDGET_MESSAGE_OPEN_AVATAR_EDITOR,
    ];
  }
  processWidgetMessage(roomWidgetMessage) {
    switch (roomWidgetMessage.type) {
      case RoomWidgetFurniToWidgetMessage.WIDGET_MESSAGE_REQUEST_CLOTHING_CHANGE_WIDGET: {
        if (!(roomWidgetMessage instanceof RoomWidgetFurniToWidgetMessage)) break;
        let furniMessage = roomWidgetMessage;
        if (
          this._container?.roomEngine
            ?.getRoomObject(furniMessage.roomId, furniMessage.id, furniMessage.category)
            ?.getModel() == null
        )
          return null;
        if (
          (this._container?.roomSession?.isRoomOwner ?? false) ||
          (this._container?.sessionDataManager?.isAnyRoomController ?? false) ||
          (this._container?.roomSession?.roomControllerLevel ?? RoomControllerLevelEnum.NOT_CONTROLLER) >=
            RoomControllerLevelEnum.ROOM_CONTROLLER
        ) {
          this._container?.events?.dispatchEvent?.(
            new RoomWidgetClothingChangeUpdateEvent(
              RoomWidgetClothingChangeUpdateEvent.SHOW_GENDER_SELECTION,
              furniMessage.id,
              furniMessage.category,
              furniMessage.roomId,
            ),
          );
        }
        break;
      }
      case RoomWidgetClothingChangeMessage.REQUEST_EDITOR: {
        if (!(roomWidgetMessage instanceof RoomWidgetClothingChangeMessage)) break;
        let clothingMessage = roomWidgetMessage;
        let model = this._container?.roomEngine
          ?.getRoomObject(clothingMessage.roomId, clothingMessage.objectId, clothingMessage.objectCategory)
          ?.getModel();
        if (model == null || this._container?.avatarEditor == null) return null;
        this._objectId = clothingMessage.objectId;
        let gender = FurnitureClothingChangeWidgetHandler.MALE;
        let clothes = model.getString(RoomObjectVariableEnum.FURNITURE_CLOTHING_BOY);
        if (clothes == null || clothes === "") {
          clothes = FurnitureClothingChangeWidgetHandler.DEFAULT_BOY_CLOTHES;
        }
        if (clothingMessage.gender === FurnitureClothingChangeWidgetHandler.FEMALE) {
          gender = FurnitureClothingChangeWidgetHandler.FEMALE;
          clothes = model.getString(RoomObjectVariableEnum.FURNITURE_CLOTHING_GIRL);
          if (clothes == null || clothes === "") {
            clothes = FurnitureClothingChangeWidgetHandler.DEFAULT_GIRL_CLOTHES;
          }
        }
        if (
          this._container.avatarEditor.openEditor(
            AvatarEditorInstanceId.FURNITURE_AVATAR_EDITOR,
            this,
            [AvatarEditorFigureCategory.TORSO, AvatarEditorFigureCategory.LEGS],
            false,
            "${widget.furni.clothingchange.editor.title}",
          ) != null
        ) {
          this._container.avatarEditor.loadAvatarInEditor(
            AvatarEditorInstanceId.FURNITURE_AVATAR_EDITOR,
            clothes,
            gender,
            HabboClubLevelEnum.NO_CLUB,
          );
          this._container.events?.dispatchEvent?.(
            new RoomWidgetClothingChangeUpdateEvent(
              RoomWidgetClothingChangeUpdateEvent.SHOW_GENDER_SELECTION,
              clothingMessage.objectId,
              clothingMessage.objectCategory,
              clothingMessage.roomId,
            ),
          );
        }
        break;
      }
    }
    return null;
  }
  update() {}
  getProcessedEvents() {
    return [];
  }
  processEvent(event) {}
  saveFigure(figureString, gender) {
    if (this._container != null) {
      this._container.roomSession?.sendUpdateClothingChangeFurniture(this._objectId, gender, figureString);
      this._container.avatarEditor?.close(AvatarEditorInstanceId.FURNITURE_AVATAR_EDITOR);
    }
  }
};
