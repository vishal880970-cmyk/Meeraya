import * as THREE from 'three';
import type { FabricFinish, Model3DId } from '../data/catalog';
import { getFabricAlbedoTexture, getWeaveBumpTexture } from './proceduralTextures';

export type MaterialRole =
  | 'primaryFabric'
  | 'secondaryFabric'
  | 'zari'
  | 'sheer'
  | 'wood'
  | 'brass'
  | 'pearl'
  | 'gemRuby'
  | 'gemEmerald'
  | 'stone';

export interface CoutureModelBundle {
  group: THREE.Group;
  animatedParts: {
    wheel?: THREE.Object3D;
    earrings?: THREE.Object3D[];
    dupatta?: THREE.Object3D;
    tassels?: THREE.Object3D[];
  };
}

function tagPart(
  obj: THREE.Object3D,
  role: MaterialRole,
  explodeOffset: THREE.Vector3,
): THREE.Object3D {
  obj.userData.materialRole = role;
  obj.userData.basePos = obj.position.clone();
  obj.userData.explodeOffset = explodeOffset;
  obj.castShadow = true;
  obj.receiveShadow = true;
  return obj;
}

function makeMaterialSet(
  fabric: FabricFinish,
  maxAnisotropy: number,
): Record<MaterialRole, THREE.Material> {
  const albedo = getFabricAlbedoTexture(fabric, maxAnisotropy);
  const bump = getWeaveBumpTexture(maxAnisotropy);

  return {
    primaryFabric: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#ffffff'),
      map: albedo,
      bumpMap: bump,
      bumpScale: 0.014,
      roughness: fabric.roughness,
      metalness: fabric.metalness,
      sheen: fabric.sheen,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(fabric.sheenColor),
      side: THREE.DoubleSide,
    }),
    secondaryFabric: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(fabric.secondaryColor),
      bumpMap: bump,
      bumpScale: 0.01,
      roughness: Math.min(0.86, fabric.roughness + 0.12),
      metalness: Math.max(0, fabric.metalness - 0.02),
      sheen: fabric.sheen * 0.85,
      sheenColor: new THREE.Color(fabric.sheenColor),
      side: THREE.DoubleSide,
    }),
    zari: new THREE.MeshStandardMaterial({
      color: new THREE.Color(fabric.zariColor),
      metalness: 0.88,
      roughness: 0.22,
    }),
    sheer: new THREE.MeshStandardMaterial({
      color: new THREE.Color(fabric.sheenColor),
      roughness: 0.35,
      metalness: 0.1,
      transparent: true,
      opacity: 0.56,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    wood: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a3121'),
      roughness: 0.45,
      metalness: 0.06,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#cfa349'),
      metalness: 0.9,
      roughness: 0.2,
    }),
    pearl: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#faf5ea'),
      roughness: 0.15,
      metalness: 0.06,
      clearcoat: 0.85,
    }),
    gemRuby: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#9c1528'),
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1,
    }),
    gemEmerald: new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0c7049'),
      roughness: 0.08,
      metalness: 0.12,
      clearcoat: 1,
    }),
    stone: new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d8cbb8'),
      roughness: 0.78,
      metalness: 0.04,
    }),
  };
}

function buildDressStand(mats: Record<MaterialRole, THREE.Material>): THREE.Group {
  const stand = new THREE.Group();

  const basePts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.34, 0),
    new THREE.Vector2(0.32, 0.04),
    new THREE.Vector2(0.2, 0.07),
    new THREE.Vector2(0.065, 0.11),
    new THREE.Vector2(0.04, 0.14),
    new THREE.Vector2(0, 0.14),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(basePts, 28), mats.wood);
  tagPart(baseMesh, 'wood', new THREE.Vector3(0, -0.2, 0));
  stand.add(baseMesh);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.1, 0.015, 10, 28),
    mats.brass,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.11;
  tagPart(collar, 'brass', new THREE.Vector3(0, -0.16, 0));
  stand.add(collar);

  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.028, 1.38, 14),
    mats.brass,
  );
  pole.position.y = 0.82;
  tagPart(pole, 'brass', new THREE.Vector3(0, -0.1, 0));
  stand.add(pole);

  const finialPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.065, 0.02),
    new THREE.Vector2(0.042, 0.11),
    new THREE.Vector2(0.06, 0.17),
    new THREE.Vector2(0.018, 0.24),
    new THREE.Vector2(0, 0.26),
  ];
  const finial = new THREE.Mesh(new THREE.LatheGeometry(finialPts, 20), mats.wood);
  finial.position.y = 1.9;
  tagPart(finial, 'wood', new THREE.Vector3(0, 0.44, 0));
  groupAddFinialRing(stand, mats);
  stand.add(finial);

  return stand;
}

function groupAddFinialRing(stand: THREE.Group, mats: Record<MaterialRole, THREE.Material>) {
  const neckRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.068, 0.012, 8, 24),
    mats.brass,
  );
  neckRing.rotation.x = Math.PI / 2;
  neckRing.position.y = 1.9;
  tagPart(neckRing, 'brass', new THREE.Vector3(0, 0.4, 0));
  stand.add(neckRing);
}

