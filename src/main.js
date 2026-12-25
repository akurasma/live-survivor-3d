import * as THREE from 'three';
import './style.css';

const canvas = document.querySelector('#game-canvas');
const ui = {
  healthFill: document.querySelector('#health-fill'), healthText: document.querySelector('#health-text'),
  level: document.querySelector('#level-text'), kills: document.querySelector('#kills-text'),
  timer: document.querySelector('#timer-text'), xpFill: document.querySelector('#xp-fill'), xpText: document.querySelector('#xp-text'),
  levelOverlay: document.querySelector('#level-overlay'), upgradeOptions: document.querySelector('#upgrade-options'),
  gameOver: document.querySelector('#gameover-overlay'), resultTime: document.querySelector('#result-time'),
  resultKills: document.querySelector('#result-kills'), resultLevel: document.querySelector('#result-level'),
  restart: document.querySelector('#restart-button'), center: document.querySelector('#center-message'), toast: document.querySelector('#toast')
};

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x66736b);
scene.fog = new THREE.FogExp2(0x66736b, 0.014);
const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 180);
camera.position.set(11, 15, 13);
camera.lookAt(0, 0, 0);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;

scene.add(new THREE.HemisphereLight(0xb8c9c2, 0x34332b, 1.6));
const sun = new THREE.DirectionalLight(0xffdfb1, 3.1);
sun.position.set(-18, 28, 13); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -35; sun.shadow.camera.right = 35; sun.shadow.camera.top = 35; sun.shadow.camera.bottom = -35;
sun.shadow.bias = -0.00018; scene.add(sun);
const coolFill = new THREE.DirectionalLight(0x8ab2c6, 1.0); coolFill.position.set(18, 10, -20); scene.add(coolFill);

const mats = {
  asphalt: new THREE.MeshStandardMaterial({ color: 0x363b39, roughness: 0.96 }),
  sidewalk: new THREE.MeshStandardMaterial({ color: 0x777b70, roughness: 1 }),
  concrete: new THREE.MeshStandardMaterial({ color: 0x6c716b, roughness: 0.95 }),
  darkConcrete: new THREE.MeshStandardMaterial({ color: 0x414944, roughness: 0.98 }),
  window: new THREE.MeshStandardMaterial({ color: 0x172426, roughness: 0.28, metalness: 0.4 }),
  rust: new THREE.MeshStandardMaterial({ color: 0x76503a, roughness: 0.84, metalness: 0.16 }),
  yellow: new THREE.MeshStandardMaterial({ color: 0xc0a74f, roughness: 0.75 }),
  player: new THREE.MeshStandardMaterial({ color: 0xb7c6bd, roughness: 0.68 }),
  jacket: new THREE.MeshStandardMaterial({ color: 0x344b42, roughness: 0.78 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xb58c70, roughness: 0.82 }),
  zombie: new THREE.MeshStandardMaterial({ color: 0x667a5c, roughness: 0.94 }),
  zombieDark: new THREE.MeshStandardMaterial({ color: 0x29352e, roughness: 0.9 }),
  blood: new THREE.MeshStandardMaterial({ color: 0x512b27, roughness: 0.9 }),
  xp: new THREE.MeshStandardMaterial({ color: 0x79e6cd, emissive: 0x1d786a, emissiveIntensity: 1.4, roughness: 0.25, metalness: 0.25 }),
  bullet: new THREE.MeshStandardMaterial({ color: 0xffe59a, emissive: 0xff9e38, emissiveIntensity: 2.2 })
};

const ground = new THREE.Mesh(new THREE.PlaneGeometry(100, 100), mats.asphalt);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const grid = new THREE.GridHelper(100, 50, 0x59645e, 0x414a44); grid.position.y = 0.012; grid.material.transparent = true; grid.material.opacity = 0.13; scene.add(grid);

