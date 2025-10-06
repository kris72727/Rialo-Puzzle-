// --- SCENE & CAMERA SETUP (Basic 3D View) ---
const W = window.innerWidth;
const H = window.innerHeight;
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(W, H);
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x3366cc); // Blue background from your image
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 1000);
// Position the camera high up, looking down at an angle (diorama view)
camera.position.set(0, 15, 10);
camera.lookAt(0, 0, 0);

// Add lighting
scene.add(new THREE.AmbientLight(0xffffff, 0.7)); 

// --- GRID AND BLOCK DEFINITIONS ---

const GRID_SIZE = 10; // 10x10 grid
const BLOCK_UNIT = 1.0;
const GRID_HALF = GRID_SIZE * BLOCK_UNIT / 2;

// The Grid Plane (The Game Board)
const gridGeometry = new THREE.PlaneGeometry(GRID_SIZE * BLOCK_UNIT, GRID_SIZE * BLOCK_UNIT);
const gridMaterial = new THREE.MeshBasicMaterial({ color: 0x224488, side: THREE.DoubleSide });
const gameGrid = new THREE.Mesh(gridGeometry, gridMaterial);
gameGrid.rotation.x = Math.PI / 2;
gameGrid.position.y = -0.01; // Slightly below blocks
scene.add(gameGrid);

// Placeholder for a "Rialo-style" piece (using a simple rounded box for this example)
function createRialoBlock() {
    // NOTE: You would replace this with a custom rounded/Rialo-shaped 3D model later.
    const geometry = new THREE.BoxGeometry(BLOCK_UNIT, BLOCK_UNIT, BLOCK_UNIT);
    const material = new THREE.MeshPhongMaterial({ color: 0xffa500 }); // Orange/Yellow
    const block = new THREE.Mesh(geometry, material);
    block.castShadow = true;
    block.receiveShadow = true;
    return block;
}

// --- INTERACTION VARIABLES ---
const raycaster = new THREE.Raycaster();
const mouse = new THREE.Vector2();
const interactableObjects = [gameGrid];
let currentPiece = createRialoBlock();
scene.add(currentPiece);

// --- INPUT HANDLER ---
function onMouseMove(event) {
    mouse.x = (event.clientX / W) * 2 - 1;
    mouse.y = -(event.clientY / H) * 2 + 1;

    raycaster.setFromCamera(mouse, camera);
    const intersects = raycaster.intersectObjects(interactableObjects);

    if (intersects.length > 0) {
        const intersect = intersects[0];
        const point = intersect.point;

        // Snap the position to the center of the nearest grid cell
        let x = Math.floor(point.x / BLOCK_UNIT) * BLOCK_UNIT + BLOCK_UNIT / 2;
        let z = Math.floor(point.z / BLOCK_UNIT) * BLOCK_UNIT + BLOCK_UNIT / 2;
        
        // Clamp position to stay within the grid bounds
        x = Math.min(GRID_HALF - BLOCK_UNIT / 2, Math.max(-GRID_HALF + BLOCK_UNIT / 2, x));
        z = Math.min(GRID_HALF - BLOCK_UNIT / 2, Math.max(-GRID_HALF + BLOCK_UNIT / 2, z));

        // Set the ghost piece position
        currentPiece.position.set(x, BLOCK_UNIT / 2, z);
    }
}

function onMouseClick() {
    if (currentPiece) {
        // Simple placement: The ghost block becomes permanent
        currentPiece.material = new THREE.MeshPhongMaterial({ color: 0xffd700 }); // Placed color
        interactableObjects.push(currentPiece);
        
        // Spawn the next piece
        currentPiece = createRialoBlock();
        currentPiece.position.set(0, BLOCK_UNIT / 2, 0); // Reset position
        scene.add(currentPiece);
    }
}

// --- RENDER LOOP ---
function animate() {
    requestAnimationFrame(animate);
    renderer.render(scene, camera);
}

// Event Listeners
window.addEventListener('mousemove', onMouseMove, false);
window.addEventListener('click', onMouseClick, false);
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}, false);

animate();
