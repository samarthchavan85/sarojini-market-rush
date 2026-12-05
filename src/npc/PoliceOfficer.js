
import * as THREE from 'three';

const WORLD_LIMIT = 68;

export class PoliceOfficer {
  constructor(scene, gameState) {
    this.scene = scene;
    this.gameState = gameState;

    this.group = new THREE.Group();

    const khaki = new THREE.MeshStandardMaterial({ color: '#b69b65' });
    const dark = new THREE.MeshStandardMaterial({ color: '#252b30' });
    const skin = new THREE.MeshStandardMaterial({ color: '#b98260' });

    // Body
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.65, 0.8, 0.35),
      khaki
    );
    body.position.y = 1.25;
    this.group.add(body);

    // Head
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 12, 10),
      skin
    );
    head.position.y = 1.85;
    this.group.add(head);

    // Police cap
    const cap = new THREE.Mesh(
      new THREE.BoxGeometry(0.48, 0.13, 0.42),
      khaki
    );
    cap.position.y = 2.08;
    this.group.add(cap);

    // Cap brim
    const brim = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.035, 0.22),
      dark
    );
    brim.position.set(0, 2.03, 0.18);
    this.group.add(brim);

    // Belt
    const belt = new THREE.Mesh(
      new THREE.BoxGeometry(0.68, 0.09, 0.38),
      dark
    );
    belt.position.y = 0.88;
    this.group.add(belt);

    // Legs
    const legs = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.65, 0.32),
      khaki
    );
    legs.position.y = 0.48;
    this.group.add(legs);

    // Shoes
    const shoes = new THREE.Mesh(
      new THREE.BoxGeometry(0.58, 0.14, 0.4),
      dark
    );
    shoes.position.y = 0.1;
    this.group.add(shoes);

    this.group.position.set(0, 0, -15);
    this.scene.add(this.group);

    // Movement
    this.patrolSpeed = 1.1;
    this.chaseSpeed = 4.2;
    this.direction = 1;
    this.patrolLimit = 65;

    // Detection
    this.detectionRange = 12;
    this.escapeRange = 23;
    this.catchRange = 1.5;

    // State
    this.isChasing = false;
    this.target = null;
    this.inspectionCooldown = 0;
    this.lastInspection = false;
  }

  update(dt, targetPosition = null) {
    this.inspectionCooldown = Math.max(
      0,
      this.inspectionCooldown - dt
    );

    if (targetPosition) {
      const distance = this.group.position.distanceTo(targetPosition);

      if (!this.isChasing && distance < this.detectionRange) {
        this.startChase(targetPosition);
      }

      if (this.isChasing) {
        if (distance <= this.catchRange) {
          return 'caught';
        }

        if (distance > this.escapeRange) {
          this.stopChase();
          return 'escaped';
        }

        this.moveTowards(targetPosition, this.chaseSpeed, dt);
        return 'chasing';
      }
    } else if (this.isChasing) {
      this.stopChase();
    }

    this.patrol(dt);
    return 'patrolling';
  }

  startChase(targetPosition) {
    this.isChasing = true;
    this.target = targetPosition;
  }

  stopChase() {
    this.isChasing = false;
    this.target = null;
  }

  moveTowards(targetPosition, speed, dt) {
    const direction = new THREE.Vector3()
      .subVectors(targetPosition, this.group.position);

    direction.y = 0;

    if (direction.lengthSq() < 0.001) return;

    direction.normalize();

    this.group.position.addScaledVector(
      direction,
      speed * dt
    );

    // Keep police within the expanded market.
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
      direction.x,
      direction.z
    );
  }

  patrol(dt) {
    this.group.position.z += this.direction * this.patrolSpeed * dt;

    if (this.group.position.z >= this.patrolLimit) {
      this.group.position.z = this.patrolLimit;
      this.direction = -1;
    }

    if (this.group.position.z <= -this.patrolLimit) {
      this.group.position.z = -this.patrolLimit;
      this.direction = 1;
    }

    this.group.rotation.y = this.direction > 0 ? Math.PI : 0;
  }

  inspectStall() {
    if (this.inspectionCooldown > 0) return false;

    this.inspectionCooldown = 5;
    this.lastInspection = this.gameState.issueFine();

    return this.lastInspection;
  }

  dispose() {
    this.scene.remove(this.group);

    this.group.traverse((object) => {
      if (object.isMesh) {
        object.geometry.dispose();
        object.material.dispose();
      }
    });
  }
}
