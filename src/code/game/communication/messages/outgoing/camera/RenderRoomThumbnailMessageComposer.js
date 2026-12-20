var RenderRoomThumbnailMessageComposer = class extends RenderRoomMessageComposer {
  static {
    __name(this, "RenderRoomThumbnailMessageComposer");
  }
  constructor(planes, spritesData, modifiersData, roomId, topSecurityLevel) {
    super(planes, spritesData, modifiersData, roomId, topSecurityLevel);
    this.compressData();
  }
};
