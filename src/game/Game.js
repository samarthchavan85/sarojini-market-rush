import * as THREE from 'three';
import { Market } from '../world/Market.js';
import { Shopper } from '../npc/Shopper.js';
import { PlayerController } from '../player/PlayerController.js';
import { GameState } from '../systems/GameState.js';
export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas; this.ui = ui; this.state = new GameState(); this.state.load();
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color('#b9d0cf'); this.scene.fog = new THREE.Fog('#b9d0cf', 32, 75);
    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 120);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'low-power' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35)); this.renderer.shadowMap.enabled = false; this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.scene.add(new THREE.HemisphereLight('#fff0d4', '#6b766b', 2.0));
    const sun = new THREE.DirectionalLight('#fff0d4', 2.1); sun.position.set(-12, 22, 8); this.scene.add(sun);
    this.market = new Market(this.scene); this.player = new PlayerController(this.camera, canvas);
    this.camera.position.set(0, 5.5, 14); this.camera.lookAt(0, 1, 0);
    this.shoppers = Array.from({ length: 18 }, (_, i) => new Shopper(this.scene, i));
    this.clock = new THREE.Clock(); this.elapsed = 0; this.running = false; this.paused = false; this.nearby = null; this.lastToast = 0;
    this.addPlayerMarker(); this.resize(); window.addEventListener('resize', () => this.resize());
    this.animate = this.animate.bind(this); this.frame = requestAnimationFrame(this.animate);
  }
  addPlayerMarker() {
    this.playerMarker = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.7, 3, 7), new THREE.MeshStandardMaterial({ color: '#315c83' })); body.position.y = 1.0; this.playerMarker.add(body);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 8), new THREE.MeshStandardMaterial({ color: '#c68e69' })); head.position.y = 1.68; this.playerMarker.add(head);
    this.scene.add(this.playerMarker);
  }
  start(role) { this.state.role = role; this.running = true; this.paused = false; this.player.enabled = true; this.state.objective = role === 'vendor' ? 'Find a customer and make your first sale' : 'Walk the market and check the main lane'; this.ui.showHUD(role, this.state); }
  pause(value = true) { this.paused = value; this.player.enabled = !value && this.running; if (value) this.player.dispose(); this.ui.showPause(value); }
  interact() {
    if (this.nearby === 'stall' && this.state.role === 'vendor') {
      if (this.state.sell('tshirt')) this.ui.toast('SALE! T-shirt sold for ₹120'); else this.ui.toast('Out of T-shirts. Restocking arrives in a future update.');
    } else if (this.nearby === 'shopper') {
      this.ui.toast(this.state.role === 'vendor' ? 'A shopper is browsing. Visit your stall to make a sale!' : 'Pedestrian flow looks good. Keep the walkway clear!');
      if (this.state.role === 'officer') this.state.objective = 'Good work! Continue your market patrol';
    } else this.ui.toast('Explore the market — look for a stall or shopper nearby.');
    this.ui.updateMoney(this.state.money); this.ui.updateObjective(this.state.objective);
  }
  update(dt) {
    this.elapsed += dt; this.player.update(dt); this.playerMarker.position.copy(this.player.position); this.playerMarker.rotation.y = this.player.yaw;
    for (const shopper of this.shoppers) shopper.update(dt, this.elapsed);
    this.state.time += dt * 0.55; if (this.state.time >= 19 * 60) this.state.time = 9 * 60;
    const p = this.player.position; let min = 999; this.nearby = null;
    const stall = this.market.stalls.find(s => { const d = p.distanceTo(s.position); if (d < min) { min = d; return true; } return false; });
    if (stall && min < 3.8) this.nearby = 'stall';
    if (!this.nearby) { for (const s of this.shoppers) { const d = p.distanceTo(s.group.position); if (d < 2.1) { this.nearby = 'shopper'; break; } } }
    this.ui.showInteraction(!!this.nearby); this.ui.updateClock(this.state.time);
  }
  animate() {
    this.frame = requestAnimationFrame(this.animate);
    const dt = Math.min(this.clock.getDelta(), 0.04);
    if (this.running && !this.paused) this.update(dt);
    this.renderer.render(this.scene, this.camera);
  }
  resize() {
    const w = this.canvas.clientWidth || innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); this.renderer.setSize(w, h, false);
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, matchMedia('(max-width: 700px)').matches ? 1 : 1.35));
  }
  destroy() { cancelAnimationFrame(this.frame); this.player.dispose(); this.renderer.dispose(); }
}
