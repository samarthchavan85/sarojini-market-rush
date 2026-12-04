import { Game } from './game/Game.js';
import { UI } from './ui/UI.js';
import './styles/main.css';
const ui = new UI();
const canvas = document.getElementById('game-canvas');
let game;
try {
  if (!window.WebGLRenderingContext) throw new Error('WebGL is not available in this browser.');
  game = new Game(canvas, ui);
  document.getElementById('loading').classList.add('hidden');
} catch (error) {
  console.error(error); document.getElementById('loading').classList.add('hidden');
  document.getElementById('error-message').textContent = error.message || 'The 3D renderer could not start.';
  document.getElementById('error-screen').classList.remove('hidden');
}
const click = (id, fn) => document.getElementById(id).addEventListener('click', fn);
click('play-button', () => { ui.hide('menu-screen'); ui.show('role-screen'); });
click('how-button', () => { ui.hide('menu-screen'); ui.show('help-screen'); });
click('help-close', () => { ui.hide('help-screen'); ui.show('menu-screen'); });
click('role-back', () => { ui.hide('role-screen'); ui.show('menu-screen'); });
document.querySelectorAll('[data-role]').forEach(button => button.addEventListener('click', () => game?.start(button.dataset.role)));
click('pause-button', () => game?.pause(true)); click('resume-button', () => game?.pause(false));
click('menu-button', () => { game?.pause(false); ui.hide('pause-screen'); ui.hide('hud'); ui.show('menu-screen'); game.running = false; });
window.addEventListener('keydown', e => { if (e.code === 'Escape' && game?.running) game.pause(!game.paused); if (e.code === 'KeyE' && game?.running && !game.paused) game.interact(); });
// Touch joystick: drag within its base to provide normalized movement input.
const joystick = document.getElementById('joystick'), knob = document.getElementById('stick-knob'); let activeTouch = null;
function setStick(e) { const r = joystick.getBoundingClientRect(), cx = r.left + r.width/2, cy = r.top + r.height/2; let x = (e.clientX-cx)/(r.width*0.36), y = (cy-e.clientY)/(r.height*0.36); const l = Math.hypot(x,y); if(l>1){x/=l;y/=l;} game.player.joystick = {x,y}; knob.style.transform = `translate(${x*29}px,${-y*29}px)`; }
joystick.addEventListener('pointerdown', e => { activeTouch=e.pointerId; joystick.setPointerCapture(activeTouch); setStick(e); });
joystick.addEventListener('pointermove', e => { if(e.pointerId===activeTouch) setStick(e); });
function resetStick(){activeTouch=null;if(game?.player)game.player.joystick={x:0,y:0};knob.style.transform='translate(0,0)';}
joystick.addEventListener('pointerup',resetStick); joystick.addEventListener('pointercancel',resetStick);
click('mobile-jog', () => { if(game) game.player.jog = !game.player.jog; document.getElementById('mobile-jog').classList.toggle('active', !!game?.player.jog); });
click('mobile-interact', () => game?.interact());
if (matchMedia('(pointer: coarse)').matches) document.getElementById('mobile-controls').classList.remove('hidden');
window.addEventListener('beforeunload', () => game?.state.save());
