function lerp(from, to, progress) {
  return from + (to - from) * progress;
}
__name(lerp, "lerp_");
function particles(length) {
  let randomState = 1807;
  function random() {
    randomState = (Math.imul(randomState, 1664525) + 1013904223) >>> 0;
    return randomState / 4294967296;
  }
  __name(random, "random");
  return Array.from({ length }, () => {
    let angle = random() * tau;
    return {
      angle,
      angleCos: Math.cos(angle),
      angleSin: Math.sin(angle),
      delay: random(),
      radius: random(),
      drift: random(),
      size: random(),
      color: confettiColors[Math.floor(random() * confettiColors.length)],
    };
  });
}
__name(particles, "particles");
