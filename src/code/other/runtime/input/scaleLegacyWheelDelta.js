function scaleLegacyWheelDelta(delta) {
  return !Number.isFinite(delta) || delta === 0 ? 0 : delta / legacyWheelDeltaDivisor;
}
__name(scaleLegacyWheelDelta, "scaleLegacyWheelDelta");
