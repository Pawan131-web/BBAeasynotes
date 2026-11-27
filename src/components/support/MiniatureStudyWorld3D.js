"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/components/fx/usePrefersReducedMotion";

/**
 * MiniatureStudyWorld3D
 * Grand Art-Directed 3D Miniature Study Universe:
 * - Monumental scale for the Hero section.
 * - Soft studio lighting (warm key light, cool rim, focused desk lamp, emissive screen bounce).
 * - Stylized clay & wood materials with beveled geometry and realistic ambient shadows.
 * - Developer mascot ("Blinky") with cozy hoodie, studio headphones, glasses, and fluid typing motion.
 * - Glowing laptop displaying live BBA Easy Notes interface.
 * - Steaming terracotta chiya cup with procedural particle steam.
 * - Miniature cloud server tower with pulsing network LEDs and spinning fan.
 * - Hardcover textbooks with gold foil accents and potted monstera.
 * - Orbiting origami paper notes drifting through the workspace.
 * - Smooth mouse parallax + 360-degree drag orbit with buttery damping.
 */
export default function MiniatureStudyWorld3D({ className = "" }) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const [webglSupported, setWebglSupported] = useState(true);
  const [isDragging, setIsDragging] = useState(false);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let gl;
    try {
      gl =
        canvas.getContext("webgl2") ||
        canvas.getContext("webgl") ||
        canvas.getContext("experimental-webgl");
    } catch {
      setWebglSupported(false);
      return;
    }

    if (!gl) {
      setWebglSupported(false);
      return;
    }

    let isMounted = true;
    let animationFrameId;
    let renderer;
    let scene;
    let camera;

    import("three")
      .then((THREE) => {
        if (!isMounted || !canvasRef.current || !containerRef.current) return;

        const container = containerRef.current;
        const width = container.clientWidth || 800;
        const height = container.clientHeight || 650;

        // 1. Scene
        scene = new THREE.Scene();
        // Gentle studio atmospheric fog that fades gently into warm background
        scene.fog = new THREE.FogExp2(0xf7f4ee, 0.028);

        // 2. Camera Setup (Generous cinematic angle)
        camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
        camera.position.set(0, 6.2, 13.5);
        camera.lookAt(0, 1.1, 0);

        // 3. Renderer
        renderer = new THREE.WebGLRenderer({
          canvas: canvasRef.current,
          antialias: true,
          alpha: true,
          powerPreference: "high-performance",
        });
        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;

        // 4. Studio Lighting System
        // Soft warm ambient bounce
        const ambientLight = new THREE.AmbientLight(0xfff8ee, 1.1);
        scene.add(ambientLight);

        // Sun / Key Light (Warm daylight from upper-right)
        const keyLight = new THREE.DirectionalLight(0xffedd5, 1.8);
        keyLight.position.set(7, 14, 9);
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.width = 2048;
        keyLight.shadow.mapSize.height = 2048;
        keyLight.shadow.bias = -0.0006;
        keyLight.shadow.camera.near = 0.5;
        keyLight.shadow.camera.far = 30;
        keyLight.shadow.camera.left = -6;
        keyLight.shadow.camera.right = 6;
        keyLight.shadow.camera.top = 6;
        keyLight.shadow.camera.bottom = -6;
        keyLight.shadow.radius = 3;
        scene.add(keyLight);

        // Cool Blue Rim Light (Back-left rim definition)
        const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.85);
        rimLight.position.set(-10, 8, -8);
        scene.add(rimLight);

        // Front Fill Light (Prevents harsh contrast)
        const fillLight = new THREE.DirectionalLight(0xfff1f2, 0.4);
        fillLight.position.set(0, 3, 10);
        scene.add(fillLight);

        // Warm Desk Lamp Spot Light
        const deskLampSpot = new THREE.SpotLight(0xf59e0b, 2.2, 8, Math.PI / 4, 0.4, 1);
        deskLampSpot.position.set(-2.2, 3.4, 0.2);
        deskLampSpot.target.position.set(-0.5, 1.5, 0.4);
        scene.add(deskLampSpot);
        scene.add(deskLampSpot.target);

        // Laptop Screen Cool Emissive Point Light
        const laptopScreenLight = new THREE.PointLight(0x38bdf8, 2.0, 5);
        laptopScreenLight.position.set(0, 2.3, 0.6);
        scene.add(laptopScreenLight);

        // Server Status LED Light
        const serverStatusLight = new THREE.PointLight(0x10b981, 1.2, 4);
        serverStatusLight.position.set(2.8, 2.0, -0.4);
        scene.add(serverStatusLight);

        // 5. Material Factory (High-Quality Studio Clay & Wood)
        const createClayMat = (color, roughness = 0.4, metalness = 0.05) =>
          new THREE.MeshStandardMaterial({
            color,
            roughness,
            metalness,
          });

        const matIslandTop = createClayMat(0xfffefb, 0.65, 0.02);
        const matIslandStrata = createClayMat(0x059669, 0.7); // Emerald grass trim
        const matIslandRock = createClayMat(0x475569, 0.85); // Slate bedrock
        const matDeskWood = createClayMat(0xd97706, 0.38, 0.08); // Warm honey oak
        const matDeskLegs = createClayMat(0x1e293b, 0.25, 0.4); // Dark brass / iron
        const matDeskMat = createClayMat(0x0f172a, 0.5); // Leather desk pad
        const matLaptopBody = createClayMat(0x1e293b, 0.25, 0.3); // Space grey aluminum
        const matHoodie = createClayMat(0x0284c7, 0.55); // Vibrant studio teal hoodie
        const matSkin = createClayMat(0xfcd34d, 0.4); // Warm friendly clay skin
        const matBeanie = createClayMat(0x0f172a, 0.6); // Slate beanie
        const matHeadphones = createClayMat(0xf59e0b, 0.25, 0.6); // Amber metallic cups
        const matServer = createClayMat(0x090d16, 0.28, 0.45); // Matte server rack
        const matMug = createClayMat(0xe11d48, 0.28); // Glazed crimson mug
        const matPlantPot = createClayMat(0xea580c, 0.65); // Terracotta
        const matPlantLeaves = createClayMat(0x10b981, 0.5); // Lush clay monstera
        const matBookTu = createClayMat(0xc026d3, 0.45); // TU Magenta
        const matBookPu = createClayMat(0x2563eb, 0.45); // PU Sapphire
        const matBookGold = createClayMat(0xf59e0b, 0.45); // Gold edition
        const matPages = createClayMat(0xffffff, 0.9); // White crisp paper

        // 6. World Root Container
        const worldGroup = new THREE.Group();
        scene.add(worldGroup);

        // 6.1 Stepped Floating Island Platform (Beveled Studio Diorama)
        const islandTopGeom = new THREE.CylinderGeometry(5.4, 5.2, 0.5, 48);
        const islandTop = new THREE.Mesh(islandTopGeom, matIslandTop);
        islandTop.position.y = 0;
        islandTop.receiveShadow = true;
        worldGroup.add(islandTop);

        // Emerald Moss Ring
        const mossRingGeom = new THREE.TorusGeometry(5.3, 0.12, 16, 64);
        const mossRing = new THREE.Mesh(mossRingGeom, matIslandStrata);
        mossRing.rotation.x = Math.PI / 2;
        mossRing.position.y = 0.22;
        worldGroup.add(mossRing);

        // Beveled Rock Bedrock Base
        const islandRockGeom = new THREE.CylinderGeometry(5.1, 3.2, 1.8, 48);
        const islandRock = new THREE.Mesh(islandRockGeom, matIslandRock);
        islandRock.position.y = -1.15;
        islandRock.receiveShadow = true;
        worldGroup.add(islandRock);

        // Floating Shadow Plane (Subtle soft ambient occlusion contact underneath)
        const shadowPlaneGeom = new THREE.PlaneGeometry(12, 12);
        const shadowPlaneMat = new THREE.MeshBasicMaterial({
          color: 0x000000,
          transparent: true,
          opacity: 0.12,
        });
        const shadowPlane = new THREE.Mesh(shadowPlaneGeom, shadowPlaneMat);
        shadowPlane.rotation.x = -Math.PI / 2;
        shadowPlane.position.y = -2.1;
        worldGroup.add(shadowPlane);

        // 6.2 The Designer Developer Desk
        const deskGroup = new THREE.Group();
        deskGroup.position.set(0, 0, 0);
        worldGroup.add(deskGroup);

        // Solid Chamfered Oak Table Top
        const deskTopGeom = new THREE.BoxGeometry(4.8, 0.2, 2.6);
        const deskTop = new THREE.Mesh(deskTopGeom, matDeskWood);
        deskTop.position.set(0, 1.5, 0);
        deskTop.castShadow = true;
        deskTop.receiveShadow = true;
        deskGroup.add(deskTop);

        // Leather Desk Mat
        const deskMatGeom = new THREE.BoxGeometry(3.6, 0.02, 1.8);
        const deskMat = new THREE.Mesh(deskMatGeom, matDeskMat);
        deskMat.position.set(0, 1.61, 0.15);
        deskMat.receiveShadow = true;
        deskGroup.add(deskMat);

        // Tapered Brass Legs
        const legGeom = new THREE.CylinderGeometry(0.08, 0.06, 1.4, 20);
        const legOffsets = [
          [-2.15, 0.75, -1.05],
          [2.15, 0.75, -1.05],
          [-2.15, 0.75, 1.05],
          [2.15, 0.75, 1.05],
        ];
        legOffsets.forEach(([x, y, z]) => {
          const leg = new THREE.Mesh(legGeom, matDeskLegs);
          leg.position.set(x, y, z);
          leg.castShadow = true;
          deskGroup.add(leg);
        });

        // 6.3 Laptop Running BBA Easy Notes (Live Dynamic Canvas Screen)
        const laptopBaseGeom = new THREE.BoxGeometry(1.4, 0.05, 0.95);
        const laptopBase = new THREE.Mesh(laptopBaseGeom, matLaptopBody);
        laptopBase.position.set(0, 1.64, 0.3);
        laptopBase.castShadow = true;
        deskGroup.add(laptopBase);

        // Laptop Keyboard sculpted strip
        const kbGeom = new THREE.BoxGeometry(1.2, 0.02, 0.55);
        const kbMat = createClayMat(0x0f172a, 0.4);
        const kb = new THREE.Mesh(kbGeom, kbMat);
        kb.position.set(0, 1.67, 0.38);
        deskGroup.add(kb);

        // Screen Canvas Texture
        const screenCanvas = document.createElement("canvas");
        screenCanvas.width = 512;
        screenCanvas.height = 320;
        const sCtx = screenCanvas.getContext("2d");
        if (sCtx) {
          sCtx.fillStyle = "#0B132B";
          sCtx.fillRect(0, 0, 512, 320);

          // Top Header Bar
          sCtx.fillStyle = "#1C2541";
          sCtx.fillRect(0, 0, 512, 52);
          sCtx.fillStyle = "#F59E0B";
          sCtx.font = "bold 24px 'Plus Jakarta Sans', sans-serif";
          sCtx.fillText("BBA Easy Notes 🇳🇵", 24, 35);

          // Search bar
          sCtx.fillStyle = "#3A506B";
          sCtx.beginPath();
          sCtx.roundRect(320, 12, 168, 28, 14);
          sCtx.fill();
          sCtx.fillStyle = "#E0E1DD";
          sCtx.font = "14px monospace";
          sCtx.fillText("Search Notes...", 335, 31);

          // Hero Banner inside laptop
          sCtx.fillStyle = "#1E293B";
          sCtx.fillRect(24, 72, 464, 80);
          sCtx.fillStyle = "#38BDF8";
          sCtx.font = "bold 20px sans-serif";
          sCtx.fillText("Tribhuvan University BBA Notes", 40, 106);
          sCtx.fillStyle = "#94A3B8";
          sCtx.font = "14px sans-serif";
          sCtx.fillText("Semester 1 to 8 • Complete Verified Past Papers", 40, 134);

          // 4 Mini Book Cards inside screen
          const cardColors = ["#E11D48", "#2563EB", "#059669", "#D97706"];
          for (let i = 0; i < 4; i++) {
            sCtx.fillStyle = cardColors[i];
            sCtx.beginPath();
            sCtx.roundRect(24 + i * 120, 168, 104, 132, 8);
            sCtx.fill();
            sCtx.fillStyle = "#FFFFFF";
            sCtx.font = "bold 12px sans-serif";
            sCtx.fillText(`Sem ${i + 1}`, 36 + i * 120, 240);
          }
        }
        const screenTexture = new THREE.CanvasTexture(screenCanvas);
        const matScreen = new THREE.MeshBasicMaterial({ map: screenTexture });

        const screenFrameGeom = new THREE.BoxGeometry(1.4, 0.88, 0.04);
        const screenFrame = new THREE.Mesh(screenFrameGeom, matLaptopBody);
        screenFrame.position.set(0, 2.1, -0.16);
        screenFrame.rotation.x = -0.22;
        screenFrame.castShadow = true;
        deskGroup.add(screenFrame);

        const screenFaceGeom = new THREE.PlaneGeometry(1.32, 0.8);
        const screenFace = new THREE.Mesh(screenFaceGeom, matScreen);
        screenFace.position.set(0, 0, 0.025);
        screenFrame.add(screenFace);

        // 6.4 Expressive Developer Mascot ("Blinky")
        const devGroup = new THREE.Group();
        devGroup.position.set(0, 1.5, 1.5);
        worldGroup.add(devGroup);

        // Body / Oversized Studio Hoodie
        const bodyGeom = new THREE.CylinderGeometry(0.48, 0.58, 0.95, 28);
        const devBody = new THREE.Mesh(bodyGeom, matHoodie);
        devBody.position.y = 0.5;
        devBody.castShadow = true;
        devGroup.add(devBody);

        // Head
        const headGeom = new THREE.SphereGeometry(0.4, 28, 28);
        const devHead = new THREE.Mesh(headGeom, matSkin);
        devHead.position.y = 1.28;
        devHead.castShadow = true;
        devGroup.add(devHead);

        // Beanie / Hair
        const beanieGeom = new THREE.SphereGeometry(0.42, 24, 24, 0, Math.PI * 2, 0, Math.PI / 2.2);
        const devBeanie = new THREE.Mesh(beanieGeom, matBeanie);
        devBeanie.position.y = 1.32;
        devGroup.add(devBeanie);

        // Studio Headphones
        const hpBandGeom = new THREE.TorusGeometry(0.42, 0.045, 14, 32, Math.PI);
        const devHpBand = new THREE.Mesh(hpBandGeom, matHeadphones);
        devHpBand.rotation.x = Math.PI / 2;
        devHpBand.rotation.y = Math.PI / 2;
        devHpBand.position.y = 1.4;
        devGroup.add(devHpBand);

        const hpCupGeom = new THREE.CylinderGeometry(0.14, 0.14, 0.12, 20);
        const hpLeft = new THREE.Mesh(hpCupGeom, matHeadphones);
        hpLeft.rotation.z = Math.PI / 2;
        hpLeft.position.set(-0.43, 1.28, 0);
        devGroup.add(hpLeft);

        const hpRight = new THREE.Mesh(hpCupGeom, matHeadphones);
        hpRight.rotation.z = Math.PI / 2;
        hpRight.position.set(0.43, 1.28, 0);
        devGroup.add(hpRight);

        // Wire-frame Glasses
        const glassGeom = new THREE.TorusGeometry(0.1, 0.02, 12, 24);
        const matWire = createClayMat(0x0f172a, 0.2);
        const glassL = new THREE.Mesh(glassGeom, matWire);
        glassL.position.set(-0.14, 1.3, -0.38);
        devGroup.add(glassL);

        const glassR = new THREE.Mesh(glassGeom, matWire);
        glassR.position.set(0.14, 1.3, -0.38);
        devGroup.add(glassR);

        // Active Arms Typing
        const armGeom = new THREE.CylinderGeometry(0.11, 0.1, 0.7, 18);
        const armL = new THREE.Mesh(armGeom, matHoodie);
        armL.rotation.x = -Math.PI / 3;
        armL.rotation.z = -0.35;
        armL.position.set(-0.42, 0.62, -0.38);
        devGroup.add(armL);

        const armR = new THREE.Mesh(armGeom, matHoodie);
        armR.rotation.x = -Math.PI / 3;
        armR.rotation.z = 0.35;
        armR.position.set(0.42, 0.62, -0.38);
        devGroup.add(armR);

        // 6.5 Steaming Terracotta Chiya Corner
        const chiyaGroup = new THREE.Group();
        chiyaGroup.position.set(-1.3, 1.62, 0.45);
        deskGroup.add(chiyaGroup);

        // Ceramic Saucer
        const saucerGeom = new THREE.CylinderGeometry(0.28, 0.22, 0.04, 24);
        const saucer = new THREE.Mesh(saucerGeom, createClayMat(0xffffff, 0.3));
        saucer.receiveShadow = true;
        chiyaGroup.add(saucer);

        // Terracotta Mug
        const mugGeom = new THREE.CylinderGeometry(0.18, 0.14, 0.38, 24);
        const mug = new THREE.Mesh(mugGeom, matMug);
        mug.position.y = 0.2;
        mug.castShadow = true;
        chiyaGroup.add(mug);

        // Mug Handle
        const handleGeom = new THREE.TorusGeometry(0.11, 0.03, 12, 24, Math.PI);
        const handle = new THREE.Mesh(handleGeom, matMug);
        handle.rotation.z = -Math.PI / 2;
        handle.position.set(-0.18, 0.2, 0);
        chiyaGroup.add(handle);

        // Cinnamon Biscuit
        const biscuitGeom = new THREE.CylinderGeometry(0.09, 0.09, 0.04, 16);
        const biscuitMat = createClayMat(0xd97706, 0.8);
        const biscuit = new THREE.Mesh(biscuitGeom, biscuitMat);
        biscuit.position.set(0.15, 0.04, 0.08);
        chiyaGroup.add(biscuit);

        // Dual-Stream Procedural Particle Steam
        const steamCount = 24;
        const steamGeom = new THREE.BufferGeometry();
        const steamPos = new Float32Array(steamCount * 3);
        for (let i = 0; i < steamCount; i++) {
          steamPos[i * 3] = -1.3 + (Math.random() - 0.5) * 0.12;
          steamPos[i * 3 + 1] = 2.05 + Math.random() * 0.7;
          steamPos[i * 3 + 2] = 0.45 + (Math.random() - 0.5) * 0.12;
        }
        steamGeom.setAttribute("position", new THREE.BufferAttribute(steamPos, 3));
        const steamMat = new THREE.PointsMaterial({
          color: 0xffffff,
          size: 0.09,
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
        });
        const steamParticles = new THREE.Points(steamGeom, steamMat);
        deskGroup.add(steamParticles);

        // 6.6 Miniature Enterprise Server Tower
        const serverGroup = new THREE.Group();
        serverGroup.position.set(2.8, 1.58, -0.4);
        deskGroup.add(serverGroup);

        const serverChassisGeom = new THREE.BoxGeometry(0.85, 1.8, 1.1);
        const serverChassis = new THREE.Mesh(serverChassisGeom, matServer);
        serverChassis.position.y = 0.9;
        serverChassis.castShadow = true;
        serverGroup.add(serverChassis);

        // Server Fan Exhaust
        const fanGeom = new THREE.CylinderGeometry(0.26, 0.26, 0.05, 24);
        const fanGrate = new THREE.Mesh(fanGeom, createClayMat(0x1e293b, 0.3));
        fanGrate.rotation.z = Math.PI / 2;
        fanGrate.position.set(-0.44, 1.25, 0);
        serverGroup.add(fanGrate);

        const fanBladeGeom = new THREE.BoxGeometry(0.02, 0.42, 0.08);
        const bladeMat = createClayMat(0x0284c7, 0.35);
        const fanBlade1 = new THREE.Mesh(fanBladeGeom, bladeMat);
        const fanBlade2 = new THREE.Mesh(fanBladeGeom, bladeMat);
        fanBlade2.rotation.x = Math.PI / 2;
        fanGrate.add(fanBlade1);
        fanGrate.add(fanBlade2);

        // Status LED Matrix
        const ledGreen = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x10b981 })
        );
        ledGreen.position.set(-0.44, 0.6, 0.25);
        serverGroup.add(ledGreen);

        const ledCyan = new THREE.Mesh(
          new THREE.SphereGeometry(0.045, 12, 12),
          new THREE.MeshBasicMaterial({ color: 0x06b6d4 })
        );
        ledCyan.position.set(-0.44, 0.48, 0.25);
        serverGroup.add(ledCyan);

        // Glowing Cable Run
        const cableGeom = new THREE.CylinderGeometry(0.03, 0.03, 1.6, 12);
        const cable = new THREE.Mesh(cableGeom, createClayMat(0x10b981, 0.3));
        cable.position.set(0.2, 0.8, -0.6);
        cable.rotation.x = 0.3;
        serverGroup.add(cable);

        // 6.7 Stacked Knowledge Library (Syllabus Hardcovers)
        const createBook = (w, h, d, coverMat, x, y, z, rotY) => {
          const bGroup = new THREE.Group();
          bGroup.position.set(x, y, z);
          bGroup.rotation.y = rotY;

          const cover = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), coverMat);
          cover.castShadow = true;
          bGroup.add(cover);

          const pages = new THREE.Mesh(
            new THREE.BoxGeometry(w * 0.95, h * 0.78, d * 0.93),
            matPages
          );
          pages.position.x = 0.02;
          bGroup.add(pages);

          deskGroup.add(bGroup);
          return bGroup;
        };

        createBook(0.85, 0.14, 1.1, matBookTu, 1.45, 1.67, 0.5, 0.2);
        createBook(0.8, 0.13, 1.05, matBookPu, 1.48, 1.81, 0.52, -0.12);
        createBook(0.75, 0.12, 1.0, matBookGold, 1.42, 1.94, 0.48, 0.3);

        // 6.8 Potted Clay Monstera & Desk Lamp
        const pot = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.16, 0.32, 20),
          matPlantPot
        );
        pot.position.set(-1.8, 1.76, -0.7);
        pot.castShadow = true;
        deskGroup.add(pot);

        const leaf1 = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 16), matPlantLeaves);
        leaf1.scale.set(1.4, 2.0, 1.3);
        leaf1.position.set(-1.8, 2.02, -0.7);
        deskGroup.add(leaf1);

        // Desk Lamp
        const lampBase = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.2, 0.05, 16),
          matHeadphones
        );
        lampBase.position.set(-2.1, 1.63, 0.1);
        deskGroup.add(lampBase);

        const lampShade = new THREE.Mesh(
          new THREE.ConeGeometry(0.22, 0.35, 20, 1, true),
          matHeadphones
        );
        lampShade.position.set(-1.8, 2.6, 0.2);
        lampShade.rotation.z = Math.PI / 4;
        deskGroup.add(lampShade);

        // 6.9 Floating Origami Paper Notes & Planes
        const paperCount = 4;
        const papers = [];
        for (let i = 0; i < paperCount; i++) {
          const pGeom = new THREE.BoxGeometry(0.35, 0.01, 0.48);
          const pMesh = new THREE.Mesh(pGeom, matPages);
          pMesh.castShadow = true;
          worldGroup.add(pMesh);
          papers.push({
            mesh: pMesh,
            speed: 0.35 + i * 0.12,
            radius: 4.2 + (i % 2) * 0.8,
            offset: (i * Math.PI * 2) / paperCount,
            baseY: 2.4 + i * 0.45,
          });
        }

        // 7. Interactive Damped Rotation & Mouse Parallax
        let targetRotY = 0;
        let targetRotX = 0;
        let isPointerDown = false;
        let startPointerX = 0;
        let startPointerY = 0;
        let currentRotY = 0;
        let currentRotX = 0;

        const onPointerDown = (e) => {
          isPointerDown = true;
          setIsDragging(true);
          startPointerX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          startPointerY = e.clientY || (e.touches && e.touches[0].clientY) || 0;
        };

        const onPointerMove = (e) => {
          const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
          const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

          if (isPointerDown) {
            const deltaX = clientX - startPointerX;
            const deltaY = clientY - startPointerY;
            targetRotY += deltaX * 0.007;
            targetRotX = Math.max(-0.2, Math.min(0.3, targetRotX + deltaY * 0.004));
            startPointerX = clientX;
            startPointerY = clientY;
          } else {
            const rect = container.getBoundingClientRect();
            const normX = (clientX - rect.left) / rect.width - 0.5;
            const normY = (clientY - rect.top) / rect.height - 0.5;
            targetRotY = normX * 0.5;
            targetRotX = normY * 0.28;
          }
        };

        const onPointerUp = () => {
          isPointerDown = false;
          setIsDragging(false);
        };

        container.addEventListener("mousedown", onPointerDown);
        window.addEventListener("mousemove", onPointerMove);
        window.addEventListener("mouseup", onPointerUp);
        container.addEventListener("touchstart", onPointerDown, { passive: true });
        window.addEventListener("touchmove", onPointerMove, { passive: true });
        window.addEventListener("touchend", onPointerUp);

        // 8. Resize Observer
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
        let clock = new THREE.Clock();

        const animate = () => {
          animationFrameId = requestAnimationFrame(animate);
          const delta = clock.getDelta();
          const time = clock.getElapsedTime();

          if (!prefersReducedMotion) {
            if (!isPointerDown) {
              targetRotY += delta * 0.06; // Gentle perpetual orbit
            }
            currentRotY += (targetRotY - currentRotY) * 0.06;
            currentRotX += (targetRotX - currentRotX) * 0.06;
            worldGroup.rotation.y = currentRotY;
            worldGroup.rotation.x = currentRotX;

            // Mascot typing & breathing
            devHead.position.y = 1.28 + Math.sin(time * 2.2) * 0.02;
            devHead.rotation.x = Math.sin(time * 2.2) * 0.025;
            armL.rotation.x = -Math.PI / 3 + Math.sin(time * 9) * 0.045;
            armR.rotation.x = -Math.PI / 3 + Math.cos(time * 9) * 0.045;

            // Server Fan & LEDs
            fanGrate.rotation.x += delta * 14;
            const blink = Math.sin(time * 5) > 0;
            ledGreen.material.color.setHex(blink ? 0x10b981 : 0x064e3b);
            ledCyan.material.color.setHex(!blink ? 0x06b6d4 : 0x083344);

            // Coffee Steam Particles
            const sAttr = steamGeom.attributes.position;
            for (let i = 0; i < steamCount; i++) {
              let y = sAttr.getY(i) + delta * 0.32;
              let x = -1.3 + Math.sin(time * 3 + i) * 0.05;
              let z = 0.45 + Math.cos(time * 3 + i) * 0.05;
              if (y > 2.85) {
                y = 2.05;
              }
              sAttr.setXYZ(i, x, y, z);
            }
            sAttr.needsUpdate = true;

            // Floating Origami Papers
            papers.forEach((p) => {
              const angle = time * p.speed + p.offset;
              p.mesh.position.x = Math.cos(angle) * p.radius;
              p.mesh.position.z = Math.sin(angle) * p.radius;
              p.mesh.position.y = p.baseY + Math.sin(time * 2 + p.offset) * 0.2;
              p.mesh.rotation.y = -angle;
              p.mesh.rotation.z = Math.sin(time * 1.5 + p.offset) * 0.25;
            });
          }

          renderer.render(scene, camera);
        };

        animate();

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
          if (scene) {
            scene.traverse((obj) => {
              if (obj.geometry) obj.geometry.dispose();
              if (obj.material) {
                if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
                else obj.material.dispose();
              }
            });
          }
        };
      })
      .catch((err) => {
        console.warn("Three.js setup:", err);
        setWebglSupported(false);
      });

    return () => {
      isMounted = false;
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[520px] sm:h-[620px] md:h-[700px] lg:h-[760px] flex items-center justify-center select-none overflow-hidden touch-none ${className}`}
    >
      {/* Interactive Orbit Hint Capsule */}
      <div className="absolute top-6 left-6 z-20 flex items-center gap-2.5 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-full border border-slate-200/80 dark:border-slate-800 text-xs font-bold text-slate-800 dark:text-slate-200 shadow-lg pointer-events-none transition-opacity">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
        <span>Interactive 3D Universe • Drag to orbit 360°</span>
      </div>

      {/* Floating Status Annotations */}
      <div className="absolute bottom-6 left-6 z-20 flex flex-wrap gap-2.5 pointer-events-none">
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-md flex items-center gap-2">
          <span className="text-amber-500">☕</span>
          <span>Hot Chiya Steaming</span>
        </div>
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-md flex items-center gap-2">
          <span className="text-emerald-500">⚡</span>
          <span>Cloud Core 99.9% Uptime</span>
        </div>
        <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 shadow-md flex items-center gap-2">
          <span className="text-blue-500">📚</span>
          <span>80+ Notes Verified</span>
        </div>
      </div>

      {webglSupported ? (
        <canvas
          ref={canvasRef}
          className={`w-full h-full cursor-grab ${isDragging ? "cursor-grabbing" : ""}`}
          aria-label="Interactive 3D Miniature Study Universe diorama"
        />
      ) : (
        <div className="text-center p-8 bg-white/80 dark:bg-slate-900/80 rounded-3xl border border-slate-200 dark:border-slate-800 max-w-md">
          <div className="text-6xl mb-3">🏝️</div>
          <h3 className="text-lg font-black text-slate-900 dark:text-white">
            Miniature BBA Study World
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Developer desk, hot chiya station, and cloud servers keeping free BBA notes online 24/7.
          </p>
        </div>
      )}
    </div>
  );
}
