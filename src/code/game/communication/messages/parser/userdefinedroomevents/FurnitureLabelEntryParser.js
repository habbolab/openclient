var FurnitureLabelEntryParser = class {
  static {
    __name(this, "FurnitureLabelEntryParser");
  }
  static parse(wrapper) {
    let type = wrapper.readInteger();
    let furnitureId = wrapper.readInteger();
    let text = wrapper.readString();
    if (type === FurnitureLabelData.TYPE_LABEL)
      return new FurnitureLabelData(
        furnitureId,
        text,
        type,
        wrapper.readInteger(),
        wrapper.readInteger(),
        wrapper.readBoolean(),
      );
    if (type !== FurnitureLabelData.TYPE_REGION) return null;
    let description = wrapper.readString();
    let xOffset = wrapper.readInteger();
    let yOffset = wrapper.readInteger();
    let minWidth = wrapper.readInteger();
    let minHeight = wrapper.readInteger();
    let color = wrapper.readString();
    let areaCount = wrapper.readInteger();
    if (areaCount < 0) return null;
    let areas = [];
    for (let i = 0; i < areaCount; i++)
      areas.push(
        new FlashRectangle(wrapper.readInteger(), wrapper.readInteger(), wrapper.readInteger(), wrapper.readInteger()),
      );
    return new FurnitureRegionData(furnitureId, text, description, xOffset, yOffset, minWidth, minHeight, color, areas);
  }
};
