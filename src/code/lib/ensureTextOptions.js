function ensureTextOptions(i, e) {
  let t = i[0] ?? {};
  if (typeof t == "string" || i[1]) {
    deprecation(v8_0_0, `use new ${e}({ text: "hi!", style }) instead`);
    t = { text: t, style: i[1] };
  }
  return t;
}
__name(ensureTextOptions, "ensureTextOptions");
initColor();
initRectangle();
initCanvasPool();
initDOMAdapter();
initPow2();
initRectangle();
