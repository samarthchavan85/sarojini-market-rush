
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

    this.running = false;
    this.paused = false;
    this.nearby = null;
    this.elapsed = 0;
    this.lastToast = 0;
    this.licenseChoice = false;
    this.policeCatches = 0;
    this.chaseActive = false;
    this.officerAlertActive = false;
    this.disposed = false;

    this.state = new GameState();
    this.state.load();

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#b9d0cf');
    this.scene.fog = new THREE.Fog('#b9d0cf', 85, 190);

    this.camera = new THREE.PerspectiveCamera(62, 1, 0.1, 220);

    try {
      const context =
        canvas.getContext('webgl2', {
          antialias: false,
          powerPreference: 'low-power'
        }) ||
        canvas.getContext('webgl', {
          antialias: false,
          powerPreference: 'low-power'
        });

      if (!context) {
        throw new Error('WebGL is unavailable in this browser.');
      }

      this.renderer = new THREE.WebGLRenderer({
        canvas,
        context,
        antialias: false,
        powerPreference: 'low-power'
      });
    } catch (error) {
      console.error(
        'Sarojini Market Rush WebGL initialisation failed:',
        error
      );

      throw new Error(
        `Unable to initialise the 3D market: ${error.message}`
      );
    }

    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.35)
    );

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
      { length: 24 },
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

    this.clock = new THREE.Clock();

    this.addPlayerMarker();
    this.resize();

    this.handleResize = () => this.resize();
    window.addEventListener('resize', this.handleResize);

    this.handleLicenseKey = (event) => {
      if (
        event.code !== 'KeyL' ||
        !this.running ||
        this.paused ||
        this.state.role !== 'vendor' ||
        this.market.placementActive
      ) return;

      this.licenseChoice = !this.licenseChoice;

      this.ui.toast(
        this.licenseChoice
          ? 'LICENSED STALL SELECTED'
          : 'UNLICENSED STALL SELECTED'
      );
    };

    this.handlePlacementKey = (event) => {
      if (!this.running || this.paused) return;

      if (event.code === 'KeyP') {
        event.preventDefault();
        if (event.repeat) return;

        this.beginStallPlacement();
        return;
      }

      if (!this.market.placementActive) return;

      if (
        event.code === 'KeyR' ||
        event.code === 'KeyE' ||
        event.code === 'Escape'
      ) {
        event.preventDefault();
      }

      if (event.repeat) return;

      if (event.code === 'KeyR') {
        this.market.rotatePlayerStallPreview();
        this.ui.toast('STALL ROTATED');
      }

      if (event.code === 'KeyE') {
        this.confirmStallPlacement();
      }

      if (event.code === 'Escape') {
        this.cancelStallPlacement();
      }
    };

    window.addEventListener('keydown', this.handleLicenseKey);
    window.addEventListener('keydown', this.handlePlacementKey);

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

    addMesh(
      new THREE.CapsuleGeometry(0.34, 0.55, 3, 7),
      shirtMaterial,
      0, 1.05, 0
    );

    addMesh(
      new THREE.SphereGeometry(0.25, 10, 8),
      skinMaterial,
      0, 1.72, 0
    );

    for (const side of [-1, 1]) {
      addMesh(
        new THREE.BoxGeometry(0.22, 0.62, 0.25),
        pantsMaterial,
        side * 0.15, 0.35, 0
      );

      const arm = addMesh(
        new THREE.CapsuleGeometry(0.105, 0.48, 3, 6),
        shirtMaterial,
        side * 0.42, 1.04, 0
      );

      arm.rotation.z = side * -0.12;

      addMesh(
        new THREE.BoxGeometry(0.25, 0.13, 0.38),
        darkMaterial,
        side * 0.15, 0.07, 0.07
      );
    }

    if (isOfficer) {
      addMesh(
        new THREE.CylinderGeometry(0.25, 0.27, 0.12, 10),
        darkMaterial,
        0, 1.96, 0
      );

      addMesh(
        new THREE.CylinderGeometry(0.20, 0.24, 0.20, 10),
        shirtMaterial,
        0, 2.08, 0
      );

      addMesh(
        new THREE.SphereGeometry(0.055, 8, 6),
        goldMaterial,
        0, 2.08, 0.23
      );

      addMesh(
        new THREE.BoxGeometry(0.12, 0.15, 0.035),
        goldMaterial,
        -0.16, 1.22, 0.31
      );

      addMesh(
        new THREE.BoxGeometry(0.53, 0.09, 0.36),
        darkMaterial,
        0, 0.76, 0
      );

      addMesh(
        new THREE.BoxGeometry(0.10, 0.09, 0.04),
        goldMaterial,
        0, 0.76, 0.20
      );
    } else {
      const bagMaterial = new THREE.MeshStandardMaterial({
        color: '#9b6840',
        roughness: 0.95
      });

      addMesh(
        new THREE.BoxGeometry(0.30, 0.36, 0.22),
        bagMaterial,
        -0.43, 0.88, -0.10
      );

      addMesh(
        new THREE.BoxGeometry(0.31, 0.12, 0.035),
        goldMaterial,
        -0.43, 1.02, 0.015
      );
    }

    this.playerMarker.visible = true;
  }

  // Begin placing the player's street stall.
  beginStallPlacement() {
    if (this.state.role !== 'vendor') {
      this.ui.toast('Only vendors can place a street stall.');
      return;
    }

    if (this.state.stall.isOpen) {
      this.ui.toast('Close your stall before moving it.');
      return;
    }

    if (this.market.placementActive) {
      this.ui.toast('Your stall is already being positioned.');
      return;
    }

    const started = this.market.beginPlayerStallPlacement(
      this.player.position.x,
      this.player.position.z
    );

    if (!started) {
      this.ui.toast('Your stall has already been placed.');
      return;
    }

    this.nearby = null;
    this.ui.showInteraction(false);
    this.ui.toast('Move with WASD. R rotates. E confirms. ESC cancels.');
  }

  // Confirm the current preview location.
  confirmStallPlacement() {
    if (!this.market.placementActive) return;

    const position = this.market.playerStall.position;

    const valid = this.market.confirmPlayerStallPlacement(
      this.licenseChoice
    );

    if (!valid) {
      this.ui.toast(
        'INVALID LOCATION! Move away from buildings and existing stalls.'
      );
      return;
    }

    this.state.stall.isLicensed = this.licenseChoice;
    this.state.objective = 'Stall placed! Approach it to open and start selling.';
    this.state.save();

    this.ui.updateObjective(this.state.objective);
    this.ui.toast(
      `STALL PLACED! ${this.licenseChoice ? 'Licensed' : 'Unlicensed'} stall ready.`
    );
  }

  cancelStallPlacement() {
    if (!this.market.placementActive) return;

    this.market.cancelPlayerStallPlacement();
    this.ui.toast('Stall placement cancelled.');
  }

  start(role) {
    if (this.market.placementActive) {
      this.market.cancelPlayerStallPlacement();
    }

    this.state.role = role;
    this.running = true;
    this.paused = false;

    this.player.enabled = true;
    this.player.position.set(0, 0, 7);

    this.setPlayerCharacter(role);

    this.chaseActive = false;
    this.officerAlertActive = false;
    this.policeCatches = 0;
    this.licenseChoice = false;

    if (this.ui.setChaseAlert) {
      this.ui.setChaseAlert('hide');
    }

    this.police.stopChase();
    this.police.group.visible = role === 'vendor';

    for (const vendor of this.vendors) {
      vendor.group.visible = role === 'officer';
      vendor.stall.visible = role === 'officer' && !vendor.isCaught;
    }

    this.state.objective = role === 'vendor'
      ? 'Find a location for your street stall'
      : 'Patrol the market and inspect unlicensed vendors';

    this.ui.showHUD(role, this.state);

    this.ui.toast(
      role === 'vendor'
        ? 'Press P to place your street stall. Press L to choose its licence.'
        : 'Police duty started. Find unlicensed vendors!'
    );
  }

  pause(value = true) {
    this.paused = value;
    this.player.enabled = !value && this.running;

    if (value) {
      this.player.dispose();
    }

    this.ui.showPause(value);
  }

  interact() {
    // Allow touch interaction buttons to confirm placement too.
    if (this.market.placementActive) {
      this.confirmStallPlacement();
      return;
    }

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

    if (result === 'chasing' && !this.chaseActive) {
      this.chaseActive = true;

      this.state.objective = 'POLICE CHASE! Run and escape!';

      if (this.ui.setChaseAlert) {
        this.ui.setChaseAlert('active', 'POLICE CHASE ACTIVE');
      }

      this.showChaseToast('POLICE ALERT! They are chasing you!');
    }

    if (result === 'escaped' && this.chaseActive) {
      this.chaseActive = false;

      this.state.objective = 'You escaped the police! Your stall is still open.';

      if (this.ui.setChaseAlert) {
        this.ui.setChaseAlert('escaped', 'YOU ESCAPED!');
      }

      this.ui.toast('YOU ESCAPED! The officer returned to patrol.');
    }

    if (result === 'caught') {
      this.chaseActive = false;
      this.police.stopChase();

      if (this.ui.setChaseAlert) {
        this.ui.setChaseAlert('caught', 'CAUGHT! STALL INSPECTED');
      }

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

    if (!activeUnlicensedStall && result !== 'caught') {
      this.chaseActive = false;
    }
  }

  updateOfficerMode(dt, playerPosition) {
    let anyVendorFleeing = false;

    for (const vendor of this.vendors) {
      if (vendor.isCaught) continue;

      const wasFleeing = vendor.isFleeing;
      vendor.update(dt, playerPosition, this.elapsed);

      if (vendor.isFleeing) {
        anyVendorFleeing = true;
      }

      if (vendor.isCaught) {
        vendor.group.visible = false;
        vendor.stall.visible = false;

        this.policeCatches++;

        this.state.objective =
          `Inspection complete! ${this.policeCatches} vendor(s) caught`;

        this.ui.setChaseAlert?.('caught', 'VENDOR CAUGHT!');
        this.ui.toast('VENDOR CAUGHT! Inspection successful.');
      } else if (!wasFleeing && vendor.isFleeing) {
        this.ui.setChaseAlert?.('active', 'UNLICENSED VENDOR FLEEING!');
        this.ui.toast('Unlicensed vendor spotted! Catch them!');
      }
    }

    if (!anyVendorFleeing && this.officerAlertActive) {
      this.officerAlertActive = false;
      this.ui.setChaseAlert?.('hide');
    }

    if (anyVendorFleeing) {
      this.officerAlertActive = true;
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

    // Keep the placement preview at the player's current position.
    if (this.market.placementActive) {
      this.market.movePlayerStallPreview(p.x, p.z);
    }

    for (const shopper of this.shoppers) {
      shopper.update(dt, this.elapsed);
    }

    this.state.time += dt * 0.55;

    if (this.state.time >= 19 * 60) {
      this.state.time = 9 * 60;
    }

    if (this.state.role === 'vendor') {
      this.updateVendorMode(dt, p);
    } else if (this.state.role === 'officer') {
      this.updateOfficerMode(dt, p);
    }

    this.nearby = null;

    // Normal interactions are disabled while positioning the stall.
    if (!this.market.placementActive) {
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
    }

    this.ui.showInteraction(
      !this.market.placementActive && !!this.nearby
    );

    this.ui.updateClock(this.state.time);
    this.ui.updateMoney(this.state.money);
    this.ui.updateObjective(this.state.objective);
  }

  animate() {
    if (this.disposed) return;

    this.frame = requestAnimationFrame(this.animate);

    const dt = Math.min(this.clock.getDelta(), 0.04);

    if (this.running && !this.paused) {
      this.update(dt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  resize() {
    if (!this.renderer || !this.camera || this.disposed) return;

    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;

    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();

    this.renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio || 1,
        window.matchMedia('(max-width: 700px)').matches ? 1 : 1.35
      )
    );

    this.renderer.setSize(w, h, false);
  }

  destroy() {
    if (this.disposed) return;

    this.disposed = true;
    cancelAnimationFrame(this.frame);

    window.removeEventListener('keydown', this.handleLicenseKey);
    window.removeEventListener('keydown', this.handlePlacementKey);
    window.removeEventListener('resize', this.handleResize);

    this.player.dispose();
    this.police.dispose();

    for (const vendor of this.vendors) {
      vendor.dispose();
    }

    for (const shopper of this.shoppers) {
      shopper.dispose?.();
    }

    this.renderer.dispose();
  }
}
