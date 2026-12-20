var FurnitureAnimationData = class FurnitureAnimationData {
  static {
    __name(this, "AnimationData");
  }
  static DEFAULT_FRAME_NUMBER = 0;
  static TRANSITION_TO_ANIMATION_OFFSET = 1e6;
  static TRANSITION_FROM_ANIMATION_OFFSET = 2e6;
  _layers = new HabboMap();
  _frameCount = -1;
  _randomStart = false;
  _immediateChanges = null;
  static getTransitionToAnimationId(animationId) {
    return FurnitureAnimationData.TRANSITION_TO_ANIMATION_OFFSET + animationId;
  }
  static getTransitionFromAnimationId(animationId) {
    return FurnitureAnimationData.TRANSITION_FROM_ANIMATION_OFFSET + animationId;
  }
  static isTransitionToAnimation(animationId) {
    return (
      animationId >= FurnitureAnimationData.TRANSITION_TO_ANIMATION_OFFSET &&
      animationId < FurnitureAnimationData.TRANSITION_FROM_ANIMATION_OFFSET
    );
  }
  static isTransitionFromAnimation(animationId) {
    return animationId >= FurnitureAnimationData.TRANSITION_FROM_ANIMATION_OFFSET;
  }
  dispose() {
    if (this._layers != null) {
      for (let i = 0; i < this._layers.length; i++) this._layers.getWithIndex(i)?.dispose();
      this._layers.dispose();
      this._layers = null;
    }
    this._immediateChanges = null;
  }
  setImmediateChanges(immediateChanges) {
    this._immediateChanges = immediateChanges;
  }
  isImmediateChange(currentAnimationId) {
    return this._immediateChanges?.includes(currentAnimationId) ?? false;
  }
  getStartFrame(direction) {
    return this._randomStart ? Math.floor(Math.random() * this._frameCount) : 0;
  }
  initialize(xml) {
    let randomStart = Number(String(xml.attribute("randomStart") ?? "")) | 0;
    this._randomStart = randomStart !== 0;
    let requiredAttributes = ["id"];
    for (let layerItem of xml.child("animationLayer").toArray()) {
      if (
        !(layerItem instanceof Object) ||
        !("attribute" in layerItem) ||
        !XMLValidator.checkRequiredAttributes(layerItem, requiredAttributes)
      )
        return false;
      let layerXml = layerItem;
      let layerId = Number.parseInt(String(layerXml.attribute("id") ?? "0"), 10);
      let loopCount = this.getIntAttribute(layerXml, "loopCount", 1);
      let frameRepeat = this.getIntAttribute(layerXml, "frameRepeat", 1);
      let isRandom = this.getIntAttribute(layerXml, "random", 0) !== 0;
      if (!this.addLayer(layerId, loopCount, frameRepeat, isRandom, layerXml)) return false;
    }
    return true;
  }
  getFrame(direction, layerId, frameCounter) {
    return this._layers.getValue(layerId)?.getFrame(direction, frameCounter) ?? null;
  }
  getFrameFromSequence(direction, layerId, sequenceIndex, sequenceOffset, frameCounter) {
    return (
      this._layers.getValue(layerId)?.getFrameFromSequence(direction, sequenceIndex, sequenceOffset, frameCounter) ??
      null
    );
  }
  addLayer(layerId, loopCount, frameRepeat, isRandom, layerXml) {
    let furnitureAnimationLayerData = new FurnitureAnimationLayerData(
      loopCount < 0 ? 0 : loopCount,
      frameRepeat < 1 ? 1 : frameRepeat,
      isRandom,
    );
    let requiredAttributes = ["id"];
    for (let sequenceItem of layerXml.child("frameSequence").toArray()) {
      if (!(sequenceItem instanceof Object) || !("attribute" in sequenceItem)) {
        furnitureAnimationLayerData.dispose();
        return false;
      }
      let sequenceXml = sequenceItem;
      let sequenceLoopCount = this.getIntAttribute(sequenceXml, "loopCount", 1);
      let sequenceRandom = this.getIntAttribute(sequenceXml, "random", 0) !== 0;
      let frameSequence = furnitureAnimationLayerData.addFrameSequence(sequenceLoopCount, sequenceRandom);
      for (let frameItem of sequenceXml.child("frame").toArray()) {
        if (
          !(frameItem instanceof Object) ||
          !("attribute" in frameItem) ||
          !XMLValidator.checkRequiredAttributes(frameItem, requiredAttributes)
        ) {
          furnitureAnimationLayerData.dispose();
          return false;
        }
        let frameXml = frameItem;
        let frameId = this.getIntAttribute(frameXml, "id");
        let frameX = this.getIntAttribute(frameXml, "x");
        let frameY = this.getIntAttribute(frameXml, "y");
        let randomX = this.getIntAttribute(frameXml, "randomX");
        let randomY = this.getIntAttribute(frameXml, "randomY");
        let directionalOffsets = this.readDirectionalOffsets(frameXml);
        frameSequence.addFrame(frameId, frameX, frameY, randomX, randomY, directionalOffsets);
      }
      frameSequence.initialize();
    }
    furnitureAnimationLayerData.calculateLength();
    this._layers.add(layerId, furnitureAnimationLayerData);
    this._frameCount = Math.max(this._frameCount, furnitureAnimationLayerData.frameCount);
    return true;
  }
  readDirectionalOffsets(frameXml) {
    let offsetData = null;
    let offsetsXml = frameXml.child("offsets");
    if (offsetsXml.length() === 0) return null;
    let requiredAttributes = ["direction"];
    let [firstOffsets] = offsetsXml.toArray();
    if (!(firstOffsets instanceof Object) || !("child" in firstOffsets)) return null;
    let offsetsElement = firstOffsets;
    for (let offsetItem of offsetsElement.child("offset").toArray()) {
      if (
        !(offsetItem instanceof Object) ||
        !("attribute" in offsetItem) ||
        !XMLValidator.checkRequiredAttributes(offsetItem, requiredAttributes)
      )
        continue;
      let offsetXml = offsetItem;
      let direction = this.getIntAttribute(offsetXml, "direction");
      let offsetX = this.getIntAttribute(offsetXml, "x");
      let offsetY = this.getIntAttribute(offsetXml, "y");
      if (offsetData == null) {
        offsetData = new DirectionalOffsetData();
      }
      offsetData.setOffset(direction, offsetX, offsetY);
    }
    return offsetData;
  }
  getIntAttribute(xml, name, defaultValue = 0) {
    let value = String(xml.attribute(name) ?? "");
    return value.length > 0 ? Number.parseInt(value, 10) : defaultValue;
  }
};
