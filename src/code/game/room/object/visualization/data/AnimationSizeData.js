var AnimationSizeData = class extends SizeData {
  static {
    __name(this, "AnimationSizeData");
  }
  _animations = new HabboMap();
  _animationIds = [];
  dispose() {
    super.dispose();
    if (this._animations != null) {
      for (let i = 0; i < this._animations.length; i++) this._animations.getWithIndex(i)?.dispose();
      this._animations.dispose();
      this._animations = null;
    }
  }
  defineAnimations(xml) {
    if (xml == null) return true;
    let requiredAttributes = ["id"];
    for (let animationXml of xml.child("animation").toArray()) {
      if (
        !(animationXml instanceof Object) ||
        !("attribute" in animationXml) ||
        !XMLValidator.checkRequiredAttributes(animationXml, requiredAttributes)
      )
        return false;
      let animationElement = animationXml;
      let animationId = Number.parseInt(String(animationElement.attribute("id") ?? "0"), 10);
      let isTransition = false;
      let transitionTo = String(animationElement.attribute("transitionTo") ?? "");
      if (transitionTo.length > 0) {
        animationId = FurnitureAnimationData.getTransitionToAnimationId(Number.parseInt(transitionTo, 10));
        isTransition = true;
      }
      let transitionFrom = String(animationElement.attribute("transitionFrom") ?? "");
      if (transitionFrom.length > 0) {
        animationId = FurnitureAnimationData.getTransitionFromAnimationId(Number.parseInt(transitionFrom, 10));
        isTransition = true;
      }
      let animationData = this.createAnimationData();
      if (!animationData.initialize(animationElement)) {
        animationData.dispose();
        return false;
      }
      let immediateChangeFrom = String(animationElement.attribute("immediateChangeFrom") ?? "");
      if (immediateChangeFrom.length > 0) {
        let immediateChanges = [];
        for (let idText of immediateChangeFrom.split(",")) {
          let immediateChangeId = Number.parseInt(idText, 10);
          if (!Number.isNaN(immediateChangeId) && !immediateChanges.includes(immediateChangeId)) {
            immediateChanges.push(immediateChangeId);
          }
        }
        animationData.setImmediateChanges(immediateChanges);
      }
      this._animations.add(animationId, animationData);
      if (!isTransition) {
        this._animationIds.push(animationId);
      }
    }
    return true;
  }
  hasAnimation(animationId) {
    return this._animations.getValue(animationId) != null;
  }
  getAnimationCount() {
    return this._animationIds.length;
  }
  getAnimationId(index) {
    let animationCount = this.getAnimationCount();
    return index >= 0 && animationCount > 0 ? (this._animationIds[index % animationCount] ?? 0) : 0;
  }
  isImmediateChange(animationId, currentAnimationId) {
    return this._animations.getValue(animationId)?.isImmediateChange(currentAnimationId) ?? false;
  }
  getStartFrame(animationId, direction) {
    return this._animations.getValue(animationId)?.getStartFrame(direction) ?? 0;
  }
  getFrame(animationId, direction, layerId, frameCounter) {
    return this._animations.getValue(animationId)?.getFrame(direction, layerId, frameCounter) ?? null;
  }
  getFrameFromSequence(animationId, direction, layerId, sequenceId, sequenceOffset, frameCounter) {
    return (
      this._animations
        .getValue(animationId)
        ?.getFrameFromSequence(direction, layerId, sequenceId, sequenceOffset, frameCounter) ?? null
    );
  }
  createAnimationData() {
    return new FurnitureAnimationData();
  }
};