function box(parent, w, h, d, material, x, y, z, cast = true) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z); mesh.castShadow = cast; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function cylinder(parent, rt, rb, h, material, x, y, z, segments = 10) {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, segments), material);
  mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
}
function buildBuilding(x, z, w, d, h, seed) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  const bodyMat = new THREE.MeshStandardMaterial({ color: [0x555e58, 0x66665b, 0x4d5753, 0x777366][seed % 4], roughness: 0.98 });
  box(g, w, h, d, bodyMat, 0, h / 2, 0);
  box(g, w + 0.5, 0.25, d + 0.5, mats.darkConcrete, 0, h + 0.08, 0);
  const cols = Math.max(2, Math.floor(w / 2.3)); const rows = Math.max(2, Math.floor(h / 2.5));
  for (let ix = 0; ix < cols; ix++) for (let iz = 0; iz < rows; iz++) {
    const wx = -w / 2 + (ix + 0.5) * w / cols;
    const wy = 1.25 + iz * (h - 1.8) / rows;
    if ((ix * 7 + iz * 3 + seed) % 5 === 0) continue;
    box(g, 0.62, 0.85, 0.08, mats.window, wx, wy, d / 2 + 0.045, false);
    if ((ix + iz + seed) % 4 === 0) box(g, 0.68, 0.08, 0.13, mats.rust, wx, wy - 0.48, d / 2 + 0.04, false);
  }
  // 壁の欠けを表現する瓦礫と露出した鉄骨
  if (seed % 2 === 0) {
    box(g, w * 0.3, 0.55, 0.6, mats.concrete, w * 0.2, h + 0.38, -d * 0.25);
    cylinder(g, 0.045, 0.045, 2.2, mats.rust, -w * 0.23, h - 0.4, d * 0.46, 7).rotation.z = 0.22;
  }
  return g;
}

// 遠景の廃ビル群
let buildingSeed = 0;
for (let x = -31; x <= 31; x += 13) {
  buildBuilding(x, -29, 9 + (buildingSeed % 3), 8, 9 + (buildingSeed % 4) * 2.2, buildingSeed++);
  buildBuilding(x, 29, 9 + (buildingSeed % 3), 8, 10 + (buildingSeed % 4) * 2, buildingSeed++);
}
for (let z = -16; z <= 16; z += 14) {
  buildBuilding(-32, z, 8, 9, 10 + (buildingSeed % 3) * 2, buildingSeed++);
  buildBuilding(32, z, 8, 9, 8 + (buildingSeed % 4) * 2, buildingSeed++);
}

// 道路の白線・壊れた車・街灯
const lineMat = new THREE.MeshStandardMaterial({ color: 0xb1aa8b, roughness: 1, transparent: true, opacity: 0.35 });
for (let i = -3; i <= 3; i++) box(scene, 0.08, 0.018, 1.6, lineMat, i * 2.3, 0.02, -1.5, false);
const carBodyMat = new THREE.MeshStandardMaterial({ color: 0x505d5b, metalness: 0.45, roughness: 0.7 });
const rubberMat = new THREE.MeshStandardMaterial({ color: 0x171a19, roughness: 1 });
function createWreck(x, z, rot = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rot; scene.add(g);
  box(g, 3.2, 0.72, 1.55, carBodyMat, 0, 0.62, 0);
  box(g, 1.65, 0.72, 1.35, mats.window, -0.1, 1.22, 0);
  for (const wx of [-1.05, 1.05]) for (const wz of [-0.83, 0.83]) cylinder(g, 0.38, 0.38, 0.22, rubberMat, wx, 0.39, wz, 12).rotation.x = Math.PI / 2;
  box(g, 0.55, 0.08, 1.62, mats.rust, 0.7, 1.0, 0.02);
}
createWreck(-9, -7, 0.25); createWreck(10, 8, -0.5); createWreck(13, -12, 0.2);
for (const [x,z] of [[-15,8],[15,-4],[-4,14],[5,-17]]) {
  cylinder(scene, 0.09, 0.13, 5.2, mats.darkConcrete, x, 2.6, z, 8);
  box(scene, 0.8, 0.17, 0.35, mats.rust, x, 5.1, z);
}
// 散らばった瓦礫
for (let i = 0; i < 45; i++) {
  const a = Math.random() * Math.PI * 2, r = 5 + Math.random() * 22;
  const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.18 + Math.random() * 0.38, 0), i % 3 ? mats.concrete : mats.rust);
  rock.position.set(Math.cos(a) * r, 0.12, Math.sin(a) * r); rock.rotation.set(Math.random(), Math.random(), Math.random()); rock.castShadow = true; scene.add(rock);
}

