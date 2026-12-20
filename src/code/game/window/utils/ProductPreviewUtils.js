var ProductPreviewUtils = class {
  static {
    __name(this, "ProductPreviewUtils");
  }
  static categoryMapping(productType, classId) {
    return productType === "S"
      ? 1
      : productType === "I"
        ? classId === 3001
          ? FurniCategory.WALL_PAPER
          : classId === 3002
            ? FurniCategory.FLOOR
            : classId === 4057
              ? FurniCategory.LANDSCAPE
              : 1
        : 1;
  }
  static createChatItemPreview(windowManager, chatStyleId, userNameOverride = null) {
    let userName = userNameOverride ?? windowManager.sessionDataManager?.userName ?? null;
    let freeFlowChat = windowManager.freeFlowChat;
    return userName != null ? (freeFlowChat?.createPreviewBitmap?.(userName, chatStyleId) ?? null) : null;
  }
};
