"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import * as THREE from "three";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * ExactDiorama3D
 * Replicates the exact 3D clay miniature developer workspace diorama:
 * - Rounded-square floating studio slab (cream top, dark slate bronze base).
 * - Sleeping developer in charcoal hoodie with peaceful face, hair & breathing motion.
 * - Periwinkle office chair, natural oak desk, silver laptop with glowing logo.
 * - Tangled cables looping on the floor, server tower with pulsing LEDs.
 * - BBA books ("BBA EASY NOTES", "ECONOMICS", "BBA") and code binders.
 * - Giant takeaway coffee cup (interactive click & hover).
 * - Floating 3D golden stars, purple ZZZ sleep glyphs, and steam curls.
 * - Fallback with interactive 3D parallax tilt if WebGL hardware acceleration is disabled.
 */
export default function ExactDiorama3D({
  onCoffeeClick,
  className = "",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [isHoveringCoffee, setIsHoveringCoffee] = useState(false);
  const [webglActive, setWebglActive] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const prefersReducedMotion = usePrefersReducedMotion();

  // WebGL 3D Scene Initialization
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let renderer;
    let scene;
    let camera;
    let animationFrameId;
    let isMounted = true;

    try {
      // 1. Scene
      scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0xf6f5f0, 0.018);

      const width = container.clientWidth || 800;
      const height = container.clientHeight || 650;

      // 2. Camera Setup (Isometric Perspective matching reference photo)
      camera = new THREE.PerspectiveCamera(28, width / height, 0.1, 100);
      camera.position.set(9.2, 8.2, 9.2);
      camera.lookAt(0, 0.75, 0);

      // 3. Renderer (Direct initialization without pre-acquiring context)
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      // 4. Soft Studio Lighting
      const ambientLight = new THREE.AmbientLight(0xfff8ee, 1.4);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight(0xfff1de, 1.85);
      keyLight.position.set(7.5, 14, 8);
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 2048;
      keyLight.shadow.mapSize.height = 2048;
      keyLight.shadow.bias = -0.0005;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0xdbeafe, 0.8);
      rimLight.position.set(-10, 8, -6);
      scene.add(rimLight);

      const fillLight = new THREE.DirectionalLight(0xffffff, 0.45);
      fillLight.position.set(0, 3, 10);
      scene.add(fillLight);

      const laptopScreenLight = new THREE.PointLight(0xffffff, 1.8, 3.5);
      laptopScreenLight.position.set(-0.25, 1.9, 0.3);
      scene.add(laptopScreenLight);

      // 5. Texture Helpers
      const createFaceTexture = () => {
        const cvs = document.createElement("canvas");
        cvs.width = 512;
        cvs.height = 512;
        const ctx = cvs.getContext("2d");
        if (!ctx) return null;

        ctx.fillStyle = "#FBD8B8";
        ctx.fillRect(0, 0, 512, 512);

        ctx.fillStyle = "rgba(244, 114, 182, 0.45)";
        ctx.beginPath();
        ctx.ellipse(180, 305, 36, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.ellipse(332, 305, 36, 22, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = "#472A2B";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";

        ctx.beginPath();
        ctx.arc(195, 260, 26, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(317, 260, 26, Math.PI * 1.15, Math.PI * 1.85);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(170, 258);
        ctx.lineTo(160, 264);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(342, 258);
        ctx.lineTo(352, 264);
        ctx.stroke();

        ctx.strokeStyle = "#BA7459";
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(256, 330, 16, 0.2 * Math.PI, 0.8 * Math.PI);
        ctx.stroke();

        const tex = new THREE.CanvasTexture(cvs);
        tex.needsUpdate = true;
        return tex;
      };

      const createCoffeeSleeveTexture = () => {
        const cvs = document.createElement("canvas");
        cvs.width = 512;
        cvs.height = 256;
        const ctx = cvs.getContext("2d");
        if (!ctx) return null;

        ctx.fillStyle = "#A67C52";
        ctx.fillRect(0, 0, 512, 256);

        ctx.fillStyle = "rgba(0, 0, 0, 0.06)";
        for (let x = 0; x < 512; x += 16) {
          ctx.fillRect(x, 0, 8, 256);
        }

        ctx.strokeStyle = "#5C3E20";
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(256, 128, 56, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#5C3E20";
        ctx.beginPath();
        ctx.ellipse(256, 128, 22, 34, 0.35, 0, Math.PI * 2);
        ctx.fill();

        const tex = new THREE.CanvasTexture(cvs);
        tex.needsUpdate = true;
        return tex;
      };

      // 6. Materials
      const clayMat = (color, roughness = 0.44, metalness = 0.04) =>
        new THREE.MeshStandardMaterial({ color, roughness, metalness });

      const matPlatformTop = clayMat(0xebe5dd, 0.6);
      const matPlatformBase = clayMat(0x363330, 0.75);
      const matDeskTop = clayMat(0xdfa576, 0.42);
      const matDeskLegs = clayMat(0x9ca3af, 0.55);
      const matHoodie = clayMat(0x333b47, 0.55);

      const faceTex = createFaceTexture();
      const matFace = faceTex
        ? new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.4 })
        : clayMat(0xfbd8b8, 0.4);

      const matHair = clayMat(0x6b4f3b, 0.65);
      const matChair = clayMat(0x5a6e8c, 0.5);
      const matLaptop = clayMat(0xd1d5db, 0.25, 0.3);
      const matServer = clayMat(0x1f242d, 0.35, 0.3);
      const matCable = clayMat(0x1a202c, 0.5, 0.1);
      const matCupBody = clayMat(0xffffff, 0.3);

      const sleeveTex = createCoffeeSleeveTexture();
      const matCupSleeve = sleeveTex
        ? new THREE.MeshStandardMaterial({ map: sleeveTex, roughness: 0.7 })
        : clayMat(0xa67c52, 0.7);

      const matCupLid = clayMat(0x3e2723, 0.3);
      const matGoldStar = new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xd97706,
        emissiveIntensity: 0.35,
        roughness: 0.3,
      });
      const matPurpleZ = new THREE.MeshStandardMaterial({
        color: 0x9370db,
        roughness: 0.35,
      });
      const matPages = clayMat(0xffffff, 0.85);

      // 7. World Group
      const worldGroup = new THREE.Group();
      scene.add(worldGroup);

      // 7.1 Floating Rounded-Square Platform Slab
      const createRoundedRectShape = (w, h, r) => {
        const s = new THREE.Shape();
        s.moveTo(-w / 2 + r, -h / 2);
        s.lineTo(w / 2 - r, -h / 2);
        s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
        s.lineTo(w / 2, h / 2 - r);
        s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
        s.lineTo(-w / 2 + r, h / 2);
        s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
        s.lineTo(-w / 2, -h / 2 + r);
        s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
        return s;
      };

      const slabShape = createRoundedRectShape(5.4, 5.4, 0.85);
      const slabTopGeom = new THREE.ExtrudeGeometry(slabShape, {
        depth: 0.22,
        bevelEnabled: true,
        bevelSegments: 5,
        bevelSize: 0.08,
        bevelThickness: 0.08,
      });
      const slabTop = new THREE.Mesh(slabTopGeom, matPlatformTop);
      slabTop.rotation.x = Math.PI / 2;
      slabTop.position.y = 0.3;
      slabTop.receiveShadow = true;
      worldGroup.add(slabTop);

      const slabBaseShape = createRoundedRectShape(5.2, 5.2, 0.8);
      const slabBaseGeom = new THREE.ExtrudeGeometry(slabBaseShape, {
        depth: 0.45,
        bevelEnabled: true,
        bevelSegments: 4,
        bevelSize: 0.06,
        bevelThickness: 0.06,
      });
      const slabBase = new THREE.Mesh(slabBaseGeom, matPlatformBase);
      slabBase.rotation.x = Math.PI / 2;
      slabBase.position.y = 0.05;
      slabBase.receiveShadow = true;
      worldGroup.add(slabBase);

      // 7.2 The Desk
      const deskGroup = new THREE.Group();
      deskGroup.position.set(-0.2, 0.38, 0);
      worldGroup.add(deskGroup);

      const deskTop = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.14, 1.6), matDeskTop);
      deskTop.position.set(0, 1.25, 0);
      deskTop.castShadow = true;
      deskTop.receiveShadow = true;
      deskGroup.add(deskTop);

      const legGeom = new THREE.BoxGeometry(0.12, 1.25, 0.12);
      const legPositions = [
        [-1.25, 0.625, -0.65],
        [1.25, 0.625, -0.65],
        [-1.25, 0.625, 0.65],
        [1.25, 0.625, 0.65],
      ];
      legPositions.forEach(([x, y, z]) => {
        const leg = new THREE.Mesh(legGeom, matDeskLegs);
        leg.position.set(x, y, z);
        leg.castShadow = true;
        deskGroup.add(leg);
      });

      const modestyPanel = new THREE.Mesh(
        new THREE.BoxGeometry(2.38, 0.6, 0.06),
        matDeskLegs
      );
      modestyPanel.position.set(0, 0.9, -0.65);
      deskGroup.add(modestyPanel);

      // 7.3 Developer & Office Chair
      const charGroup = new THREE.Group();
      charGroup.position.set(-0.1, 0.38, -0.45);
      worldGroup.add(charGroup);

      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.12, 0.95), matChair);
      chairSeat.position.set(0, 0.7, -0.55);
      charGroup.add(chairSeat);

      const chairBack = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 0.12), matChair);
      chairBack.position.set(0, 1.2, -1.02);
      chairBack.rotation.x = 0.1;
      charGroup.add(chairBack);

      const torso = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.52, 0.8, 16),
        matHoodie
      );
      torso.position.set(0, 1.05, -0.2);
      torso.rotation.x = 0.45;
      torso.castShadow = true;
      charGroup.add(torso);

      const hood = new THREE.Mesh(new THREE.SphereGeometry(0.46, 20, 20), matHoodie);
      hood.position.set(0, 1.48, 0.22);
      hood.castShadow = true;
      charGroup.add(hood);

      const face = new THREE.Mesh(new THREE.SphereGeometry(0.38, 20, 20), matFace);
      face.position.set(0, 1.44, 0.26);
      face.rotation.y = Math.PI;
      charGroup.add(face);

      const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.39, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2.5),
        matHair
      );
      hair.position.set(0, 1.47, 0.27);
      charGroup.add(hair);

      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.65, 12), matHoodie);
      armL.position.set(-0.35, 1.34, 0.32);
      armL.rotation.z = -Math.PI / 2.3;
      armL.rotation.x = 0.2;
      charGroup.add(armL);

      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.11, 0.65, 12), matHoodie);
      armR.position.set(0.35, 1.34, 0.32);
      armR.rotation.z = Math.PI / 2.3;
      armR.rotation.x = 0.2;
      charGroup.add(armR);

      // 7.4 Laptop & Desk Mug
      const laptopGroup = new THREE.Group();
      laptopGroup.position.set(-0.25, 1.7, 0.35);
      worldGroup.add(laptopGroup);

      const laptopBase = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.03, 0.68), matLaptop);
      laptopGroup.add(laptopBase);

      const laptopScreen = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.03), matLaptop);
      laptopScreen.position.set(0, 0.3, -0.34);
      laptopScreen.rotation.x = -0.32;
      laptopGroup.add(laptopScreen);

      const logo = new THREE.Mesh(
        new THREE.CircleGeometry(0.065, 16),
        new THREE.MeshBasicMaterial({ color: 0xffffff })
      );
      logo.position.set(0, 0.32, -0.36);
      logo.rotation.x = Math.PI - 0.32;
      laptopGroup.add(logo);

      const miniCup = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.08, 0.18, 16),
        clayMat(0xffffff, 0.3)
      );
      miniCup.position.set(0.48, 1.72, 0.45);
      worldGroup.add(miniCup);

      // 7.5 Server Tower
      const serverGroup = new THREE.Group();
      serverGroup.position.set(0.42, 0.38, 0.65);
      worldGroup.add(serverGroup);

      const serverBox = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.72), matServer);
      serverBox.position.y = 0.34;
      serverGroup.add(serverBox);

      const sLed1 = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x10b981 })
      );
      sLed1.position.set(-0.12, 0.55, 0.37);
      serverGroup.add(sLed1);

      const sLed2 = new THREE.Mesh(
        new THREE.SphereGeometry(0.025, 8, 8),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      sLed2.position.set(-0.12, 0.48, 0.37);
      serverGroup.add(sLed2);

      // 7.6 Tangled Dark Cables
      const createCable = (points) => {
        const curve = new THREE.CatmullRomCurve3(points);
        const tubeGeom = new THREE.TubeGeometry(curve, 32, 0.022, 6, false);
        const cableMesh = new THREE.Mesh(tubeGeom, matCable);
        worldGroup.add(cableMesh);
      };

      createCable([
        new THREE.Vector3(-0.1, 1.7, 0.45),
        new THREE.Vector3(0.0, 1.65, 0.7),
        new THREE.Vector3(0.15, 1.1, 0.85),
        new THREE.Vector3(0.25, 0.4, 0.85),
        new THREE.Vector3(0.35, 0.55, 0.75),
      ]);

      createCable([
        new THREE.Vector3(-0.35, 1.7, 0.35),
        new THREE.Vector3(-0.5, 1.4, 0.65),
        new THREE.Vector3(-0.4, 0.4, 0.8),
        new THREE.Vector3(-0.1, 0.4, 1.05),
        new THREE.Vector3(0.15, 0.4, 0.95),
      ]);

      // 7.7 BBA Study Books
      const makeBook = (w, h, d, color, x, y, z, rotY = 0) => {
        const b = new THREE.Group();
        b.position.set(x, y, z);
        b.rotation.y = rotY;

        const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), clayMat(color, 0.45));
        b.add(cover);

        const pages = new THREE.Mesh(
          new THREE.BoxGeometry(w * 0.94, h * 0.78, d * 0.94),
          matPages
        );
        pages.position.x = -0.02;
        b.add(pages);

        worldGroup.add(b);
      };

      makeBook(0.95, 0.16, 1.25, 0x1e3a8a, -1.8, 0.46, 0.4, 0.05); // Blue BBA Notes
      makeBook(0.9, 0.15, 1.2, 0xd97706, -1.8, 0.62, 0.4, -0.08); // Gold Economics
      makeBook(0.85, 0.14, 1.15, 0x1e293b, -1.8, 0.77, 0.4, 0.12); // Black BBA

      // Vertical Binders
      const binderP = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.85), clayMat(0x6d28d9));
      binderP.position.set(-1.4, 0.93, -0.4);
      binderP.rotation.y = -0.15;
      worldGroup.add(binderP);

      const binderG = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.05, 0.85), clayMat(0x059669));
      binderG.position.set(-1.22, 0.9, -0.42);
      binderG.rotation.y = -0.1;
      worldGroup.add(binderG);

      // 7.8 Giant Takeaway Coffee Cup
      const coffeeCupGroup = new THREE.Group();
      coffeeCupGroup.position.set(1.7, 0.38, 0.35);
      worldGroup.add(coffeeCupGroup);

      const cupBody = new THREE.Mesh(
        new THREE.CylinderGeometry(0.55, 0.42, 1.65, 24),
        matCupBody
      );
      cupBody.position.y = 0.825;
      coffeeCupGroup.add(cupBody);

      const sleeve = new THREE.Mesh(
        new THREE.CylinderGeometry(0.51, 0.46, 0.65, 24),
        matCupSleeve
      );
      sleeve.position.y = 0.825;
      coffeeCupGroup.add(sleeve);

      const lidBase = new THREE.Mesh(
        new THREE.CylinderGeometry(0.58, 0.58, 0.12, 24),
        matCupLid
      );
      lidBase.position.y = 1.68;
      coffeeCupGroup.add(lidBase);

      const coffeeHitBox = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.85, 2.2, 16),
        new THREE.MeshBasicMaterial({ visible: false })
      );
      coffeeHitBox.position.y = 1.0;
      coffeeHitBox.userData = { isCoffee: true };
      coffeeCupGroup.add(coffeeHitBox);

      // 7.9 Floating Stars & ZZZs
      const createStarShape = (points = 5, outer = 0.22, inner = 0.1) => {
        const s = new THREE.Shape();
        for (let i = 0; i < points * 2; i++) {
          const r = i % 2 === 0 ? outer : inner;
          const a = (i * Math.PI) / points - Math.PI / 2;
          const x = Math.cos(a) * r;
          const y = Math.sin(a) * r;
          if (i === 0) s.moveTo(x, y);
          else s.lineTo(x, y);
        }
        s.closePath();
        return s;
      };

      const starGeom = new THREE.ExtrudeGeometry(createStarShape(), {
        depth: 0.08,
        bevelEnabled: true,
        bevelThickness: 0.02,
        bevelSize: 0.02,
      });

      const floatingStars = [
        { mesh: new THREE.Mesh(starGeom, matGoldStar), x: -1.0, y: 3.1, z: -0.6, speed: 1.2 },
        { mesh: new THREE.Mesh(starGeom, matGoldStar), x: -0.5, y: 2.8, z: -0.7, speed: 1.6 },
        { mesh: new THREE.Mesh(starGeom, matGoldStar), x: 1.6, y: 2.6, z: -0.4, speed: 1.4 },
      ];
      floatingStars.forEach((st) => {
        st.mesh.position.set(st.x, st.y, st.z);
        worldGroup.add(st.mesh);
      });

      // ZZZ Glyphs
      const createZShape = () => {
        const s = new THREE.Shape();
        s.moveTo(-0.12, 0.15);
        s.lineTo(0.12, 0.15);
        s.lineTo(-0.06, -0.1);
        s.lineTo(0.12, -0.1);
        s.lineTo(0.12, -0.15);
        s.lineTo(-0.12, -0.15);
        s.lineTo(0.06, 0.1);
        s.lineTo(-0.12, 0.1);
        s.closePath();
        return s;
      };
      const zGeom = new THREE.ExtrudeGeometry(createZShape(), { depth: 0.06, bevelEnabled: true });
      const zGlyphs = [
        { mesh: new THREE.Mesh(zGeom, matPurpleZ), x: 0.8, y: 2.7, z: -0.5, speed: 0.8, offset: 0 },
        { mesh: new THREE.Mesh(zGeom, matPurpleZ), x: 1.05, y: 3.05, z: -0.55, speed: 0.9, offset: 1.5 },
        { mesh: new THREE.Mesh(zGeom, matPurpleZ), x: 1.35, y: 3.35, z: -0.6, speed: 1.0, offset: 3.0 },
      ];
      zGlyphs.forEach((zg) => {
        zg.mesh.position.set(zg.x, zg.y, zg.z);
        worldGroup.add(zg.mesh);
      });

      // 8. Interaction Setup
      const raycaster = new THREE.Raycaster();
      const mouse2D = new THREE.Vector2();

      let isPointerDown = false;
      let startPointerX = 0;
      let startPointerY = 0;
      let targetRotY = 0;
      let targetRotX = 0;
      let currentRotY = 0;
      let currentRotX = 0;
      let isHoverCoffeeLocal = false;

      const onPointerDown = (e) => {
        isPointerDown = true;
        startPointerX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        startPointerY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

        raycaster.setFromCamera(mouse2D, camera);
        const intersects = raycaster.intersectObject(coffeeHitBox);
        if (intersects.length > 0 && onCoffeeClick) {
          onCoffeeClick();
        }
      };

      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
        const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

        mouse2D.x = ((clientX - rect.left) / rect.width) * 2 - 1;
        mouse2D.y = -((clientY - rect.top) / rect.height) * 2 + 1;

        if (isPointerDown) {
          const dx = clientX - startPointerX;
          const dy = clientY - startPointerY;
          targetRotY += dx * 0.007;
          targetRotX = Math.max(-0.25, Math.min(0.35, targetRotX + dy * 0.005));
          startPointerX = clientX;
          startPointerY = clientY;
        } else {
          targetRotY = mouse2D.x * 0.35;
          targetRotX = -mouse2D.y * 0.2;
        }

        raycaster.setFromCamera(mouse2D, camera);
        const intersects = raycaster.intersectObject(coffeeHitBox);
        if (intersects.length > 0) {
          if (!isHoverCoffeeLocal) {
            isHoverCoffeeLocal = true;
            setIsHoveringCoffee(true);
          }
        } else {
          if (isHoverCoffeeLocal) {
            isHoverCoffeeLocal = false;
            setIsHoveringCoffee(false);
          }
        }
      };

      const onPointerUp = () => {
        isPointerDown = false;
      };

      container.addEventListener("mousedown", onPointerDown);
      window.addEventListener("mousemove", onPointerMove);
      window.addEventListener("mouseup", onPointerUp);
      container.addEventListener("touchstart", onPointerDown, { passive: true });
      window.addEventListener("touchmove", onPointerMove, { passive: true });
      window.addEventListener("touchend", onPointerUp);

      const resizeObserver = new ResizeObserver(() => {
        if (!container || !renderer || !camera) return;
        const newW = container.clientWidth || 800;
        const newH = container.clientHeight || 650;
        camera.aspect = newW / newH;
        camera.updateProjectionMatrix();
        renderer.setSize(newW, newH);
      });
      resizeObserver.observe(container);

      // 9. Animation Loop
      const clock = new THREE.Clock();

      const animate = () => {
        animationFrameId = requestAnimationFrame(animate);
        const delta = clock.getDelta();
        const time = clock.getElapsedTime();

        if (!prefersReducedMotion) {
          if (!isPointerDown) {
            targetRotY += delta * 0.04;
          }
          currentRotY += (targetRotY - currentRotY) * 0.06;
          currentRotX += (targetRotX - currentRotX) * 0.06;
          worldGroup.rotation.y = currentRotY;
          worldGroup.rotation.x = currentRotX;

          // Breathing
          torso.position.y = 1.05 + Math.sin(time * 2.2) * 0.015;
          hood.position.y = 1.48 + Math.sin(time * 2.2) * 0.012;
          face.position.y = 1.44 + Math.sin(time * 2.2) * 0.012;
          hair.position.y = 1.47 + Math.sin(time * 2.2) * 0.012;

          // LED Pulse
          const blink = Math.sin(time * 4) > 0;
          sLed1.material.color.setHex(blink ? 0x10b981 : 0x064e3b);
          sLed2.material.color.setHex(!blink ? 0x38bdf8 : 0x075985);

          // Stars & ZZZs
          floatingStars.forEach((st, i) => {
            st.mesh.position.y = st.y + Math.sin(time * st.speed + i) * 0.08;
            st.mesh.rotation.y = time * 0.8 + i;
          });

          zGlyphs.forEach((zg) => {
            const cycleZ = (time * zg.speed + zg.offset) % 3.0;
            zg.mesh.position.y = zg.y + cycleZ * 0.25;
            zg.mesh.position.x = zg.x + Math.sin(cycleZ * 2) * 0.03;
          });

          // Coffee Bounce on hover
          if (isHoverCoffeeLocal) {
            coffeeCupGroup.position.y = 0.38 + Math.sin(time * 6) * 0.04;
          } else {
            coffeeCupGroup.position.y = 0.38;
          }
        }

        renderer.render(scene, camera);
      };

      animate();
      setWebglActive(true);

      return () => {
        isMounted = false;
        cancelAnimationFrame(animationFrameId);
        resizeObserver.disconnect();
        container.removeEventListener("mousedown", onPointerDown);
        window.removeEventListener("mousemove", onPointerMove);
        window.removeEventListener("mouseup", onPointerUp);
        container.removeEventListener("touchstart", onPointerDown);
        window.removeEventListener("touchmove", onPointerMove);
        window.removeEventListener("touchend", onPointerUp);

        if (renderer) renderer.dispose();
      };
    } catch (err) {
      console.warn("WebGL initialization note:", err);
      setWebglActive(false);
    }

    return () => {
      isMounted = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion, onCoffeeClick]);

  // Parallax handling for the backdrop / image layer
  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className={`relative w-full max-w-4xl mx-auto h-[540px] sm:h-[640px] md:h-[720px] flex items-center justify-center select-none overflow-hidden touch-none ${className}`}
    >
      {/* 1. Real-time WebGL 3D Canvas Layer */}
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full z-10 transition-opacity duration-700 cursor-grab ${
          webglActive ? "opacity-100" : "opacity-0 pointer-events-none"
        } ${isHoveringCoffee ? "cursor-pointer" : ""}`}
        aria-label="Interactive 3D Miniature Developer Workspace Diorama"
      />

      {/* 2. Seamless High-Definition Diorama Display Layer (Active while loading or if WebGL is disabled) */}
      <div
        className={`relative z-0 w-full h-full flex items-center justify-center transition-transform duration-300 ease-out ${
          webglActive ? "opacity-0" : "opacity-100"
        }`}
        style={{
          transform: `perspective(1200px) rotateY(${mousePos.x * 12}deg) rotateX(${
            -mousePos.y * 12
          }deg) scale3d(1.02, 1.02, 1.02)`,
          transformStyle: "preserve-3d",
        }}
      >
        <div className="relative w-[340px] sm:w-[460px] md:w-[580px] aspect-[4/3] rounded-3xl overflow-hidden shadow-2xl shadow-slate-950/40 border border-white/20">
          <Image
            src="/support/sleeping-developer-diorama.jpg"
            alt="3D Clay Miniature Developer Workspace Diorama"
            fill
            sizes="(max-width: 768px) 100vw, 580px"
            priority
            className="object-cover"
          />

          {/* Interactive Coffee Click Hotspot on the Image */}
          <button
            type="button"
            onClick={onCoffeeClick}
            onMouseEnter={() => setIsHoveringCoffee(true)}
            onMouseLeave={() => setIsHoveringCoffee(false)}
            className="absolute top-[28%] right-[12%] w-[22%] h-[40%] rounded-full cursor-pointer transition-transform hover:scale-110 focus:outline-none focus:ring-4 focus:ring-amber-400/50"
            aria-label="Click to buy developer a coffee"
          >
            {/* Pulsing ring on the coffee cup */}
            <span className="absolute inset-0 rounded-full border-2 border-amber-400/60 animate-ping opacity-60" />
            <span className="sr-only">Buy Coffee</span>
          </button>
        </div>
      </div>

      {/* 3. Floating Tooltip when Hovering over the Coffee Cup */}
      <div
        className={`absolute bottom-6 z-20 pointer-events-none transition-all duration-300 transform ${
          isHoveringCoffee
            ? "opacity-100 translate-y-0 scale-100"
            : "opacity-0 translate-y-2 scale-95"
        }`}
      >
        <div className="bg-slate-950/90 text-white backdrop-blur-md px-5 py-2.5 rounded-full shadow-2xl border border-amber-400/40 flex items-center gap-2.5 text-xs font-bold">
          <span className="text-base animate-bounce">☕</span>
          <span>Click Giant Coffee Cup to fuel the developer!</span>
        </div>
      </div>
    </div>
  );
}
