var ProductPreviewUtils = class {
  static {
    __name(this, "ProductPreviewUtils");
  }
  static categoryMapping(e, t) {
    return e === "S"
      ? 1
      : e === "I"
        ? t === 3001
          ? FurniCategory.WALL_PAPER
          : t === 3002
            ? FurniCategory.FLOOR
            : t === 4057
              ? FurniCategory.LANDSCAPE
              : 1
        : 1;
  }
  static createChatItemPreview(e, t, r = null) {
    let a = r ?? e.sessionDataManager?.userName ?? null;
    let freeFlowChat = e.freeFlowChat;
    return a != null ? (freeFlowChat?.createPreviewBitmap?.(a, t) ?? null) : null;
  }
};
