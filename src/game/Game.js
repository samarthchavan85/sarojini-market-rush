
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
    this.nearbyVendor = null;
    this.elapsed = 0;
    this.lastToast = 0;
    this.lastCustomerToast = 0;
    this.licenseChoice = false;
    this.policeCatches = 0;
    this.chaseActive = false;
    this.officerAlertActive = false;
    this.disposed = false;

    this.placementActive = false;
    this.placementSpeed = 7;
    this.placementKeys = new Set();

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
      console.error('WebGL initialisation failed:', error);
      throw new Error(`Unable to initialise the 3D market: ${error.message}`);
    }

    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.35));
    this.renderer.shadowMap.enabled = false;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    this.scene.add(
      new THREE.HemisphereLight('#fff0d4', '#6b766b', 2)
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
        this.placementActive
      ) return;

      this.licenseChoice = !this.licenseChoice;

      this.ui.toast(
        this.licenseChoice
          ? 'LICENSED STALL SELECTED'
          : 'UNLICENSED STALL SELECTED'
      );
    };

    this.handlePlacementKey = (event) => {
      if (
        !this.running ||
        this.paused ||
        this.state.role !== 'vendor'
      ) return;

      if (event.code === 'KeyP' && !event.repeat) {
        event.preventDefault();

        if (this.placementActive) {
          this.cancelStallPlacement();
        } else {
          this.beginStallPlacement();
        }

        return;
      }

      if (!this.placementActive) return;

      const movementKeys = [
        'KeyW', 'KeyA', 'KeyS', 'KeyD',
        'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'
      ];

      if (movementKeys.includes(event.code)) {
        event.preventDefault();
        this.placementKeys.add(event.code);
      }

      if (['KeyR', 'KeyE', 'Escape'].includes(event.code)) {
        event.preventDefault();
      }

      if (event.code === 'KeyR' && !event.repeat) {
        this.market.rotatePlayerStallPreview(Math.PI / 4);
        this.ui.toast('STALL ROTATED');
      }

      if (event.code === 'KeyE' && !event.repeat) {
        this.confirmStallPlacement();
      }

      if (event.code === 'Escape' && !event.repeat) {
        this.cancelStallPlacement();
      }
    };

    this.handlePlacementKeyUp = (event) => {
      this.placementKeys.delete(event.code);
    };

    this.handlePlacementBlur = () => {
      this.placementKeys.clear();
    };

    window.addEventListener('keydown', this.handleLicenseKey);
    window.addEventListener('keydown', this.handlePlacementKey);
    window.addEventListener('keyup', this.handlePlacementKeyUp);
    window.addEventListener('blur', this.handlePlacementBlur);

    this.animate = this.animate.bind(this);
    this.frame = requestAnimationFrame(this.animate);
  }

  // Updates the HUD using the latest saved game statistics.
  syncHUD() {
    this.ui.updateMoney?.(this.state.money);
    this.ui.updateSales?.(this.state.sales);
    this.ui.updateDay?.(this.state.day);
    this.ui.updateClock?.(this.state.time);
    this.ui.updateFine?.(this.state.fines.outstanding);
    this.ui.updateInventory?.(this.state.inventory);
    this.ui.updateObjective?.(this.state.objective);

    if (this.state.role === 'officer') {
      this.ui.updatePoliceStats?.(this.state.policeStats);
    }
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
      shirtMaterial, 0, 1.05, 0
    );

    addMesh(
      new THREE.SphereGeometry(0.25, 10, 8),
      skinMaterial, 0, 1.72, 0
    );

    for (const side of [-1, 1]) {
      addMesh(
        new THREE.BoxGeometry(0.22, 0.62, 0.25),
        pantsMaterial, side * 0.15, 0.35, 0
      );

      const arm = addMesh(
        new THREE.CapsuleGeometry(0.105, 0.48, 3, 6),
        shirtMaterial, side * 0.42, 1.04, 0
      );

      arm.rotation.z = side * -0.12;

      addMesh(
        new THREE.BoxGeometry(0.25, 0.13, 0.38),
        darkMaterial, side * 0.15, 0.07, 0.07
      );
    }

    if (isOfficer) {
      addMesh(
        new THREE.CylinderGeometry(0.25, 0.27, 0.12, 10),
        darkMaterial, 0, 1.96, 0
      );

      addMesh(
        new THREE.CylinderGeometry(0.20, 0.24, 0.20, 10),
        shirtMaterial, 0, 2.08, 0
      );

      addMesh(
        new THREE.SphereGeometry(0.055, 8, 6),
        goldMaterial, 0, 2.08, 0.23
      );

      addMesh(
        new THREE.BoxGeometry(0.12, 0.15, 0.035),
        goldMaterial, -0.16, 1.22, 0.31
      );

      addMesh(
        new THREE.BoxGeometry(0.53, 0.09, 0.36),
        darkMaterial, 0, 0.76, 0
      );

      addMesh(
        new THREE.BoxGeometry(0.10, 0.09, 0.04),
        goldMaterial, 0, 0.76, 0.20
      );
    } else {
      const bagMaterial = new THREE.MeshStandardMaterial({
        color: '#9b6840',
        roughness: 0.95
      });

      addMesh(
        new THREE.BoxGeometry(0.30, 0.36, 0.22),
        bagMaterial, -0.43, 0.88, -0.10
      );

      addMesh(
        new THREE.BoxGeometry(0.31, 0.12, 0.035),
        goldMaterial, -0.43, 1.02, 0.015
      );
    }

    this.playerMarker.visible = true;
  }

  setPlacedStallOpen(isOpen) {
    const stall = this.market.playerStall;

    if (!stall || !this.market.playerStallPlaced) {
      return false;
    }

    if (isOpen) {
      const success = this.market.openPlayerStall(
        this.state.stall.isLicensed
      );

      if (!success) return false;
    } else {
      this.market.closePlayerStall();
    }

    stall.visible = true;
    stall.userData.isOpen = isOpen;
    stall.userData.isLicensed = this.state.stall.isLicensed;

    return true;
  }

  beginStallPlacement() {
    if (this.state.stall.isOpen) {
      this.ui.toast('Close your stall before moving it.');
      return;
    }

    if (this.market.playerStallPlaced) {
      this.ui.toast('Your stall has already been placed.');
      return;
    }

    const yaw = this.player.yaw;
    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const candidates = [];

    for (const distance of [8, 12, 16, 20, 24, 28]) {
      candidates.push({
        x: this.player.position.x + forwardX * distance,
        z: this.player.position.z + forwardZ * distance
      });

      for (const side of [-1, 1]) {
        for (const lateral of [5, 10, 15]) {
          candidates.push({
            x: this.player.position.x +
              forwardX * distance +
              rightX * lateral * side,
            z: this.player.position.z +
              forwardZ * distance +
              rightZ * lateral * side
          });
        }
      }
    }

    const start = candidates.find(point =>
      this.market.isValidPlayerStallPosition(
        point.x,
        point.z,
        this.market.placementRotation
      )
    );

    if (!start) {
      this.ui.toast('No free space nearby. Move to an open lane and try again.');
      return;
    }

    if (!this.market.beginPlayerStallPlacement(start.x, start.z)) {
      this.ui.toast('Unable to start stall placement.');
      return;
    }

    this.placementActive = true;
    this.placementKeys.clear();
    this.player.enabled = false;

    this.ui.toast(
      'PLACE STALL: WASD move • R rotate • E confirm • ESC cancel'
    );
  }

  updateStallPlacement(dt) {
    if (!this.placementActive) return;

    const keys = this.placementKeys;

    let forward =
      (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
      (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0);

    let side =
      (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
      (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0);

    const length = Math.hypot(forward, side);

    if (length > 1) {
      forward /= length;
      side /= length;
    }

    const yaw = this.player.yaw;

    const forwardX = -Math.sin(yaw);
    const forwardZ = -Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    const dx =
      (forwardX * forward + rightX * side) *
      this.placementSpeed * dt;

    const dz =
      (forwardZ * forward + rightZ * side) *
      this.placementSpeed * dt;

    if (dx !== 0 || dz !== 0) {
      const stall = this.market.playerStall;

      this.market.movePlayerStallPreview(
        stall.position.x + dx,
        stall.position.z + dz
      );
    }
  }

  confirmStallPlacement() {
    if (!this.placementActive) return;

    const success = this.market.confirmPlayerStallPlacement(
      this.licenseChoice
    );

    if (!success) {
      this.ui.toast(
        'INVALID LOCATION! Move away from buildings or other stalls.'
      );
      return;
    }

    this.placementActive = false;
    this.placementKeys.clear();
    this.player.enabled = true;

    this.setPlacedStallOpen(false);

    this.state.objective =
      'Stall placed! Approach it and interact to open.';

    this.state.save();
    this.syncHUD();

    this.ui.toast('STALL PLACED SUCCESSFULLY!');
  }

  cancelStallPlacement() {
    if (!this.placementActive) return;

    this.market.cancelPlayerStallPlacement();

    this.placementActive = false;
    this.placementKeys.clear();
    this.player.enabled = true;

    this.ui.toast('STALL PLACEMENT CANCELLED');
  }

  start(role) {
    if (this.placementActive) {
      this.cancelStallPlacement();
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
    this.lastCustomerToast = 0;
    this.nearby = null;
    this.nearbyVendor = null;

    this.ui.setChaseAlert?.('hide');

    this.police.stopChase();
    this.police.group.visible = role === 'vendor';

    for (const vendor of this.vendors) {
      vendor.group.visible = role === 'officer';
      vendor.stall.visible =
        role === 'officer' && !vendor.isCaught;
    }

    this.state.objective = role === 'vendor'
      ? 'Place your street stall and start selling'
      : 'Patrol the market and inspect unlicensed vendors';

    this.ui.showHUD(role, this.state);
    this.syncHUD();

    this.ui.toast(
      role === 'vendor'
        ? 'Press P to place your stall. Press L to choose its licence.'
        : 'Police duty started. Approach a vendor and press E to inspect!'
    );
  }

  pause(value = true) {
    this.paused = value;
    this.player.enabled = !value && this.running && !this.placementActive;

    if (value) {
      this.player.dispose();
    }

    this.ui.showPause(value);
  }

  interact() {
    if (this.placementActive) {
      this.ui.toast('Finish placing your stall first.');
      return;
    }

    if (this.state.role === 'vendor') {
      if (this.nearby === 'playerStall') {
        if (this.state.stall.isOpen) {
          this.state.closeStall();
          this.setPlacedStallOpen(false);
          this.ui.toast('Your stall is now closed');
        } else {
          if (!this.market.playerStallPlaced) {
            this.ui.toast('Press P to place your stall first.');
          } else if (this.state.openStall(this.licenseChoice)) {
            if (this.setPlacedStallOpen(true)) {
              this.ui.toast(
                this.licenseChoice
                  ? 'Licensed stall opened. You are safe from fines!'
                  : 'Unlicensed stall opened. Watch out for police!'
              );
            } else {
              this.state.closeStall();
              this.ui.toast('Unable to open your stall. Try again.');
            }
          }
        }
      } else if (this.nearby === 'shopper') {
        this.ui.toast('Customers purchase automatically when your stall is open.');
      } else {
        this.ui.toast('Place your stall or approach it to open.');
      }
    } else if (this.state.role === 'officer') {
      if (this.nearby === 'vendor' && this.nearbyVendor) {
        const result = this.nearbyVendor.inspect();

        if (!result) {
          this.ui.toast('This vendor has already been inspected.');
        } else {
          this.state.recordPoliceInspection(
            result.licensed,
            result.fineAmount
          );

          if (!result.licensed) {
            this.policeCatches++;

            this.nearbyVendor.group.visible = false;
            this.nearbyVendor.stall.visible = false;

            this.ui.setChaseAlert?.('hide');
          }

          this.ui.toast(result.message);
          this.syncHUD();
        }
      } else if (this.nearby === 'shopper') {
        this.ui.toast('Keep the market walkway clear.');
      } else {
        this.ui.toast('Approach a vendor and press E to inspect their licence.');
      }
    }

    this.state.save();
    this.syncHUD();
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

      this.ui.setChaseAlert?.('active', 'POLICE CHASE ACTIVE');
      this.showChaseToast('POLICE ALERT! They are chasing you!');
    }

    if (result === 'escaped' && this.chaseActive) {
      this.chaseActive = false;
      this.state.objective =
        'You escaped the police! Your stall is still open.';

      this.ui.setChaseAlert?.('escaped', 'YOU ESCAPED!');
      this.ui.toast('YOU ESCAPED! The officer returned to patrol.');
    }

    if (result === 'caught') {
      this.chaseActive = false;
      this.police.stopChase();

      this.ui.setChaseAlert?.('caught', 'CAUGHT! STALL INSPECTED');

      if (this.police.inspectStall()) {
        this.state.closeStall();
        this.setPlacedStallOpen(false);

        this.ui.toast(
          this.state.fines.outstanding > 0
            ? `CAUGHT! ₹${this.state.fines.outstanding} fine remains unpaid.`
            : 'CAUGHT! ₹200 fine paid.'
        );

        this.state.save();
      }

      this.state.objective =
        'Police inspection complete. Your stall was closed.';

      this.syncHUD();
    }

    if (!activeUnlicensedStall && result !== 'caught') {
      this.chaseActive = false;
    }
  }

  // Police Mode uses manual inspections.
  // Vendors do not automatically flee or get caught here.
  updateOfficerMode(dt, playerPosition) {
    for (const vendor of this.vendors) {
      if (vendor.isCaught) continue;

      vendor.update(dt, null, this.elapsed);
    }
  }

  showChaseToast(message) {
    const now = this.elapsed;

    if (now - this.lastToast > 4) {
      this.ui.toast(message);
      this.lastToast = now;
    }
  }

  updateCustomers(dt) {
    const stallOpen =
      this.running &&
      this.state.role === 'vendor' &&
      this.state.stall.isOpen &&
      this.market.playerStallPlaced &&
      this.market.playerStallOpen;

    const stallPosition = stallOpen
      ? this.market.playerStall.position
      : null;

    for (const shopper of this.shoppers) {
      shopper.update(
        dt,
        this.elapsed,
        stallPosition,
        stallOpen
      );

      if (shopper.purchaseReady && stallOpen) {
        const sold = this.state.sell('tshirt');

        shopper.completePurchase(sold);

        if (sold) {
          this.state.save();
          this.syncHUD();

          if (this.elapsed - this.lastCustomerToast > 2) {
            this.ui.toast('CUSTOMER PURCHASED A T-SHIRT! +₹120');
            this.lastCustomerToast = this.elapsed;
          }
        } else {
          if (this.elapsed - this.lastCustomerToast > 3) {
            this.ui.toast('OUT OF T-SHIRTS! Restock your inventory.');
            this.lastCustomerToast = this.elapsed;
          }
        }
      }
    }
  }

  update(dt) {
    this.elapsed += dt;

    if (this.placementActive) {
      this.updateStallPlacement(dt);
    } else {
      this.player.update(dt);
    }

    const p = this.player.position;

    this.playerMarker.position.copy(p);
    this.playerMarker.rotation.y = this.player.yaw;

    this.updateCustomers(dt);

    this.state.time += dt * 0.55;

    if (this.state.time >= 19 * 60) {
      this.state.time = 9 * 60;
    }

    if (!this.placementActive) {
      if (this.state.role === 'vendor') {
        this.updateVendorMode(dt, p);
      } else if (this.state.role === 'officer') {
        this.updateOfficerMode(dt, p);
      }
    }

    this.nearby = null;
    this.nearbyVendor = null;

    if (!this.placementActive) {
      if (this.state.role === 'vendor') {
        const playerStall = this.market.playerStall;

        if (
          playerStall &&
          this.market.playerStallPlaced &&
          playerStall.visible &&
          p.distanceTo(playerStall.position) < 4
        ) {
          this.nearby = 'playerStall';
        }
      } else {
        let closestVendor = null;
        let closestDistance = 2.5;

        for (const vendor of this.vendors) {
          if (vendor.isCaught || vendor.isInspected) continue;

          const distance = p.distanceTo(vendor.group.position);

          if (distance < closestDistance) {
            closestDistance = distance;
            closestVendor = vendor;
          }
        }

        if (closestVendor) {
          this.nearby = 'vendor';
          this.nearbyVendor = closestVendor;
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

    this.ui.showInteraction(!!this.nearby);
    this.ui.updateClock(this.state.time);
    this.ui.updateMoney(this.state.money);

    this.ui.updateObjective(
      this.placementActive
        ? 'PLACING STALL — WASD move • R rotate • E confirm • ESC cancel'
        : this.state.objective
    );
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
    window.removeEventListener('keyup', this.handlePlacementKeyUp);
    window.removeEventListener('blur', this.handlePlacementBlur);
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
