/**
 * CU Robotics - Homepage interactions
 * The lineup's alliance toggle.
 */

document.addEventListener('DOMContentLoaded', () => {
  initAllianceToggle();
});

// Swaps the lineup between the blue and red alliance photos.
function initAllianceToggle() {
  const lineup = document.querySelector('.lineup');
  if (!lineup) return;

  const buttons = lineup.querySelectorAll('.alliance-toggle button');
  const images = {
    blue: lineup.querySelector('.lineup-img-blue'),
    red: lineup.querySelector('.lineup-img-red')
  };

  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const alliance = button.dataset.alliance;
      lineup.dataset.alliance = alliance;

      buttons.forEach(other => {
        other.setAttribute('aria-pressed', String(other === button));
      });

      Object.entries(images).forEach(([color, image]) => {
        image?.toggleAttribute('aria-hidden', color !== alliance);
      });
    });
  });
}