function makeSurvivor() {
  const g = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.65, 4, 8), mats.jacket); torso.position.y = 1.08; torso.castShadow = true; g.add(torso);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 16, 12), mats.skin); head.position.y = 1.78; head.castShadow = true; g.add(head);
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.27, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: 0x4b5a52, roughness: 0.6, metalness: 0.12 })); helmet.position.y = 1.85; helmet.castShadow = true; g.add(helmet);
  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.105, 0.43, 3, 7), mats.jacket); arm.position.set(side * 0.43, 1.12, -0.02); arm.rotation.z = side * -0.22; arm.castShadow = true; g.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.38, 3, 7), mats.darkConcrete); leg.position.set(side * 0.17, 0.36, 0); leg.castShadow = true; g.add(leg);
  }
  const pack = box(g, 0.42, 0.55, 0.24, mats.rust, 0, 1.12, -0.32); pack.castShadow = true;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.035, 8, 36), new THREE.MeshBasicMaterial({ color: 0x8ee5cb, transparent: true, opacity: 0.28 })); ring.rotation.x = Math.PI / 2; ring.position.y = 0.035; g.add(ring);
  return g;
}
const player = makeSurvivor(); player.position.y = 0; scene.add(player);
const playerState = { hp: 100, maxHp: 100, speed: 6.2, level: 1, xp: 0, xpNext: 5, kills: 0, damage: 1, fireRate: 0.65, bulletSpeed: 18, magnet: 1.7, invuln: 0 };

const zombies = [], bullets = [], gems = [], effects = [];
const clock = new THREE.Clock();
const keys = new Set();
let elapsed = 0, spawnTimer = 0, shootTimer = 0, gameRunning = true, pausedForUpgrade = false, toastTimer = 0, centerTimer = 0;
const tempVec = new THREE.Vector3();

function makeZombie(big = false) {
  const g = new THREE.Group();
  const scale = big ? 1.55 : 1;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34 * scale, 0.54 * scale, 4, 8), big ? mats.zombieDark : mats.zombie); body.position.y = 0.92 * scale; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.24 * scale, 12, 10), mats.zombie); head.position.y = 1.55 * scale; head.castShadow = true; g.add(head);
  const eyeMat = new THREE.MeshStandardMaterial({ color: 0xe5a17d, emissive: 0x6d241c, emissiveIntensity: 0.8 });
  for (const sx of [-1,1]) { const eye = new THREE.Mesh(new THREE.SphereGeometry(0.035 * scale, 8, 6), eyeMat); eye.position.set(sx * 0.09 * scale, 1.58 * scale, 0.2 * scale); g.add(eye); }
  for (const sx of [-1,1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.1 * scale, 0.48 * scale, 3, 7), mats.zombieDark); arm.position.set(sx * 0.42 * scale, 1.05 * scale, 0.1 * scale); arm.rotation.z = sx * -0.65; arm.castShadow = true; g.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.12 * scale, 0.35 * scale, 3, 7), mats.zombieDark); leg.position.set(sx * 0.16 * scale, 0.32 * scale, 0); leg.castShadow = true; g.add(leg);
  }
  const shadow = new THREE.Mesh(new THREE.CircleGeometry(0.52 * scale, 16), new THREE.MeshBasicMaterial({ color: 0x0b100d, transparent: true, opacity: 0.38 })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.025; g.add(shadow);
  const hp = big ? 8 : 2.2;
  g.userData = { hp, maxHp: hp, speed: big ? 1.65 : 2.25 + Math.random() * 0.55, damage: big ? 19 : 7, radius: big ? 0.7 : 0.43, big, phase: Math.random() * 10, hitFlash: 0 };
  return g;
}
function spawnZombie(big = false, position = null) {
  const enemy = makeZombie(big);
  if (position) enemy.position.copy(position);
  else { const a = Math.random() * Math.PI * 2; const r = 17 + Math.random() * 7; enemy.position.set(player.position.x + Math.cos(a) * r, 0, player.position.z + Math.sin(a) * r); }
  scene.add(enemy); zombies.push(enemy); return enemy;
}
function makeBullet(start, direction, damage) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.105, 10, 8), mats.bullet); mesh.position.copy(start); mesh.position.y = 1.15; mesh.castShadow = true; scene.add(mesh);
  bullets.push({ mesh, direction: direction.clone().normalize(), speed: playerState.bulletSpeed, damage, life: 1.8 });
}
function makeGem(position) {
  const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), mats.xp); mesh.position.set(position.x, 0.34, position.z); mesh.castShadow = true; scene.add(mesh); gems.push({ mesh, value: 1, phase: Math.random() * 6 });
}
function burst(position, color = 0xffc77a, size = 0.8) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 })); mesh.position.copy(position); mesh.position.y = 0.5; scene.add(mesh); effects.push({ mesh, life: 0.28, max: 0.28, size });
}
function nearestZombie() {
  let best = null, bestD = Infinity;
  for (const enemy of zombies) { const d = enemy.position.distanceToSquared(player.position); if (d < bestD) { bestD = d; best = enemy; } }
  return best;
}
function showToast(message) { ui.toast.textContent = message; ui.toast.classList.add('show'); toastTimer = 1.6; }
function showCenter(message) { ui.center.innerHTML = message; ui.center.classList.add('show'); centerTimer = 2.2; }

