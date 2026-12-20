function ensureTextOptions(args, className) {
  let options = args[0] ?? {};
  if (typeof options == "string" || args[1]) {
    deprecation(v8_0_0, `use new ${className}({ text: "hi!", style }) instead`);
    options = { text: options, style: args[1] };
  }
  return options;
}
__name(ensureTextOptions, "ensureTextOptions");
initColor();
initRectangle();
initCanvasPool();
initDOMAdapter();
initPow2();
initRectangle();
