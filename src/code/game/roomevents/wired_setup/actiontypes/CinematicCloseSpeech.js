var CinematicCloseSpeech = class extends CinematicFollow {
  static {
    __name(this, "CinematicCloseSpeech");
  }
  get code() {
    return ActionTypeCodes._r8e4158478e1f2d;
  }
  mergedSelectionTitle(e) {
    return e === 0 ? "wiredfurni.params.cinematic.speech.speakers" : super.mergedSelectionTitle(e);
  }
};