function addXp(amount) {
  playerState.xp += amount;
  if (playerState.xp >= playerState.xpNext) {
    playerState.xp -= playerState.xpNext; playerState.level += 1; playerState.xpNext = Math.ceil(playerState.xpNext * 1.33 + 2);
    openUpgrade();
  }
}
const upgrades = [
  { name: '火力強化', desc: '弾丸のダメージ +35%', icon: '✦', apply: () => { playerState.damage *= 1.35; } },
  { name: '連射速度', desc: '攻撃間隔を短縮', icon: '⌁', apply: () => { playerState.fireRate = Math.max(0.2, playerState.fireRate * 0.82); } },
  { name: '俊敏性', desc: '移動速度 +15%', icon: '➤', apply: () => { playerState.speed *= 1.15; } },
  { name: '応急処置', desc: 'HPを35回復', icon: '✚', apply: () => { playerState.hp = Math.min(playerState.maxHp, playerState.hp + 35); } },
  { name: '磁力装置', desc: '経験値を遠くから回収', icon: '◎', apply: () => { playerState.magnet += 2.1; } },
];
function openUpgrade() {
  pausedForUpgrade = true; ui.upgradeOptions.innerHTML = '';
  const picks = [...upgrades].sort(() => Math.random() - 0.5).slice(0, 3);
  for (const item of picks) {
    const button = document.createElement('button'); button.className = 'upgrade-card';
    button.innerHTML = `<span class="upgrade-icon">${item.icon}</span><strong>${item.name}</strong><small>${item.desc}</small>`;
    button.addEventListener('click', () => { item.apply(); ui.levelOverlay.classList.add('hidden'); pausedForUpgrade = false; showToast(`${item.name} を取得`); updateHud(); });
    ui.upgradeOptions.append(button);
  }
  ui.levelOverlay.classList.remove('hidden'); updateHud();
}
function damagePlayer(amount) {
  if (playerState.invuln > 0 || !gameRunning) return;
  playerState.hp = Math.max(0, playerState.hp - amount); playerState.invuln = 0.6;
  player.traverse((o) => { if (o.isMesh && o.material === mats.jacket) o.material = mats.skin; });
  setTimeout(() => player.traverse((o) => { if (o.isMesh && o.material === mats.skin) o.material = mats.jacket; }), 100);
  if (playerState.hp <= 0) endGame(); updateHud();
}
function endGame() {
  gameRunning = false;
  ui.resultTime.textContent = formatTime(elapsed); ui.resultKills.textContent = String(playerState.kills); ui.resultLevel.textContent = String(playerState.level);
  ui.gameOver.classList.remove('hidden');
}
function formatTime(seconds) { const m = Math.floor(seconds / 60).toString().padStart(2, '0'); const s = Math.floor(seconds % 60).toString().padStart(2, '0'); return `${m}:${s}`; }
function updateHud() {
  ui.healthFill.style.width = `${playerState.hp / playerState.maxHp * 100}%`; ui.healthText.textContent = `${Math.ceil(playerState.hp)} / ${playerState.maxHp}`;
  ui.level.textContent = String(playerState.level).padStart(2, '0'); ui.kills.textContent = String(playerState.kills).padStart(3, '0');
  ui.xpFill.style.width = `${playerState.xp / playerState.xpNext * 100}%`; ui.xpText.textContent = `${playerState.xp} / ${playerState.xpNext}`;
  ui.timer.textContent = formatTime(elapsed);
}

