/**
 * CU Robotics - Homepage
 * The hero shows a still of the whole robot, then swaps in two animations once
 * both have loaded: the chassis, and the gimbal on top of it. Visitors who ask
 * for reduced motion or data saving keep the still.
 */

document.addEventListener('DOMContentLoaded', () => {
  const chassis = document.querySelector('.robot-chassis');
  const gimbal = document.querySelector('.robot-gimbal');
  if (!chassis || !gimbal) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || navigator.connection?.saveData) return;

  const still = chassis.src;
  const small = window.innerWidth <= 760;

  const load = layer => new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener('load', () => resolve(image.src));
    image.addEventListener('error', reject);
    image.src = small ? layer.dataset.motionSmall : layer.dataset.motion;
  });

  Promise.all([load(chassis), load(gimbal)]).then(([chassisMotion, gimbalMotion]) => {
    gimbal.src = gimbalMotion;

    const update = () => {
      chassis.src = reducedMotion.matches ? still : chassisMotion;
      gimbal.hidden = reducedMotion.matches;
    };
    update();
    reducedMotion.addEventListener('change', update);
  }).catch(() => {}); // The still stays up.
});
