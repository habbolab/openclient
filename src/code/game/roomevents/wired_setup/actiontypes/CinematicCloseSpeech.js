var CinematicCloseSpeech = class extends CinematicFollow {
  static {
    __name(this, "CinematicCloseSpeech");
  }
  get code() {
    return ActionTypeCodes.CINEMATIC_CLOSE_SPEECH;
  }
  mergedSelectionTitle(mergedIndex) {
    return mergedIndex === 0 ? "wiredfurni.params.cinematic.speech.speakers" : super.mergedSelectionTitle(mergedIndex);
  }
};