function buildFlutedSkirtGeometry(
  topRadius: number,
  bottomRadius: number,
  height: number,
  pleats: number,
  pleatDepth: number,
): THREE.BufferGeometry {
  const geo = new THREE.CylinderGeometry(
    topRadius,
    bottomRadius,
    height,
    48,
    14,
    true,
  );
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const angle = Math.atan2(z, x);
    const normalizedY = 1 - (y + height / 2) / height;
    const wave =
      Math.sin(angle * pleats) * pleatDepth * (0.2 + 0.8 * normalizedY * normalizedY);
    const r = Math.hypot(x, z);
    if (r > 0.001) {
      const scale = (r + wave) / r;
      pos.setX(i, x * scale);
      pos.setZ(i, z * scale);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

function buildAnarkaliGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();
  group.add(buildDressStand(mats));

  // Sculpted fitted bodice
  const bodicePts = [
    new THREE.Vector2(0.17, 0),
    new THREE.Vector2(0.155, 0.16),
    new THREE.Vector2(0.22, 0.36),
    new THREE.Vector2(0.205, 0.49),
    new THREE.Vector2(0.09, 0.55),
  ];
  const bodice = new THREE.Mesh(new THREE.LatheGeometry(bodicePts, 28), mats.secondaryFabric);
  bodice.position.y = 1.35;
  tagPart(bodice, 'secondaryFabric', new THREE.Vector3(0, 0.24, 0));
  group.add(bodice);

  // Ornate neckline yoke
  const yoke = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.018, 10, 28),
    mats.zari,
  );
  yoke.rotation.x = Math.PI / 2 + 0.18;
  yoke.position.set(0, 1.85, 0.02);
  tagPart(yoke, 'zari', new THREE.Vector3(0, 0.34, 0.18));
  group.add(yoke);

  // Upper kalidar flared skirt
  const upperSkirt = new THREE.Mesh(
    buildFlutedSkirtGeometry(0.17, 0.48, 0.62, 16, 0.032),
    mats.primaryFabric,
  );
  upperSkirt.position.y = 1.05;
  tagPart(upperSkirt, 'primaryFabric', new THREE.Vector3(0, 0.04, 0));
  group.add(upperSkirt);

  // Lower dramatic ghera tier
  const lowerSkirt = new THREE.Mesh(
    buildFlutedSkirtGeometry(0.46, 0.78, 0.54, 20, 0.048),
    mats.primaryFabric,
  );
  lowerSkirt.position.y = 0.51;
  tagPart(lowerSkirt, 'primaryFabric', new THREE.Vector3(0, -0.1, 0));
  group.add(lowerSkirt);

  // Double gota-patti zari border rings
  const midTierRing = new THREE.Mesh(
    new THREE.CylinderGeometry(0.455, 0.485, 0.045, 36, 1, true),
    mats.zari,
  );
  midTierRing.position.y = 0.77;
  tagPart(midTierRing, 'zari', new THREE.Vector3(0, -0.02, 0.12));
  group.add(midTierRing);

  const hemBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.73, 0.79, 0.1, 36, 1, true),
    mats.zari,
  );
  hemBand.position.y = 0.27;
  tagPart(hemBand, 'zari', new THREE.Vector3(0, -0.22, 0));
  group.add(hemBand);

  // Kamarbandh belt
  const belt = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.022, 10, 30),
    mats.zari,
  );
  belt.rotation.x = Math.PI / 2;
  belt.position.y = 1.36;
  tagPart(belt, 'zari', new THREE.Vector3(0, 0.12, 0.26));
  group.add(belt);

  // Instanced golden gota-patti medallions circling the lower flared hem
  const medGeo = new THREE.OctahedronGeometry(0.028, 0);
  const medallions = new THREE.InstancedMesh(medGeo, mats.zari, 20);
  const medDummy = new THREE.Object3D();
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    medDummy.position.set(Math.cos(a) * 0.77, 0.34, Math.sin(a) * 0.77);
    medDummy.rotation.set(0, -a, 0);
    medDummy.scale.set(0.6, 1.3, 0.6);
    medDummy.updateMatrix();
    medallions.setMatrixAt(i, medDummy.matrix);
  }
  medallions.computeBoundingSphere();
  tagPart(medallions, 'zari', new THREE.Vector3(0, -0.25, 0));
  group.add(medallions);

  // Layered pearl rani haar on bodice
  const haar = new THREE.Mesh(
    new THREE.TorusGeometry(0.155, 0.011, 8, 28, Math.PI * 1.1),
    mats.pearl,
  );
  haar.rotation.set(Math.PI / 2 + 0.52, 0, -Math.PI * 0.05);
  haar.position.set(0, 1.73, 0.09);
  tagPart(haar, 'pearl', new THREE.Vector3(0, 0.32, 0.25));
  group.add(haar);

  // Flowing sheer dupatta with golden corner tassels
  const dupattaCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 1.04, -0.22),
    new THREE.Vector3(-0.22, 1.72, -0.14),
    new THREE.Vector3(-0.14, 1.86, 0.12),
    new THREE.Vector3(0.12, 1.48, 0.26),
    new THREE.Vector3(0.32, 1.02, 0.22),
    new THREE.Vector3(0.45, 0.54, -0.08),
  ]);
  const dupattaGeo = new THREE.TubeGeometry(dupattaCurve, 32, 0.055, 8, false);
  dupattaGeo.scale(1.4, 1, 0.42);
  const dupatta = new THREE.Mesh(dupattaGeo, mats.sheer);
  dupatta.renderOrder = 3;
  tagPart(dupatta, 'sheer', new THREE.Vector3(0.36, 0.18, 0.22));
  group.add(dupatta);

  return { group, animatedParts: { dupatta } };
}

function buildLehengaBridalGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();
  group.add(buildDressStand(mats));

  // Cropped sculpted velvet bridal choli
  const choliPts = [
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.215, 0.16),
    new THREE.Vector2(0.195, 0.29),
    new THREE.Vector2(0.09, 0.35),
  ];
  const choli = new THREE.Mesh(new THREE.LatheGeometry(choliPts, 28), mats.secondaryFabric);
  choli.position.y = 1.54;
  tagPart(choli, 'secondaryFabric', new THREE.Vector3(0, 0.3, 0));
  group.add(choli);

  // Choli gold zari hem trim
  const choliHem = new THREE.Mesh(
    new THREE.TorusGeometry(0.165, 0.015, 10, 28),
    mats.zari,
  );
  choliHem.rotation.x = Math.PI / 2;
  choliHem.position.y = 1.54;
  tagPart(choliHem, 'zari', new THREE.Vector3(0, 0.24, 0.18));
  group.add(choliHem);

  // Kundan bridal choker
  const choker = new THREE.Mesh(
    new THREE.TorusGeometry(0.125, 0.018, 10, 28),
    mats.zari,
  );
  choker.rotation.x = Math.PI / 2 + 0.24;
  choker.position.set(0, 1.84, 0.02);
  tagPart(choker, 'zari', new THREE.Vector3(0, 0.38, 0.2));
  group.add(choker);

  // Grand double-can-can pleated bridal lehenga skirt
  const lehengaSkirt = new THREE.Mesh(
    buildFlutedSkirtGeometry(0.185, 0.88, 1.24, 24, 0.052),
    mats.primaryFabric,
  );
  lehengaSkirt.position.y = 0.78;
  tagPart(lehengaSkirt, 'primaryFabric', new THREE.Vector3(0, -0.06, 0));
  group.add(lehengaSkirt);

  // Wide bridal zardozi waistband
  const waistBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.182, 0.198, 0.075, 28, 1, true),
    mats.zari,
  );
  waistBand.position.y = 1.38;
  tagPart(waistBand, 'zari', new THREE.Vector3(0, 0.12, 0.24));
  group.add(waistBand);

  // Wide bridal bottom zari border + instanced temple motifs
  const lowerBorder = new THREE.Mesh(
    new THREE.CylinderGeometry(0.81, 0.89, 0.14, 36, 1, true),
    mats.zari,
  );
  lowerBorder.position.y = 0.23;
  tagPart(lowerBorder, 'zari', new THREE.Vector3(0, -0.24, 0));
  group.add(lowerBorder);

  const motifGeo = new THREE.ConeGeometry(0.032, 0.07, 4);
  const motifs = new THREE.InstancedMesh(motifGeo, mats.zari, 24);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    dummy.position.set(Math.cos(a) * 0.82, 0.34, Math.sin(a) * 0.82);
    dummy.rotation.set(0, -a, 0);
    dummy.updateMatrix();
    motifs.setMatrixAt(i, dummy.matrix);
  }
  motifs.computeBoundingSphere();
  tagPart(motifs, 'zari', new THREE.Vector3(0, -0.2, 0));
  group.add(motifs);

  // Hanging latkan waist tassels
  const tassels: THREE.Object3D[] = [];
  [-0.08, 0.08].forEach((xOff, idx) => {
    const tassel = new THREE.Group();
    tassel.position.set(xOff, 1.34, 0.2);
    const cord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.005, 0.005, 0.22, 6),
      mats.zari,
    );
    cord.position.y = -0.11;
    tassel.add(cord);
    const bell = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.06, 10), mats.zari);
    bell.position.y = -0.22;
    tassel.add(bell);
    const pearlTip = new THREE.Mesh(new THREE.SphereGeometry(0.015, 8, 8), mats.pearl);
    pearlTip.position.y = -0.26;
    tassel.add(pearlTip);
    tagPart(tassel, 'zari', new THREE.Vector3(xOff * 2, 0.12, 0.34 + idx * 0.04));
    group.add(tassel);
    tassels.push(tassel);
  });

  // Sweeping sheer bridal veil dupatta from crown across arm
  const veilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.0, 2.02, -0.1),
    new THREE.Vector3(-0.22, 1.88, -0.2),
    new THREE.Vector3(-0.34, 1.38, -0.14),
    new THREE.Vector3(-0.28, 0.94, 0.16),
    new THREE.Vector3(0.24, 0.86, 0.34),
    new THREE.Vector3(0.52, 0.45, 0.1),
  ]);
  const veilGeo = new THREE.TubeGeometry(veilCurve, 34, 0.065, 8, false);
  veilGeo.scale(1.5, 1, 0.35);
  const veil = new THREE.Mesh(veilGeo, mats.sheer);
  veil.renderOrder = 3;
  tagPart(veil, 'sheer', new THREE.Vector3(0.32, 0.26, 0.24));
  group.add(veil);

  return { group, animatedParts: { dupatta: veil, tassels } };
}

function buildSareeGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();
  group.add(buildDressStand(mats));

  const blousePts = [
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.21, 0.24),
    new THREE.Vector2(0.19, 0.36),
    new THREE.Vector2(0.09, 0.42),
  ];
  const blouse = new THREE.Mesh(new THREE.LatheGeometry(blousePts, 28), mats.secondaryFabric);
  blouse.position.y = 1.46;
  tagPart(blouse, 'secondaryFabric', new THREE.Vector3(0, 0.26, -0.14));
  group.add(blouse);

  const sareeBase = new THREE.Mesh(
    buildFlutedSkirtGeometry(0.18, 0.42, 1.18, 12, 0.025),
    mats.primaryFabric,
  );
  sareeBase.position.y = 0.85;
  tagPart(sareeBase, 'primaryFabric', new THREE.Vector3(0, -0.06, 0));
  group.add(sareeBase);

  for (let p = -2; p <= 2; p++) {
    const pleat = new THREE.Mesh(
      new THREE.BoxGeometry(0.032, 1.12, 0.05),
      p % 2 === 0 ? mats.primaryFabric : mats.secondaryFabric,
    );
    pleat.position.set(p * 0.036, 0.84, 0.26 - Math.abs(p) * 0.014);
    pleat.rotation.x = -0.1;
    tagPart(pleat, p % 2 === 0 ? 'primaryFabric' : 'secondaryFabric', new THREE.Vector3(0, 0, 0.3));
    group.add(pleat);
  }

  const palluCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.18, 1.32, 0.22),
    new THREE.Vector3(0.02, 1.56, 0.24),
    new THREE.Vector3(-0.18, 1.84, 0.14),
    new THREE.Vector3(-0.24, 1.72, -0.18),
    new THREE.Vector3(-0.34, 1.05, -0.34),
    new THREE.Vector3(-0.44, 0.38, -0.38),
  ]);
  const palluGeo = new THREE.TubeGeometry(palluCurve, 32, 0.09, 8, false);
  palluGeo.scale(1.6, 1, 0.24);
  const pallu = new THREE.Mesh(palluGeo, mats.primaryFabric);
  tagPart(pallu, 'primaryFabric', new THREE.Vector3(-0.32, 0.22, 0.15));
  group.add(pallu);

  const zariBorder = new THREE.Mesh(
    new THREE.TubeGeometry(palluCurve, 32, 0.022, 6, false),
    mats.zari,
  );
  zariBorder.position.set(-0.04, 0, 0.03);
  tagPart(zariBorder, 'zari', new THREE.Vector3(-0.38, 0.25, 0.18));
  group.add(zariBorder);

  const brooch = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), mats.zari);
  brooch.position.set(-0.16, 1.82, 0.15);
  tagPart(brooch, 'zari', new THREE.Vector3(-0.28, 0.4, 0.28));
  group.add(brooch);

  return { group, animatedParts: { dupatta: pallu } };
}

function buildKurtaSetGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();
  group.add(buildDressStand(mats));

  const kurtaPts = [
    new THREE.Vector2(0.3, 0),
    new THREE.Vector2(0.24, 0.35),
    new THREE.Vector2(0.18, 0.62),
    new THREE.Vector2(0.22, 0.86),
    new THREE.Vector2(0.2, 0.98),
    new THREE.Vector2(0.085, 1.06),
  ];
  const kurta = new THREE.Mesh(new THREE.LatheGeometry(kurtaPts, 28), mats.primaryFabric);
  kurta.position.y = 0.82;
  tagPart(kurta, 'primaryFabric', new THREE.Vector3(0, 0.15, 0));
  group.add(kurta);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.095, 0.075, 20, 1, true),
    mats.zari,
  );
  collar.position.y = 1.88;
  tagPart(collar, 'zari', new THREE.Vector3(0, 0.4, 0));
  group.add(collar);

  const btnGeo = new THREE.SphereGeometry(0.012, 8, 8);
  const buttons = new THREE.InstancedMesh(btnGeo, mats.brass, 6);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    dummy.position.set(0, 1.81 - i * 0.052, 0.205 + Math.sin(i * 0.25) * 0.01);
    dummy.updateMatrix();
    buttons.setMatrixAt(i, dummy.matrix);
  }
  buttons.computeBoundingSphere();
  tagPart(buttons, 'brass', new THREE.Vector3(0, 0.2, 0.26));
  group.add(buttons);

  // Smooth draped sleeves
  [-1, 1].forEach((side) => {
    const sleeveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, 1.76, 0),
      new THREE.Vector3(side * 0.28, 1.56, 0.02),
      new THREE.Vector3(side * 0.33, 1.34, 0.05),
    ]);
    const sleeve = new THREE.Mesh(
      new THREE.TubeGeometry(sleeveCurve, 12, 0.056, 10, false),
      mats.primaryFabric,
    );
    tagPart(sleeve, 'primaryFabric', new THREE.Vector3(side * 0.28, 0.16, 0));
    group.add(sleeve);

    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.058, 0.01, 8, 18),
      mats.zari,
    );
    cuff.position.set(side * 0.33, 1.34, 0.05);
    cuff.rotation.x = Math.PI / 2;
    tagPart(cuff, 'zari', new THREE.Vector3(side * 0.32, 0.16, 0.06));
    group.add(cuff);
  });

  // Farshi palazzo pleats
  [-0.12, 0.12].forEach((xOff) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.16, 0.72, 18, 1, true),
      mats.secondaryFabric,
    );
    leg.position.set(xOff, 0.56, 0);
    tagPart(leg, 'secondaryFabric', new THREE.Vector3(xOff * 1.4, -0.2, 0));
    group.add(leg);
  });

  const stoleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.18, 1.25, 0.25),
    new THREE.Vector3(-0.16, 1.84, 0.12),
    new THREE.Vector3(-0.18, 1.78, -0.16),
    new THREE.Vector3(-0.22, 1.05, -0.24),
  ]);
  const stoleGeo = new THREE.TubeGeometry(stoleCurve, 24, 0.06, 8, false);
  stoleGeo.scale(1.4, 1, 0.35);
  const stole = new THREE.Mesh(stoleGeo, mats.sheer);
  stole.renderOrder = 3;
  tagPart(stole, 'sheer', new THREE.Vector3(-0.32, 0.22, 0.18));
  group.add(stole);

  return { group, animatedParts: { dupatta: stole } };
}

function buildShortKurtiGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();
  group.add(buildDressStand(mats));

  const kurtiPts = [
    new THREE.Vector2(0.26, 0),
    new THREE.Vector2(0.21, 0.22),
    new THREE.Vector2(0.18, 0.4),
    new THREE.Vector2(0.22, 0.6),
    new THREE.Vector2(0.19, 0.72),
    new THREE.Vector2(0.085, 0.79),
  ];
  const kurti = new THREE.Mesh(new THREE.LatheGeometry(kurtiPts, 28), mats.primaryFabric);
  kurti.position.y = 1.08;
  tagPart(kurti, 'primaryFabric', new THREE.Vector3(0, 0.22, 0));
  group.add(kurti);

  const placket = new THREE.Mesh(
    new THREE.BoxGeometry(0.12, 0.3, 0.03),
    mats.zari,
  );
  placket.position.set(0, 1.62, 0.2);
  placket.rotation.x = -0.08;
  tagPart(placket, 'zari', new THREE.Vector3(0, 0.24, 0.26));
  group.add(placket);

  [-1, 1].forEach((side) => {
    const sleeveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.18, 1.76, 0),
      new THREE.Vector3(side * 0.27, 1.62, 0.02),
    ]);
    const sleeve = new THREE.Mesh(
      new THREE.TubeGeometry(sleeveCurve, 10, 0.054, 10, false),
      mats.primaryFabric,
    );
    tagPart(sleeve, 'primaryFabric', new THREE.Vector3(side * 0.26, 0.2, 0));
    group.add(sleeve);
  });

  [-0.11, 0.11].forEach((xOff) => {
    const pant = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.155, 0.92, 18, 1, true),
      mats.secondaryFabric,
    );
    pant.position.set(xOff, 0.66, 0);
    tagPart(pant, 'secondaryFabric', new THREE.Vector3(xOff * 1.4, -0.2, 0));
    group.add(pant);
  });

  const bangle = new THREE.Mesh(
    new THREE.TorusGeometry(0.085, 0.014, 10, 24),
    mats.brass,
  );
  bangle.rotation.x = Math.PI / 2;
  bangle.position.set(0.26, 0.04, 0.18);
  tagPart(bangle, 'brass', new THREE.Vector3(0.26, -0.1, 0.2));
  group.add(bangle);

  return { group, animatedParts: {} };
}

function buildJhumkaBridalGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();

  // Rajasthani carved stone Jharokha arch backdrop
  const archShape = new THREE.Shape();
  archShape.moveTo(-0.68, 0);
  archShape.lineTo(-0.68, 1.45);
  archShape.quadraticCurveTo(-0.68, 1.95, 0, 2.08);
  archShape.quadraticCurveTo(0.68, 1.95, 0.68, 1.45);
  archShape.lineTo(0.68, 0);
  archShape.lineTo(0.54, 0);
  archShape.lineTo(0.54, 1.4);
  archShape.quadraticCurveTo(0.54, 1.78, 0, 1.9);
  archShape.quadraticCurveTo(-0.54, 1.78, -0.54, 1.4);
  archShape.lineTo(-0.54, 0);
  archShape.closePath();

  const archGeo = new THREE.ExtrudeGeometry(archShape, {
    depth: 0.09,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  archGeo.translate(0, 0, -0.22);
  const arch = new THREE.Mesh(archGeo, mats.stone);
  tagPart(arch, 'stone', new THREE.Vector3(0, 0.1, -0.35));
  group.add(arch);

  const bustPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.3, 0),
    new THREE.Vector2(0.28, 0.06),
    new THREE.Vector2(0.39, 0.54),
    new THREE.Vector2(0.26, 0.94),
    new THREE.Vector2(0.12, 1.15),
    new THREE.Vector2(0.11, 1.32),
    new THREE.Vector2(0, 1.34),
  ];
  const bust = new THREE.Mesh(new THREE.LatheGeometry(bustPts, 28), mats.secondaryFabric);
  tagPart(bust, 'secondaryFabric', new THREE.Vector3(0, -0.15, 0));
  group.add(bust);

  const tray = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.48, 0.05, 28),
    mats.brass,
  );
  tray.position.y = 0.025;
  tagPart(tray, 'brass', new THREE.Vector3(0, -0.24, 0));
  group.add(tray);

  const choker = new THREE.Mesh(
    new THREE.TorusGeometry(0.21, 0.028, 12, 32, Math.PI * 1.15),
    mats.zari,
  );
  choker.rotation.set(Math.PI / 2 + 0.42, 0, -Math.PI * 0.075);
  choker.position.set(0, 1.02, 0.1);
  tagPart(choker, 'zari', new THREE.Vector3(0, 0.24, 0.28));
  group.add(choker);

  const emerald = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), mats.gemEmerald);
  emerald.scale.set(1, 1.3, 0.6);
  emerald.position.set(0, 0.86, 0.32);
  tagPart(emerald, 'gemEmerald', new THREE.Vector3(0, 0.2, 0.42));
  group.add(emerald);

  [-0.095, 0.095].forEach((x) => {
    const ruby = new THREE.Mesh(new THREE.OctahedronGeometry(0.034, 0), mats.gemRuby);
    ruby.position.set(x, 0.92, 0.29);
    tagPart(ruby, 'gemRuby', new THREE.Vector3(x * 1.5, 0.22, 0.4));
    group.add(ruby);
  });

  const pearlGeo = new THREE.SphereGeometry(0.015, 8, 8);
  const pearls = new THREE.InstancedMesh(pearlGeo, mats.pearl, 16);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 16; i++) {
    const t = -0.82 + (i / 15) * 1.64;
    dummy.position.set(
      Math.sin(t) * 0.22,
      0.89 + Math.cos(t) * -0.04 + Math.abs(t) * 0.09,
      Math.cos(t) * 0.24 + 0.08,
    );
    dummy.updateMatrix();
    pearls.setMatrixAt(i, dummy.matrix);
  }
  pearls.computeBoundingSphere();
  tagPart(pearls, 'pearl', new THREE.Vector3(0, 0.15, 0.36));
  group.add(pearls);

  const earrings: THREE.Object3D[] = [];
  [-0.44, 0.44].forEach((xPos) => {
    const earringGroup = new THREE.Group();
    earringGroup.position.set(xPos, 1.38, 0.04);

    const crescent = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.015, 10, 20, Math.PI * 1.4),
      mats.zari,
    );
    crescent.rotation.z = Math.PI * 0.8;
    earringGroup.add(crescent);

    const domePts = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.09, 0),
      new THREE.Vector2(0.07, 0.085),
      new THREE.Vector2(0.024, 0.14),
      new THREE.Vector2(0, 0.15),
    ];
    const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 18), mats.zari);
    dome.position.y = -0.22;
    earringGroup.add(dome);

    tagPart(earringGroup, 'zari', new THREE.Vector3(xPos * 0.45, 0.22, 0.18));
    group.add(earringGroup);
    earrings.push(earringGroup);
  });

  return { group, animatedParts: { earrings } };
}

function buildMojariPotliGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();

  const riser = new THREE.Mesh(
    new THREE.CylinderGeometry(0.62, 0.66, 0.08, 32),
    mats.wood,
  );
  riser.position.y = 0.04;
  tagPart(riser, 'wood', new THREE.Vector3(0, -0.22, 0));
  group.add(riser);

  const buildSingleMojari = (xOffset: number, rotY: number) => {
    const mojari = new THREE.Group();
    mojari.position.set(xOffset, 0.09, 0.12);
    mojari.rotation.y = rotY;

    const soleShape = new THREE.Shape();
    soleShape.moveTo(-0.22, 0);
    soleShape.quadraticCurveTo(0, -0.02, 0.2, 0);
    soleShape.quadraticCurveTo(0.28, 0.04, 0.31, 0.12);
    soleShape.quadraticCurveTo(0.24, 0.08, 0.14, 0.04);
    soleShape.lineTo(-0.22, 0.04);
    soleShape.closePath();

    const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
      depth: 0.13,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    soleGeo.translate(0, 0, -0.065);
    const sole = new THREE.Mesh(soleGeo, mats.wood);
    mojari.add(sole);

    const vamp = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.068, 0.22, 6, 14),
      mats.primaryFabric,
    );
    vamp.rotation.z = Math.PI / 2;
    vamp.scale.set(0.85, 1, 1.05);
    vamp.position.set(0.04, 0.075, 0);
    mojari.add(vamp);

    const piping = new THREE.Mesh(
      new THREE.TorusGeometry(0.072, 0.011, 8, 20),
      mats.zari,
    );
    piping.rotation.x = Math.PI / 2;
    piping.position.set(-0.08, 0.1, 0);
    mojari.add(piping);

    tagPart(mojari, 'primaryFabric', new THREE.Vector3(xOffset * 0.6, 0.08, 0.24));
    return mojari;
  };

  group.add(buildSingleMojari(-0.26, 0.28));
  group.add(buildSingleMojari(0.02, -0.15));

  const potliPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.17, 0.03),
    new THREE.Vector2(0.21, 0.16),
    new THREE.Vector2(0.14, 0.3),
    new THREE.Vector2(0.09, 0.36),
    new THREE.Vector2(0.13, 0.44),
  ];
  const potli = new THREE.Mesh(new THREE.LatheGeometry(potliPts, 24), mats.primaryFabric);
  potli.position.set(0.32, 0.08, -0.16);
  tagPart(potli, 'primaryFabric', new THREE.Vector3(0.3, 0.16, -0.2));
  group.add(potli);

  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.23, 0.42, -0.16),
    new THREE.Vector3(0.32, 0.64, -0.16),
    new THREE.Vector3(0.41, 0.42, -0.16),
  ]);
  const handle = new THREE.Mesh(
    new THREE.TubeGeometry(handleCurve, 18, 0.014, 6, false),
    mats.zari,
  );
  tagPart(handle, 'zari', new THREE.Vector3(0.3, 0.34, -0.2));
  group.add(handle);

  const drawstring = new THREE.Mesh(
    new THREE.TorusGeometry(0.095, 0.013, 8, 20),
    mats.pearl,
  );
  drawstring.rotation.x = Math.PI / 2;
  drawstring.position.set(0.32, 0.43, -0.16);
  tagPart(drawstring, 'pearl', new THREE.Vector3(0.3, 0.26, -0.12));
  group.add(drawstring);

  return { group, animatedParts: {} };
}

