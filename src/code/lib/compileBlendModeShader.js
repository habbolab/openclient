function compileBlendModeShader(i) {
  let { source: e, functions: t, main: r } = i;
  return e.replace("{FUNCTIONS}", t).replace("{MAIN}", r);
}
__name(compileBlendModeShader, "compileBlendModeShader");
initExtensions();
