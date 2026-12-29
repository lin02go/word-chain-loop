(function() {
  'use strict';

  const screen = document.getElementById('startScreen');
  const wheel = screen.querySelector('.alphabet-wheel');
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.22,.72,.25,1)';
  const canAnimate = () => !reduced.matches && !document.hidden && !!wheel.animate;
  let launch = null;
  let pending = null;
  let fade = null;

  function cancelLaunch() {
    if (!launch) return;
    launch.forEach(animation => animation.cancel());
    launch = null;
    screen.classList.remove('is-launching');
    screen.inert = false;
  }

  async function enterMode(mode, enter) {
    if (launch) return;
    document.documentElement.classList.add('has-page-turned');
    if (!canAnimate()) return enter();

    const picker = document.getElementById('startModePicker');
    const from = wheel.getBoundingClientRect();
    const animations = [];
    launch = animations;
    screen.inert = true;
    screen.classList.add('is-launching');

    function play(element, frames, duration, easing = ease) {
      const animation = element.animate(frames, { duration, easing, fill: 'forwards' });
      animations.push(animation);
      return animation.finished;
    }

    // The compact picker has no visible wheel. Bring it up at the same final center.
    const to = wheel.getBoundingClientRect();
    const dx = from.x + from.width / 2 - (to.x + to.width / 2);
    const dy = from.y + from.height / 2 - (to.y + to.height / 2);
    const initial = from.width && to.width ? {
      transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + from.width / to.width + ')'
    } : { opacity: 0, transform: 'scale(.82)' };
    try {
      await Promise.all([
        play(picker, [{ opacity: 1, transform: 'none' },
          { opacity: 0, transform: 'translateX(-110%)' }], 360),
        play(wheel, [initial, { opacity: 1, transform: 'none' }], 460),
        ...Array.from(screen.querySelectorAll('.home-header, .home-footer'),
          element => play(element, [{ opacity: 1 }, { opacity: 0 }], 300))
      ]);
      await play(wheel.querySelector('.dial'), [
        { transform: 'rotate(0turn)' }, { transform: 'rotate(1turn)' }
      ], 1000, 'cubic-bezier(.42,0,.18,1)');
      await play(wheel, [{ opacity: 1 }, { opacity: 0 }], 220, 'ease-in');
    } catch (error) {
      if (error.name === 'AbortError') return;
      throw error;
    } finally {
      if (launch === animations) cancelLaunch();
    }

    enter();
    // In the workshop the game and its modal must appear together.
    const destination = mode === 'workshop' ? document.body : document.querySelector('.page');
    destination.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: ease });
  }

  function currentPanel() {
    return document.querySelector('#dailyHome:not([hidden]), #campaignHome:not([hidden])') ||
      document.querySelector('#gameContent .layout');
  }

  function cancelPanel() {
    if (pending) pending.button.removeAttribute('aria-busy');
    pending = null;
    if (fade) fade.cancel();
    fade = null;
  }

  async function switchPanel(button, apply, ready) {
    // A second click can reverse an in-flight fade or supersede a dictionary load.
    const panel = currentPanel();
    const opacity = getComputedStyle(panel).opacity;
    cancelPanel();
    const request = { button };
    pending = request;
    button.setAttribute('aria-busy', 'true');
    try {
      if (ready) await ready;
      if (pending !== request) return;
      if (canAnimate()) {
        fade = panel.animate([{ opacity }, { opacity: 0 }], {
          duration: 140, easing: 'ease-in', fill: 'forwards'
        });
        await fade.finished;
      }
      if (pending !== request) return;
      await apply();
      if (pending !== request) return;
      if (fade) fade.cancel();
      if (canAnimate()) {
        fade = currentPanel().animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: ease });
        await fade.finished;
      }
    } catch (error) {
      if (pending === request && error.name !== 'AbortError') throw error;
    } finally {
      if (pending === request) cancelPanel();
    }
  }

  document.getElementById('returnHomeBtn').addEventListener('click', cancelPanel);
  window.webGameMotion = { enterMode, cancelLaunch, switchPanel };
})();
