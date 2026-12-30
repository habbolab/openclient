function stop_(offsetMinutes, city, motif, australia = false) {
  return { city, motif, australia, start: Date.UTC(2027, 0, 1) - offsetMinutes * 6e4 - 3e4 };
}
__name(stop_, "stop");
