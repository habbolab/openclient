var FurnitureRandomTeleportLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureRandomTeleportLogic");
  }
  get contextMenu() {
    return FurnitureContextMenuTypeEnum.RANDOM_TELEPORT;
  }
};
