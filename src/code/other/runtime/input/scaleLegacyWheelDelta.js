function scaleLegacyWheelDelta(i) {
  return !Number.isFinite(i) || i === 0 ? 0 : i / legacyWheelDeltaDivisor;
}
__name(scaleLegacyWheelDelta, "scaleLegacyWheelDelta");
