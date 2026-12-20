function normalize(vector) {
  let length = vector.length;
  if (length > 0) {
    vector.div(length);
  }
}
__name(normalize, "normalize");
