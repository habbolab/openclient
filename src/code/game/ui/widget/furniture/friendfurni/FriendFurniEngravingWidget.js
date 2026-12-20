var FriendFurniEngravingWidget = class extends RoomWidgetBase {
  static {
    __name(this, "FriendFurniEngravingWidget");
  }
  _stuffId = -1;
  _engravingView = null;
  get stuffId() {
    return this._stuffId;
  }
  get engravingWidgetHandler() {
    return this._handler;
  }
  constructor(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager) {
    super(roomWidgetHandler, windowManagerComponent, assetLibraryCollection, localizationManager);
    this.engravingWidgetHandler.widget = this;
  }
  open(stuffId, friendFurniType, stringArrayStuffData) {
    switch ((this.close(this._stuffId), (this._stuffId = stuffId), friendFurniType)) {
      case FriendFurniTypeEnum.LOVE_LOCK:
        this._engravingView = new LoveLockEngravingView(this, stringArrayStuffData);
        break;
      case FriendFurniTypeEnum.WILD_WEST_WANTED:
        this._engravingView = new WildWestEngravingView(this, stringArrayStuffData);
        break;
      case FriendFurniTypeEnum.HALLOWEEN_ENGRAVING:
        this._engravingView = new HabboweenEngravingView(this, stringArrayStuffData);
        break;
      case FriendFurniTypeEnum.CARVE_A_TREE:
      case FriendFurniTypeEnum.FRIENDS_PORTRAIT:
      default:
        this._engravingView = null;
        break;
    }
    this._engravingView?.open();
  }
  close(stuffId) {
    if (stuffId === this._stuffId && this._engravingView != null) {
      this._engravingView.dispose();
      this._engravingView = null;
      this._stuffId = -1;
    }
  }
};
