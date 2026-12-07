
import * as THREE from 'three';

const colours = [
  '#e78a62',
  '#4f83a7',
  '#8a6eb1',
  '#d6aa45',
  '#4f9275',
  '#d46b83'
];

export class Shopper {
  constructor(scene, index) {
    this.scene = scene;
    this.index = index;

    this.group = new THREE.Group();

    this.phase = Math.random() * Math.PI * 2;
    this.speed = 1.0 + Math.random() * 0.5;

    this.state = 'walking';
    this.target = new THREE.Vector3();
    this.purchaseTimer = 0;
    this.purchaseReady = false;
    this.hasPurchased = false;
    this.leaveTimer = 0;

    this.shirtMaterial = new THREE.MeshStandardMaterial({
      color: colours[index % colours.length]
    });

    const skin = new THREE.MeshStandardMaterial({
      color: '#b98260'
    });

    const pants = new THREE.MeshStandardMaterial({
      color: '#394653'
    });

    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.28, 0.65, 3, 6),
      this.shirtMaterial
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
      pants
    );

    legs.position.y = 0.35;
    this.group.add(legs);

    this.spawn();

    scene.add(this.group);
  }

  randomMarketPosition() {
    return new THREE.Vector3(
      THREE.MathUtils.randFloat(-18, 18),
      0,
      THREE.MathUtils.randFloat(-18, 18)
    );
  }

  spawn() {
    const position = this.randomMarketPosition();

    this.group.position.copy(position);
    this.group.rotation.y = Math.random() * Math.PI * 2;

    this.target.copy(this.randomMarketPosition());

    this.state = 'walking';
    this.purchaseTimer = 0;
    this.purchaseReady = false;
    this.hasPurchased = false;
    this.leaveTimer = 0;
  }

  moveTowards(target, dt, speed = this.speed) {
    const dx = target.x - this.group.position.x;
    const dz = target.z - this.group.position.z;

    const distance = Math.hypot(dx, dz);

    if (distance < 0.1) return true;

    const step = Math.min(distance, speed * dt);

    this.group.position.x += (dx / distance) * step;
    this.group.position.z += (dz / distance) * step;

    this.group.rotation.y = Math.atan2(dx, dz);

    return distance < 0.5;
  }

  update(dt, elapsed, stallPosition = null, stallOpen = false) {
    if (this.state === 'walking') {
      if (stallOpen && stallPosition && Math.random() < 0.015) {
        this.target.set(
          stallPosition.x + THREE.MathUtils.randFloat(-2.5, 2.5),
          0,
          stallPosition.z + THREE.MathUtils.randFloat(2, 4)
        );

        this.state = 'approaching';
      } else {
        if (
          Math.hypot(
            this.target.x - this.group.position.x,
            this.target.z - this.group.position.z
          ) < 0.8
        ) {
          this.target.copy(this.randomMarketPosition());
        }

        this.moveTowards(this.target, dt);
      }
    }

    else if (this.state === 'approaching') {
      if (!stallOpen || !stallPosition) {
        this.state = 'walking';
        this.target.copy(this.randomMarketPosition());
      } else {
        this.target.x = stallPosition.x;
        this.target.z = stallPosition.z + 2.5;

        if (this.moveTowards(this.target, dt, this.speed * 1.15)) {
          this.state = 'browsing';
          this.purchaseTimer = 3 + Math.random() * 3;
        }
      }
    }

    else if (this.state === 'browsing') {
      this.purchaseTimer -= dt;

      if (!stallOpen) {
        this.state = 'leaving';
        this.target.copy(this.randomMarketPosition());
      } else if (this.purchaseTimer <= 0 && !this.hasPurchased) {
        this.purchaseReady = true;
      }

      this.group.rotation.y = Math.PI;
    }

    else if (this.state === 'leaving') {
      if (this.moveTowards(this.target, dt)) {
        this.spawn();
      }
    }

    this.group.position.y =
      Math.abs(Math.sin(elapsed * 5 + this.phase)) * 0.035;
  }

  completePurchase(success) {
    this.purchaseReady = false;

    if (success) {
      this.hasPurchased = true;
      this.state = 'leaving';
      this.target.copy(this.randomMarketPosition());
    } else {
      this.state = 'leaving';
      this.target.copy(this.randomMarketPosition());
    }
  }

  dispose() {
    this.scene.remove(this.group);

    this.group.traverse((object) => {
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
}
