
import * as THREE from 'three';
import { Market } from '../world/Market.js';
import { Shopper } from '../npc/Shopper.js';
import { PoliceOfficer } from '../npc/PoliceOfficer.js';
import { VendorNPC } from '../npc/VendorNPC.js';
import { PlayerController } from '../player/PlayerController.js';
import { GameState } from '../systems/GameState.js';

export class Game {
  constructor(canvas, ui) {
    this.canvas = canvas;
    this.ui = ui;

    this.state = new GameState();
    this.state.load();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#b9d0cf');
    this.scene.fog = new THREE.Fog('#b9d0cf', 32, 75);

    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 120);

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      powerPreference: 'low-power'
    });

    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.35));
    this.renderer.shadowMap.enabled = false;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.add(
      new THREE.HemisphereLight('#fff0d4', '#6b766b', 2.0)
    );

    const sun = new THREE.DirectionalLight('#fff0d4', 2.1);
    sun.position.set(-12, 22, 8);
    this.scene.add(sun);

    this.market = new Market(this.scene);
    this.player = new PlayerController(this.camera, canvas);

    this.camera.position.set(0, 5.5, 14);
    this.camera.lookAt(0, 1, 0);

    this.shoppers = Array.from(
      { length: 18 },
      (_, i) => new Shopper(this.scene, i)
    );

    this.police = new PoliceOfficer(this.scene, this.state);
    this.police.group.visible = false;

    this.vendors = Array.from(
      { length: 4 },
      (_, i) => new VendorNPC(this.scene, i, i % 3 === 0)
    );

    for (const vendor of this.vendors) {
      vendor.group.visible = false;
      vendor.stall.visible = false;
    }

    this.licenseChoice = false;
    this.policeCatches = 0;

    this.clock = new THREE.Clock();
    this.elapsed = 0;
    this.running = false;
    this.paused = false;
    this.nearby = null;
    this.lastToast = 0;

    this.addPlayerMarker();

    this.resize();
    window.addEventListener('resize', () => this.resize());

    this.handleLicenseKey = (event) => {
      if (
        event.code !== 'KeyL' ||
        !this.running ||
        this.paused ||
        this.state.role !== 'vendor'
      ) return;

      this.licenseChoice = !this.licenseChoice;

      this.ui.toast(
        this.licenseChoice
          ? 'LICENSED STALL SELECTED'
          : 'UNLICENSED STALL SELECTED'
      );
    };

    window.addEventListener('keydown', this.handleLicenseKey);

    this.animate = this.animate.bind(this);
    this.frame = requestAnimationFrame(this.animate);
  }

  addPlayerMarker() {
    this.playerMarker = new THREE.Group();
    this.scene.add(this.playerMarker);

    this.setPlayerCharacter('vendor');
  }

  setPlayerCharacter(role) {
    while (this.playerMarker.children.length > 0) {
      const child = this.playerMarker.children[0];

      this.playerMarker.remove(child);

      child.traverse((object) => {
        if (object.geometry) object.geometry.dispose();

        if (object.material) {
          if (Array.isArray(object.material)) {
            object.material.forEach(material => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
    }

    const isOfficer = role === 'officer';

    const shirtMaterial = new THREE.MeshStandardMaterial({
      color: isOfficer ? '#b69a63' : '#315c83',
      roughness: 0.9
    });

    const pantsMaterial = new THREE.MeshStandardMaterial({
      color: isOfficer ? '#494538' : '#343b43',
      roughness: 0.95
    });

    const skinMaterial = new THREE.MeshStandardMaterial({
      color: '#c68e69',
      roughness: 0.9
    });

    const darkMaterial = new THREE.MeshStandardMaterial({
      color: '#292b2d',
      roughness: 0.9
    });

    const goldMaterial = new THREE.MeshStandardMaterial({
      color: '#d8ad48',
      metalness: 0.35,
      roughness: 0.55
    });

    const addMesh = (geometry, material, x, y, z) => {
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, z);
      this.playerMarker.add(mesh);
      return mesh;
    };

    // Torso.
    addMesh(
      new THREE.CapsuleGeometry(0.34, 0.55, 3, 7),
      shirtMaterial,
      0,
      1.05,
      0
    );

    // Head.
    addMesh(
      new THREE.SphereGeometry(0.25, 10, 8),
      skinMaterial,
      0,
      1.72,
      0
    );

    // Arms, legs and shoes.
    for (const side of [-1, 1]) {
      addMesh(
        new THREE.BoxGeometry(0.22, 0.62, 0.25),
        pantsMaterial,
        side * 0.15,
        0.35,
        0
      );

      const arm = addMesh(
        new THREE.CapsuleGeometry(0.105, 0.48, 3, 6),
        shirtMaterial,
        side * 0.42,
        1.04,
        0
      );

      arm.rotation.z = side * -0.12;

      addMesh(
        new THREE.BoxGeometry(0.25, 0.13, 0.38),
        darkMaterial,
        side * 0.15,
        0.07,
        0.07
      );
    }

    if (isOfficer) {
      // Police cap.
      addMesh(
        new THREE.CylinderGeometry(0.25, 0.27, 0.12, 10),
        darkMaterial,
        0,
        1.96,
        0
      );

      addMesh(
        new THREE.CylinderGeometry(0.20, 0.24, 0.20, 10),
        shirtMaterial,
        0,
        2.08,
        0
      );

      // Cap badge.
      addMesh(
        new THREE.SphereGeometry(0.055, 8, 6),
        goldMaterial,
        0,
        2.08,
        0.23
      );

      // Chest badge.
      addMesh(
        new THREE.BoxGeometry(0.12, 0.15, 0.035),
        goldMaterial,
        -0.16,
        1.22,
        0.31
      );

      // Police belt.
      addMesh(
        new THREE.BoxGeometry(0.53, 0.09, 0.36),
        darkMaterial,
        0,
        0.76,
        0
      );

      addMesh(
        new THREE.BoxGeometry(0.10, 0.09, 0.04),
        goldMaterial,
        0,
        0.76,
        0.20
      );
    } else {
      // Vendor shoulder bag.
      addMesh(
        new THREE.BoxGeometry(0.30, 0.36, 0.22),
        new THREE.MeshStandardMaterial({
          color: '#9b6840',
          roughness: 0.95
        }),
        -0.43,
        0.88,
        -0.10
      );

      addMesh(
        new THREE.BoxGeometry(0.31, 0.12, 0.035),
        goldMaterial,
        -0.43,
        1.02,
        0.015
      );
    }

    this.playerMarker.visible = true;
  }

  start(role) {
    this.state.role = role;
    this.running = true;
    this.paused = false;

    this.player.enabled = true;
    this.player.position.set(0, 0, 7);

    this.setPlayerCharacter(role);

    // Reset the chase alert when starting a new session.
    this.ui.setChaseAlert('hide');

    this.police.stopChase();
    this.police.group.visible = role === 'vendor';

    for (const vendor of this.vendors) {
      vendor.group.visible = role === 'officer';
      vendor.stall.visible = role === 'officer' && !vendor.isCaught;
    }

    this.licenseChoice = false;
    this.policeCatches = 0;

    this.state.objective = role === 'vendor'
      ? 'Find your street stall and start selling'
      : 'Patrol the market and inspect unlicensed vendors';

    this.ui.showHUD(role, this.state);

    if (role === 'vendor') {
      this.ui.toast('Find your stall. Press L to choose its licence.');
    } else {
      this.ui.toast('Police duty started. Find unlicensed vendors!');
    }
  }

  pause(value = true) {
    this.paused = value;
    this.player.enabled = !value && this.running;

    if (value) this.player.dispose();

    this.ui.showPause(value);
  }

  interact() {
    if (this.state.role === 'vendor') {
      if (this.nearby === 'playerStall') {
        if (this.state.stall.isOpen) {
          this.state.closeStall();
          this.market.closePlayerStall();
          this.ui.toast('Your stall is now closed');
        } else {
          if (this.state.openStall(this.licenseChoice)) {
            this.market.openPlayerStall(this.licenseChoice);

            this.ui.toast(
              this.licenseChoice
                ? 'Licensed stall opened. You are safe from fines!'
                : 'Unlicensed stall opened. Watch out for police!'
            );
          }
        }
      } else if (this.nearby === 'shopper') {
        if (this.state.stall.isOpen) {
          if (this.state.sell('tshirt')) {
            this.ui.toast('SALE! T-shirt sold for ₹120');
          } else {
            this.ui.toast('Out of T-shirts. Restocking arrives in a future update.');
          }
        } else {
          this.ui.toast('Open your stall before selling goods!');
        }
      } else {
        this.ui.toast('Find your street stall or approach a shopper.');
      }
    } else if (this.state.role === 'officer') {
      if (this.nearby === 'vendor') {
        this.ui.toast('Get close enough to catch the fleeing vendor!');
      } else if (this.nearby === 'shopper') {
        this.ui.toast('Keep the market walkway clear.');
      } else {
        this.ui.toast('Patrol the market and look for unlicensed vendors.');
      }
    }

    this.state.save();
    this.ui.updateMoney(this.state.money);
    this.ui.updateObjective(this.state.objective);
  }

  updateVendorMode(dt, playerPosition) {
    const activeUnlicensedStall =
      this.state.stall.isOpen &&
      !this.state.stall.isLicensed;

    const result = this.police.update(
      dt,
      activeUnlicensedStall ? playerPosition : null
    );

    if (result === 'chasing') {
      this.state.objective = 'POLICE CHASE! Run and escape!';
      this.ui.setChaseAlert('active', 'POLICE CHASE ACTIVE');
      this.showChaseToast('POLICE ALERT! They are chasing you!');
    }

    if (result === 'escaped') {
      this.state.objective = 'You escaped the police! Your stall is still open.';
      this.ui.setChaseAlert('escaped', 'YOU ESCAPED!');
      this.ui.toast('YOU ESCAPED! The officer returned to patrol.');
    }

    if (result === 'caught') {
      this.police.stopChase();

      this.ui.setChaseAlert('caught', 'CAUGHT! STALL INSPECTED');

      if (this.police.inspectStall()) {
        this.market.closePlayerStall();

        this.ui.toast(
          this.state.fines.outstanding > 0
            ? `CAUGHT! ₹${this.state.fines.outstanding} fine remains unpaid.`
            : 'CAUGHT! ₹200 fine paid.'
        );

        this.ui.updateMoney(this.state.money);
        this.state.save();
      }

      this.state.objective = 'Police inspection complete. Your stall was closed.';
    }
  }

  updateOfficerMode(dt, playerPosition) {
    for (const vendor of this.vendors) {
      if (vendor.isCaught) continue;

      const wasFleeing = vendor.isFleeing;

      vendor.update(dt, playerPosition, this.elapsed);

      if (vendor.isCaught) {
        vendor.group.visible = false;
        vendor.stall.visible = false;

        this.policeCatches++;

        this.state.objective =
          `Inspection complete! ${this.policeCatches} vendor(s) caught`;

        this.ui.setChaseAlert('caught', 'VENDOR CAUGHT!');
        this.ui.toast('VENDOR CAUGHT! Inspection successful.');
      } else if (!wasFleeing && vendor.isFleeing) {
        this.ui.setChaseAlert('active', 'UNLICENSED VENDOR FLEEING!');
        this.ui.toast('Unlicensed vendor spotted! Catch them!');
      }
    }
  }

  showChaseToast(message) {
    const now = this.elapsed;

    if (now - this.lastToast > 4) {
      this.ui.toast(message);
      this.lastToast = now;
    }
  }

  update(dt) {
    this.elapsed += dt;

    this.player.update(dt);

    const p = this.player.position;

    this.playerMarker.position.copy(p);
    this.playerMarker.rotation.y = this.player.yaw;

    for (const shopper of this.shoppers) {
      shopper.update(dt, this.elapsed);
    }

    this.state.time += dt * 0.55;

    if (this.state.time >= 19 * 60) {
      this.state.time = 9 * 60;
    }

    if (this.state.role === 'vendor') {
      this.updateVendorMode(dt, p);
    } else {
      this.updateOfficerMode(dt, p);
    }

    this.nearby = null;

    if (this.state.role === 'vendor') {
      const playerStall = this.market.playerStall;

      if (
        playerStall &&
        p.distanceTo(playerStall.position) < 4
      ) {
        this.nearby = 'playerStall';
      }
    } else {
      for (const vendor of this.vendors) {
        if (
          !vendor.isCaught &&
          p.distanceTo(vendor.group.position) < 2.5
        ) {
          this.nearby = 'vendor';
          break;
        }
      }
    }

    if (!this.nearby) {
      for (const shopper of this.shoppers) {
        if (p.distanceTo(shopper.group.position) < 2.1) {
          this.nearby = 'shopper';
          break;
        }
      }
    }

    this.ui.showInteraction(!!this.nearby);
    this.ui.updateClock(this.state.time);
    this.ui.updateMoney(this.state.money);
    this.ui.updateObjective(this.state.objective);
  }

  animate() {
    this.frame = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.04);

    if (this.running && !this.paused) {
      this.update(dt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    const w = this.canvas.clientWidth || innerWidth;
    const h = this.canvas.clientHeight || innerHeight;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.renderer.setSize(w, h, false);

    this.renderer.setPixelRatio(
      Math.min(
        devicePixelRatio,
        matchMedia('(max-width: 700px)').matches ? 1 : 1.35
      )
    );
  }

  destroy() {
    cancelAnimationFrame(this.frame);

    window.removeEventListener('keydown', this.handleLicenseKey);

    this.player.dispose();
    this.police.dispose();

    for (const vendor of this.vendors) {
      vendor.dispose();
    }

    this.renderer.dispose();
  }
}
