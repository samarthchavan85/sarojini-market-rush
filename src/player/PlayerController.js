
import * as THREE from 'three';

export class PlayerController {
  constructor(camera, domElement) {
    this.camera = camera;
    this.dom = domElement;

    this.position = new THREE.Vector3(0, 0, 7);

    this.yaw = 0;
    this.pitch = -0.18;

    this.keys = {};
    this.joystick = { x: 0, y: 0 };

    this.jog = false;
    this.enabled = true;

    this.target = new THREE.Vector3();
    this.cameraOffset = new THREE.Vector3(0, 4.1, 7.5);

    this.worldBounds = {
      minX: -70,
      maxX: 70,
      minZ: -70,
      maxZ: 70
    };

    window.addEventListener('keydown', e => {
      this.keys[e.code] = true;

      if (['Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) {
        e.preventDefault();
      }
    });

    window.addEventListener('keyup', e => {
      this.keys[e.code] = false;
    });

    domElement.addEventListener('click', () => {
      if (
        this.enabled &&
        !this.isTouch() &&
        document.pointerLockElement !== domElement
      ) {
        domElement.requestPointerLock?.();
      }
    });

    document.addEventListener('mousemove', e => {
      if (
        document.pointerLockElement === domElement &&
        this.enabled
      ) {
        this.yaw -= e.movementX * 0.0025;

        this.pitch = THREE.MathUtils.clamp(
          this.pitch - e.movementY * 0.0018,
          -0.65,
          0.25
        );
      }
    });

    this.touchLook = null;

    domElement.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && this.enabled) {
        this.touchLook = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY
        };
      }
    });

    domElement.addEventListener('pointermove', e => {
      if (
        e.pointerType === 'touch' &&
        this.touchLook?.id === e.pointerId &&
        this.enabled
      ) {
        const dx = e.clientX - this.touchLook.x;
        const dy = e.clientY - this.touchLook.y;

        this.yaw -= dx * 0.006;

        this.pitch = THREE.MathUtils.clamp(
          this.pitch - dy * 0.003,
          -0.65,
          0.25
        );

        this.touchLook.x = e.clientX;
        this.touchLook.y = e.clientY;
      }
    });

    const clearTouchLook = e => {
      if (this.touchLook?.id === e.pointerId) {
        this.touchLook = null;
      }
    };

    domElement.addEventListener('pointerup', clearTouchLook);
    domElement.addEventListener('pointercancel', clearTouchLook);
  }

  isTouch() {
    return matchMedia('(pointer: coarse)').matches;
  }

  update(dt) {
    if (!this.enabled) return;

    let forward =
      (this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) -
      (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0) +
      this.joystick.y;

    let side =
      (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) -
      (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0) +
      this.joystick.x;

    const length = Math.hypot(forward, side);

    if (length > 1) {
      forward /= length;
      side /= length;
    }

    const speed = (
      this.keys.ShiftLeft ||
      this.keys.ShiftRight ||
      this.jog
        ? 7
        : 4.2
    ) * dt;

    const f = new THREE.Vector3(
      -Math.sin(this.yaw),
      0,
      -Math.cos(this.yaw)
    );

    const r = new THREE.Vector3(
      Math.cos(this.yaw),
      0,
      -Math.sin(this.yaw)
    );

    this.position.addScaledVector(f, forward * speed);
    this.position.addScaledVector(r, side * speed);

    // Expanded v0.3 market boundaries
    this.position.x = THREE.MathUtils.clamp(
      this.position.x,
      this.worldBounds.minX,
      this.worldBounds.maxX
    );

    this.position.z = THREE.MathUtils.clamp(
      this.position.z,
      this.worldBounds.minZ,
      this.worldBounds.maxZ
    );

    // Third-person camera
    const offset = this.cameraOffset
      .clone()
      .applyAxisAngle(new THREE.Vector3(0, 1, 0), this.yaw);

    const desired = this.position.clone().add(offset);
    desired.y += this.pitch * 2;

    this.camera.position.lerp(
      desired,
      1 - Math.pow(0.001, dt)
    );

    this.target
      .copy(this.position)
      .add(new THREE.Vector3(0, 1.2, 0));

    this.camera.lookAt(this.target);
  }

  dispose() {
    if (document.pointerLockElement === this.dom) {
      document.exitPointerLock?.();
    }
  }
}
