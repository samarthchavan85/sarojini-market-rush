
import * as THREE from 'three';

const colours = [
  '#e78a62',
  '#4f83a7',
  '#8a6eb1',
  '#d6aa45',
  '#4f9275'
];

const VENDOR_POSITIONS = [
  [-30, -40],
  [30, -40],
  [-30, 40],
  [30, 40]
];

export class VendorNPC {
  constructor(scene, index = 0, licensed = false) {
    this.scene = scene;
    this.licensed = licensed;

    this.group = new THREE.Group();
    this.stall = new THREE.Group();

    this.isFleeing = false;
    this.isCaught = false;

    this.isInspected = false;
    this.hasBeenFined = false;

    this.fineAmount = 200;
    this.phase = Math.random() * Math.PI * 2;

    const position =
      VENDOR_POSITIONS[index % VENDOR_POSITIONS.length];

    this.group.position.set(position[0], 0, position[1]);
    this.stall.position.set(position[0], 0, position[1] + 1.8);

    this.createCharacter(index);
    this.createStall(index);

    this.scene.add(this.group);
    this.scene.add(this.stall);
  }

  createCharacter(index) {
    const shirt = new THREE.MeshStandardMaterial({
      color: colours[index % colours.length]
    });

    const skin = new THREE.MeshStandardMaterial({
      color: '#b98260'
    });

    const trousers = new THREE.MeshStandardMaterial({
      color: '#394653'
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.65, 3, 6),
      shirt
    );

    body.position.y = 1.05;
    this.group.add(body);

    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.23, 8, 7),
      skin
    );

    head.position.y = 1.72;
    this.group.add(head);

    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 0.55, 0.25),
      trousers
    );

    legs.position.y = 0.35;
    this.group.add(legs);

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.55, 0.18),
        shirt
      );

      arm.position.set(side * 0.37, 1.05, 0);
      this.group.add(arm);
    }
  }

  createStall(index) {
    const wood = new THREE.MeshStandardMaterial({
      color: '#9a6842'
    });

    const fabric = new THREE.MeshStandardMaterial({
      color: colours[index % colours.length]
    });

    const table = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.18, 1.1),
      wood
    );

    table.position.y = 0.9;
    this.stall.add(table);

    const counter = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 0.12, 1.1),
      fabric
    );

    counter.position.y = 1.05;
    this.stall.add(counter);

    const legGeometry = new THREE.BoxGeometry(
      0.12, 0.9, 0.12
    );

    for (const x of [-0.85, 0.85]) {
      for (const z of [-0.4, 0.4]) {
        const leg = new THREE.Mesh(legGeometry, wood);
        leg.position.set(x, 0.45, z);
        this.stall.add(leg);
      }
    }

    const signMaterial = new THREE.MeshStandardMaterial({
      color: this.licensed ? '#3d805d' : '#b65a43'
    });

    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.4, 0.35, 0.08),
      signMaterial
    );

    sign.position.set(0, 1.65, -0.48);
    this.stall.add(sign);

    this.stall.visible = true;
  }

  // Called when the player presses E near this vendor.
  inspect() {
    if (this.isCaught || this.isInspected) {
      return null;
    }

    this.isInspected = true;
    this.isFleeing = false;

    if (this.licensed) {
      return {
        success: true,
        licensed: true,
        fineAmount: 0,
        message: 'Valid licence verified. No fine issued.'
      };
    }

    this.hasBeenFined = true;
    this.isCaught = true;
    this.stall.visible = false;

    return {
      success: true,
      licensed: false,
      fineAmount: this.fineAmount,
      message: `Unlicensed vendor fined ₹${this.fineAmount}.`
    };
  }

  update(dt, officerPosition = null, elapsed = 0) {
    if (this.isCaught) return;

    // Vendors remain at their stalls until inspected.
    this.group.position.y =
      Math.abs(Math.sin(elapsed * 3 + this.phase)) * 0.025;
  }

  dispose() {
    this.scene.remove(this.group);
    this.scene.remove(this.stall);

    for (const object of [this.group, this.stall]) {
      object.traverse((child) => {
        if (child.isMesh) {
          child.geometry.dispose();

          if (Array.isArray(child.material)) {
            child.material.forEach(material => material.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    }
  }
}