function buildCharkhaLoomGroup(
  mats: Record<MaterialRole, THREE.Material>,
): CoutureModelBundle {
  const group = new THREE.Group();

  const baseFrame = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.09, 0.38),
    mats.wood,
  );
  baseFrame.position.y = 0.045;
  tagPart(baseFrame, 'wood', new THREE.Vector3(0, -0.2, 0));
  group.add(baseFrame);

  [-0.11, 0.11].forEach((zOff) => {
    const post = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.036, 0.56, 12),
      mats.wood,
    );
    post.position.set(-0.32, 0.34, zOff);
    tagPart(post, 'wood', new THREE.Vector3(-0.24, 0.1, zOff * 1.4));
    group.add(post);
  });

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(-0.32, 0.6, 0);

  const outerRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.024, 12, 36),
    mats.wood,
  );
  wheelGroup.add(outerRim);

  const brassRim = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.012, 8, 36),
    mats.brass,
  );
  wheelGroup.add(brassRim);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.05, 0.22, 16),
    mats.brass,
  );
  hub.rotation.x = Math.PI / 2;
  wheelGroup.add(hub);

  const spokeGeo = new THREE.CylinderGeometry(0.008, 0.01, 0.68, 8);
  const spokes = new THREE.InstancedMesh(spokeGeo, mats.brass, 6);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < 6; i++) {
    dummy.position.set(0, 0, 0);
    dummy.rotation.set(0, 0, (i / 6) * Math.PI);
    dummy.updateMatrix();
    spokes.setMatrixAt(i, dummy.matrix);
  }
  spokes.computeBoundingSphere();
  wheelGroup.add(spokes);

  tagPart(wheelGroup, 'brass', new THREE.Vector3(-0.3, 0.22, 0));
  group.add(wheelGroup);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0.96, 0),
    new THREE.Vector3(0.42, 0.42, 0),
    new THREE.Vector3(-0.32, 0.24, 0),
  ]);
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(cordCurve, 24, 0.006, 6, true),
    mats.pearl,
  );
  tagPart(cord, 'pearl', new THREE.Vector3(0, 0.26, 0.2));
  group.add(cord);

  const spindlePost = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.032, 0.46, 12),
    mats.wood,
  );
  spindlePost.position.set(0.42, 0.29, 0);
  tagPart(spindlePost, 'wood', new THREE.Vector3(0.26, 0.08, 0));
  group.add(spindlePost);

  const yarnPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.09, 0.04),
    new THREE.Vector2(0.11, 0.14),
    new THREE.Vector2(0.06, 0.28),
    new THREE.Vector2(0.015, 0.34),
  ];
  const yarnCone = new THREE.Mesh(new THREE.LatheGeometry(yarnPts, 20), mats.primaryFabric);
  yarnCone.position.set(0.42, 0.44, 0);
  tagPart(yarnCone, 'primaryFabric', new THREE.Vector3(0.3, 0.32, 0));
  group.add(yarnCone);

  return { group, animatedParts: { wheel: wheelGroup } };
}

export function buildCoutureModel(
  modelId: Model3DId,
  fabric: FabricFinish,
  maxAnisotropy: number,
  _isSoftwareGl: boolean,
): CoutureModelBundle {
  const mats = makeMaterialSet(fabric, maxAnisotropy);
  switch (modelId) {
    case 'anarkali':
      return buildAnarkaliGroup(mats);
    case 'lehenga_bridal':
      return buildLehengaBridalGroup(mats);
    case 'saree':
      return buildSareeGroup(mats);
    case 'kurta_set':
      return buildKurtaSetGroup(mats);
    case 'short_kurti':
      return buildShortKurtiGroup(mats);
    case 'jhumka_bridal':
      return buildJhumkaBridalGroup(mats);
    case 'mojari_potli':
      return buildMojariPotliGroup(mats);
    case 'charkha_loom':
      return buildCharkhaLoomGroup(mats);
  }
}