function chaos(type) {
  if (!gameRunning) return;
  if (type === 'horde') {
    for (let i = 0; i < 8; i++) spawnZombie(false);
    showToast('VIEWER EVENT : ZOMBIE HORDE');
  } else if (type === 'brute') {
    spawnZombie(true); showToast('WARNING : BRUTE INBOUND');
  } else if (type === 'meteor') {
    const target = new THREE.Vector3(player.position.x + (Math.random() - 0.5) * 9, 0, player.position.z + (Math.random() - 0.5) * 9);
    const marker = new THREE.Mesh(new THREE.RingGeometry(0.65, 0.85, 32), new THREE.MeshBasicMaterial({ color: 0xff805b, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    marker.rotation.x = -Math.PI / 2; marker.position.copy(target); marker.position.y = 0.055; scene.add(marker);
    setTimeout(() => {
      if (marker.parent) scene.remove(marker);
      const blast = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 12), new THREE.MeshBasicMaterial({ color: 0xff8657, transparent: true, opacity: 0.72 })); blast.position.set(target.x, 0.85, target.z); scene.add(blast); effects.push({ mesh: blast, life: 0.45, max: 0.45, size: 5 });
      for (let i = zombies.length - 1; i >= 0; i--) if (zombies[i].position.distanceTo(target) < 3.1) killZombie(i);
      if (player.position.distanceTo(target) < 2.4) damagePlayer(18);
    }, 1100);
    showToast('WARNING : AIRSTRIKE');
  }
}
document.querySelectorAll('[data-chaos]').forEach(button => button.addEventListener('click', () => chaos(button.dataset.chaos)));

function killZombie(index) {
  const enemy = zombies[index]; if (!enemy) return;
  makeGem(enemy.position); burst(enemy.position, enemy.userData.big ? 0xff9b60 : 0xb5d78d, enemy.userData.big ? 1.5 : 0.7);
  scene.remove(enemy); zombies.splice(index, 1); playerState.kills += 1; updateHud();
}
function updatePlayer(dt) {
  const dir = new THREE.Vector3();
  if (keys.has('KeyW') || keys.has('ArrowUp')) dir.z -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) dir.z += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) dir.x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) dir.x += 1;
  if (dir.lengthSq() > 0) {
    dir.normalize(); player.position.addScaledVector(dir, playerState.speed * dt);
    player.rotation.y = Math.atan2(dir.x, dir.z);
    const bob = Math.sin(elapsed * 12) * 0.035; player.position.y = Math.abs(bob);
  } else player.position.y = 0;
  player.position.x = THREE.MathUtils.clamp(player.position.x, -25, 25); player.position.z = THREE.MathUtils.clamp(player.position.z, -24, 24);
  if (playerState.invuln > 0) playerState.invuln -= dt;
  shootTimer -= dt;
  if (shootTimer <= 0 && zombies.length) {
    const target = nearestZombie();
    if (target) { const direction = target.position.clone().sub(player.position); makeBullet(player.position.clone(), direction, playerState.damage); shootTimer = playerState.fireRate; }
  }
}
function updateZombies(dt) {
  for (let i = zombies.length - 1; i >= 0; i--) {
    const enemy = zombies[i], data = enemy.userData;
    const dir = player.position.clone().sub(enemy.position); const dist = dir.length();
    if (dist > 0.9) { dir.normalize(); enemy.position.addScaledVector(dir, data.speed * dt); enemy.rotation.y = Math.atan2(dir.x, dir.z); }
    enemy.position.y = Math.sin(elapsed * 5 + data.phase) * 0.035;
    if (dist < data.radius + 0.8) damagePlayer(data.damage * dt);
  }
}
function updateBullets(dt) {
  for (let i = bullets.length - 1; i >= 0; i--) {
    const b = bullets[i]; b.mesh.position.addScaledVector(b.direction, b.speed * dt); b.life -= dt;
    let hit = false;
    for (let j = zombies.length - 1; j >= 0; j--) {
      if (b.mesh.position.distanceTo(zombies[j].position.clone().add(new THREE.Vector3(0, 1, 0))) < (zombies[j].userData.big ? 0.9 : 0.58)) {
        zombies[j].userData.hp -= b.damage; burst(b.mesh.position, 0xffd28a, 0.45); hit = true;
        if (zombies[j].userData.hp <= 0) killZombie(j);
        break;
      }
    }
    if (hit || b.life <= 0 || b.mesh.position.distanceTo(player.position) > 45) { scene.remove(b.mesh); bullets.splice(i, 1); }
  }
}
function updateGems(dt) {
  for (let i = gems.length - 1; i >= 0; i--) {
    const gem = gems[i]; gem.mesh.rotation.y += dt * 2.5; gem.mesh.position.y = 0.35 + Math.sin(elapsed * 3 + gem.phase) * 0.08;
    const delta = player.position.clone().sub(gem.mesh.position); const dist = delta.length();
    if (dist < playerState.magnet) gem.mesh.position.addScaledVector(delta.normalize(), Math.min(12 * dt, dist));
    if (dist < 0.8) { addXp(gem.value); scene.remove(gem.mesh); gems.splice(i, 1); }
  }
}
function updateEffects(dt) {
  for (let i = effects.length - 1; i >= 0; i--) {
    const e = effects[i]; e.life -= dt; const p = 1 - Math.max(0, e.life) / e.max;
    e.mesh.scale.setScalar(1 + p * e.size); if (e.mesh.material) e.mesh.material.opacity = Math.max(0, 0.8 * (1 - p));
    if (e.life <= 0) { scene.remove(e.mesh); if (e.mesh.geometry) e.mesh.geometry.dispose(); effects.splice(i, 1); }
  }
}
function updateCamera(dt) {
  const desired = new THREE.Vector3(player.position.x + 11, 15, player.position.z + 13);
  camera.position.lerp(desired, 1 - Math.exp(-3.2 * dt)); camera.lookAt(player.position.x, 0, player.position.z);
}
function updateSpawns(dt) {
  spawnTimer -= dt;
  const maxEnemies = Math.min(85, 18 + Math.floor(elapsed / 12));
  if (spawnTimer <= 0 && zombies.length < maxEnemies) {
    const count = Math.min(3 + Math.floor(elapsed / 50), 7);
    for (let i = 0; i < count && zombies.length < maxEnemies; i++) spawnZombie(false);
    spawnTimer = Math.max(0.75, 2.6 - elapsed * 0.008);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.04);
  if (gameRunning && !pausedForUpgrade) {
    elapsed += dt; updatePlayer(dt); updateSpawns(dt); updateZombies(dt); updateBullets(dt); updateGems(dt); updateEffects(dt); updateCamera(dt);
    if (Math.floor(elapsed) % 5 === 0 && Math.floor(elapsed) !== Math.floor(elapsed - dt)) updateHud();
  } else { updateEffects(dt); updateCamera(dt); }
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) ui.toast.classList.remove('show'); }
  if (centerTimer > 0) { centerTimer -= dt; if (centerTimer <= 0) ui.center.classList.remove('show'); }
  renderer.render(scene, camera);
}

