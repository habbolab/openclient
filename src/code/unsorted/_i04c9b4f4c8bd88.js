function _i04c9b4f4c8bd88(i, e) {
  let t = __RKe.get(i);
  if (!t) return;
  let updateFigureDataMessageComposer = new UpdateFigureDataMessageComposer(t.figure, t.gender.toLowerCase());
  try {
    if (e.send(updateFigureDataMessageComposer)) {
      __RKe.delete(i);
    }
  } finally {
    updateFigureDataMessageComposer.dispose();
  }
}
__name(_i04c9b4f4c8bd88, "_i04c9b4f4c8bd88");