export function buildHaveliBackdrop(
  stoneColor: number,
  brassColor: number,
): {
  group: THREE.Group;
  stoneMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
} {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({
    color: stoneColor,
    roughness: 0.84,
    metalness: 0.04,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: brassColor,
    roughness: 0.28,
    metalness: 0.86,
  });

  // Curved Rajasthani cusped arch colonnade backdrop (3 arches behind pedestal)
  const archOffsets = [-2.2, 0, 2.2];
  archOffsets.forEach((xOff, idx) => {
    const scale = idx === 1 ? 1.14 : 0.94;
    const archGroup = new THREE.Group();
    archGroup.position.set(xOff, -0.16, idx === 1 ? -2.45 : -2.15);
    archGroup.rotation.y = idx === 0 ? 0.26 : idx === 2 ? -0.26 : 0;
    archGroup.scale.setScalar(scale);

    // Fluted columns
    [-0.86, 0.86].forEach((px) => {
      const col = new THREE.Mesh(
        new THREE.CylinderGeometry(0.085, 0.105, 2.4, 14),
        stoneMat,
      );
      col.position.set(px, 1.2, 0);
      col.receiveShadow = true;
      archGroup.add(col);

      const cap = new THREE.Mesh(
        new THREE.CylinderGeometry(0.14, 0.09, 0.14, 14),
        brassMat,
      );
      cap.position.set(px, 2.4, 0);
      archGroup.add(cap);
    });

    // Cusped Mehrab arch top
    const archShape = new THREE.Shape();
    archShape.moveTo(-0.96, 2.38);
    archShape.lineTo(-0.96, 3.25);
    archShape.lineTo(0.96, 3.25);
    archShape.lineTo(0.96, 2.38);
    archShape.lineTo(0.76, 2.38);
    archShape.quadraticCurveTo(0.76, 2.84, 0.34, 2.94);
    archShape.quadraticCurveTo(0.14, 3.02, 0, 3.12);
    archShape.quadraticCurveTo(-0.14, 3.02, -0.34, 2.94);
    archShape.quadraticCurveTo(-0.76, 2.84, -0.76, 2.38);
    archShape.closePath();

    const archMesh = new THREE.Mesh(
      new THREE.ExtrudeGeometry(archShape, {
        depth: 0.14,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
        bevelSegments: 2,
      }),
      stoneMat,
    );
    archMesh.position.z = -0.07;
    archGroup.add(archMesh);

    group.add(archGroup);
  });

  // Inlaid geometric brass star mandala ring on pedestal top
  const mandalaRing = new THREE.Mesh(
    new THREE.RingGeometry(0.68, 0.72, 32),
    brassMat,
  );
  mandalaRing.rotation.x = -Math.PI / 2;
  mandalaRing.position.y = 0.004;
  group.add(mandalaRing);

  return { group, stoneMat, brassMat };
}

export function createGoldenMotes(colorHex: number): {
  points: THREE.Points;
  material: THREE.PointsMaterial;
  basePositions: Float32Array;
} {
  const count = 120;
  const positions = new Float32Array(count * 3);
  const basePositions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 0.8 + Math.random() * 1.9;
    const y = 0.1 + Math.random() * 2.5;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
    basePositions[i * 3] = x;
    basePositions[i * 3 + 1] = y;
    basePositions[i * 3 + 2] = z;
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

  const material = new THREE.PointsMaterial({
    color: colorHex,
    size: 0.032,
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
  });

  const points = new THREE.Points(geo, material);
  return { points, material, basePositions };
}

export function applyFabricToCoutureGroup(
  group: THREE.Group,
  fabric: FabricFinish,
  maxAnisotropy: number,
): void {
  const albedo = getFabricAlbedoTexture(fabric, maxAnisotropy);
  const visited = new Set<THREE.Material>();

  group.traverse((child) => {
    if (!(child instanceof THREE.Mesh)) return;
    const role = child.userData.materialRole as MaterialRole | undefined;
    if (!role) return;

    const mat = child.material as THREE.MeshPhysicalMaterial;
    if (visited.has(mat)) return;
    visited.add(mat);

    if (role === 'primaryFabric') {
      mat.map = albedo;
      mat.roughness = fabric.roughness;
      mat.metalness = fabric.metalness;
      mat.sheen = fabric.sheen;
      mat.sheenColor.set(fabric.sheenColor);
      mat.needsUpdate = true;
    } else if (role === 'secondaryFabric') {
      mat.color.set(fabric.secondaryColor);
      mat.roughness = Math.min(0.86, fabric.roughness + 0.12);
      mat.sheen = fabric.sheen * 0.85;
      mat.sheenColor.set(fabric.sheenColor);
    } else if (role === 'zari') {
      mat.color.set(fabric.zariColor);
    } else if (role === 'sheer') {
      mat.color.set(fabric.sheenColor);
    }
  });
}

export function applyExplodeToCoutureGroup(
  group: THREE.Group,
  targetFactor: number,
  currentFactorRef: { value: number },
  dt: number,
): boolean {
  const next = THREE.MathUtils.damp(currentFactorRef.value, targetFactor, 7.5, dt);
  const settled = Math.abs(next - targetFactor) < 0.001;
  currentFactorRef.value = settled ? targetFactor : next;

  group.traverse((child) => {
    const basePos = child.userData.basePos as THREE.Vector3 | undefined;
    const explodeOffset = child.userData.explodeOffset as THREE.Vector3 | undefined;
    if (basePos && explodeOffset) {
      child.position.copy(basePos).addScaledVector(explodeOffset, currentFactorRef.value);
    }
  });

  return !settled;
}
