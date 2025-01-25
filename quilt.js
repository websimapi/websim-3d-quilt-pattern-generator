import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.module.js';
import { OrbitControls } from 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/jsm/controls/OrbitControls.js';

class QuiltGenerator {
  constructor() {
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.controls = null;
    this.blocks = [];
    
    this.init();
    this.setupControls();
    this.setupLights();
    this.bindEvents();
  }

  init() {
    const container = document.getElementById('canvas-container');
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(this.renderer.domElement);
    
    this.camera.position.set(10, 10, 10);
    this.camera.lookAt(0, 0, 0);
    
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
  }

  setupLights() {
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 5, 5);
    this.scene.add(directionalLight);
  }

  setupControls() {
    this.patternSelect = document.getElementById('pattern');
    this.colorSelect = document.getElementById('colors');
    this.sizeInput = document.getElementById('size');
    this.rotationInput = document.getElementById('rotation');
    this.generateBtn = document.getElementById('generate');
    this.exportBtn = document.getElementById('export');

    this.sizeInput.addEventListener('input', () => {
      document.getElementById('size-value').textContent = `${this.sizeInput.value} x ${this.sizeInput.value}`;
    });

    this.rotationInput.addEventListener('input', () => {
      document.getElementById('rotation-value').textContent = `${this.rotationInput.value}°`;
      this.rotateBlocks(this.rotationInput.value);
    });
  }

  getColorScheme(scheme) {
    const schemes = {
      traditional: ['#8b0000', '#4b0082', '#006400', '#8b4513'],
      modern: ['#ff4d4d', '#4dc3ff', '#70db70', '#ffbb33'],
      pastel: ['#ffb3b3', '#b3e0ff', '#b3ffb3', '#ffe6b3'],
      monochrome: ['#000000', '#333333', '#666666', '#999999']
    };
    return schemes[scheme] || schemes.traditional;
  }

  createLogCabin(colors) {
    const geometry = new THREE.BoxGeometry(1, 0.1, 1);
    const group = new THREE.Group();
    
    const segments = [
      { pos: [0, 0, 0], scale: [0.4, 1, 0.4] },
      { pos: [0.3, 0, 0], scale: [0.4, 1, 0.2] },
      { pos: [0, 0, 0.3], scale: [0.2, 1, 0.4] },
      { pos: [-0.3, 0, 0], scale: [0.4, 1, 0.2] },
      { pos: [0, 0, -0.3], scale: [0.2, 1, 0.4] }
    ];

    segments.forEach((segment, i) => {
      const material = new THREE.MeshPhongMaterial({ color: colors[i % colors.length] });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...segment.pos);
      mesh.scale.set(...segment.scale);
      group.add(mesh);
    });

    return group;
  }

  generatePattern() {
    // Clear existing blocks
    this.blocks.forEach(block => this.scene.remove(block));
    this.blocks = [];

    const size = parseInt(this.sizeInput.value);
    const colors = this.getColorScheme(this.colorSelect.value);
    const spacing = 1.2;

    for (let x = 0; x < size; x++) {
      for (let z = 0; z < size; z++) {
        let block;
        switch(this.patternSelect.value) {
          case 'log-cabin':
            block = this.createLogCabin(colors);
            break;
          // Add other pattern types here
          default:
            block = this.createLogCabin(colors);
        }

        const xPos = (x - (size - 1) / 2) * spacing;
        const zPos = (z - (size - 1) / 2) * spacing;
        block.position.set(xPos, 0, zPos);
        
        this.blocks.push(block);
        this.scene.add(block);
      }
    }
  }

  rotateBlocks(angle) {
    const rotation = (angle * Math.PI) / 180;
    this.blocks.forEach(block => {
      block.rotation.y = rotation;
    });
  }

  bindEvents() {
    this.generateBtn.addEventListener('click', () => this.generatePattern());
    this.exportBtn.addEventListener('click', () => this.exportPattern());
    
    window.addEventListener('resize', () => {
      const container = document.getElementById('canvas-container');
      this.camera.aspect = container.clientWidth / container.clientHeight;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(container.clientWidth, container.clientHeight);
    });
  }

  exportPattern() {
    // TODO: Implement pattern export functionality
    console.log('Export pattern - To be implemented');
  }

  animate() {
    requestAnimationFrame(() => this.animate());
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
  const generator = new QuiltGenerator();
  generator.generatePattern();
  generator.animate();
});