window.addEventListener('keydown', (event) => { const key = event.code; if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(key)) event.preventDefault(); keys.add(key); });
window.addEventListener('keyup', (event) => keys.delete(event.code));
window.addEventListener('blur', () => keys.clear());
window.addEventListener('resize', () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75)); });
ui.restart.addEventListener('click', () => window.location.reload());

// タッチ端末では画面の左半分をドラッグして移動できます。
let touchOrigin = null;
canvas.addEventListener('pointerdown', (event) => { if (event.pointerType === 'touch' && event.clientX < window.innerWidth * 0.58) { touchOrigin = { id: event.pointerId, x: event.clientX, y: event.clientY }; canvas.setPointerCapture(event.pointerId); } });
canvas.addEventListener('pointermove', (event) => {
  if (!touchOrigin || touchOrigin.id !== event.pointerId) return;
  const dx = event.clientX - touchOrigin.x, dy = event.clientY - touchOrigin.y;
  for (const code of ['KeyW','KeyA','KeyS','KeyD']) keys.delete(code);
  if (Math.abs(dx) + Math.abs(dy) > 14) { if (dy < -12) keys.add('KeyW'); if (dy > 12) keys.add('KeyS'); if (dx < -12) keys.add('KeyA'); if (dx > 12) keys.add('KeyD'); }
});
function clearTouch(event) { if (touchOrigin && touchOrigin.id === event.pointerId) { touchOrigin = null; for (const code of ['KeyW','KeyA','KeyS','KeyD']) keys.delete(code); } }
canvas.addEventListener('pointerup', clearTouch); canvas.addEventListener('pointercancel', clearTouch);

showCenter('WAVE 01 <span>— THE CITY IS LOST</span>');
updateHud();
for (let i = 0; i < 7; i++) spawnZombie(false);
animate();
