
import * as THREE from 'three';

const colours = [
  '#e78a62',
  '#4f83a7',
  '#8a6eb1',
  '#d6aa45',
  '#4f9275'
];

// Vendor positions distributed across the expanded market.
const VENDOR_POSITIONS = [
  [-30, -40],
  [30, -40],
  [-30, 40],
  [30, 40]
];

const WORLD_LIMIT = 68;

export class VendorNPC {
  constructor(scene, index = 0, licensed = false) {
    this.scene = scene;
    this.licensed = licensed;

    this.group = new THREE.Group();
    this.stall = new THREE.Group();

    this.isFleeing = false;
    this.isCaught = false;

    this.detectionRange = 10;
    this.escapeRange = 19;
    this.catchRange = 1.5;

    this.speed = 3.8;
    this.walkSpeed = 0.45;

    this.direction = new THREE.Vector3(
      Math.random() - 0.5,
      0,
      Math.random() - 0.5
    ).normalize();

    this.phase = Math.random() * Math.PI * 2;

    const position =
      VENDOR_POSITIONS[index % VENDOR_POSITIONS.length];

    const startX = position[0];
    const startZ = position[1];

    this.group.position.set(startX, 0, startZ);
    this.stall.position.set(startX, 0, startZ + 1.8);

    this.createCharacter(index);
    this.createStall(index);

    scene.add(this.group);
    scene.add(this.stall);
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

    const armMaterial = shirt;

    for (const side of [-1, 1]) {
      const arm = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.55, 0.18),
        armMaterial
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

    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.12, 0.9, 0.12),
      wood
    );

    for (const x of [-0.85, 0.85]) {
      for (const z of [-0.4, 0.4]) {
        const leg = legs.clone();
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

  update(dt, officerPosition, elapsed = 0) {
    if (this.isCaught) return;

    if (officerPosition && !this.licensed) {
      const distance = this.group.position.distanceTo(
        officerPosition
      );

      if (!this.isFleeing && distance < this.detectionRange) {
        this.startFleeing(officerPosition);
      }

      if (this.isFleeing) {
        if (distance <= this.catchRange) {
          this.isCaught = true;
          this.stall.visible = false;
          return;
        }

        if (distance > this.escapeRange) {
          this.stopFleeing();
        }
      }
    }

    if (this.isFleeing) {
      this.group.position.addScaledVector(
        this.direction,
        this.speed * dt
      );

      this.group.position.x = THREE.MathUtils.clamp(
        this.group.position.x,
        -WORLD_LIMIT,
        WORLD_LIMIT
      );

      this.group.position.z = THREE.MathUtils.clamp(
        this.group.position.z,
        -WORLD_LIMIT,
        WORLD_LIMIT
      );

      this.group.rotation.y = Math.atan2(
        this.direction.x,
        this.direction.z
      );

      this.stall.visible = false;
    } else {
      this.group.position.y =
        Math.abs(Math.sin(elapsed * 3 + this.phase)) * 0.025;
    }
  }

  startFleeing(officerPosition) {
    if (this.licensed || this.isCaught) return;

    this.isFleeing = true;
    this.stall.visible = false;

    this.direction
      .subVectors(this.group.position, officerPosition)
      .setY(0)
      .normalize();

    if (this.direction.lengthSq() < 0.001) {
      this.direction.set(1, 0, 0);
    }
  }

  stopFleeing() {
    this.isFleeing = false;
    this.stall.visible = true;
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
