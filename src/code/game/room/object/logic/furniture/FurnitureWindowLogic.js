var FurnitureWindowLogic = class extends FurnitureMultiStateLogic {
  static {
    __name(this, "FurnitureWindowLogic");
  }
  initialize(xml) {
    super.initialize(xml);
    if (xml == null || this.object == null) return;
    let maskXml = xml.child("mask");
    if (maskXml.length() === 0) return;
    let [maskNode] = maskXml.toArray();
    if (
      maskNode == null ||
      !(maskNode instanceof Object) ||
      !("attribute" in maskNode) ||
      !XMLValidator.checkRequiredAttributes(maskNode, ["type"])
    )
      return;
    let maskElement = maskNode;
    let modelController = this.object.getModelController();
    modelController.setNumber(RoomObjectVariableEnum.FURNITURE_USES_PLANE_MASK, 1, true);
    modelController.setString(
      RoomObjectVariableEnum.FURNITURE_PLANE_MASK_TYPE,
      String(maskElement.attribute("type")),
      true,
    );
  }
};
