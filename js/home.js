/**
 * CU Robotics - Homepage
 * The hero shows a still of the robot, then swaps in the spinning version
 * once it has loaded. Visitors who ask for reduced motion or data saving
 * keep the still.
 */

document.addEventListener('DOMContentLoaded', () => {
  const robot = document.querySelector('.hero-robot');
  if (!robot) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || navigator.connection?.saveData) return;

  const still = robot.src;
  const spin = new Image();
  spin.src = window.innerWidth <= 760 ? robot.dataset.spinSmall : robot.dataset.spin;

  spin.addEventListener('load', () => {
    if (!reducedMotion.matches) robot.src = spin.src;
  });

  reducedMotion.addEventListener('change', () => {
    robot.src = reducedMotion.matches ? still : spin.src;
  });
});
