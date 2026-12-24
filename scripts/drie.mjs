// Maakt app/js/vendor/three.js: alleen de onderdelen van three.js die driedee.js gebruikt. Draai na een nieuwe versie: npm run drie
import { build } from 'esbuild';

const inhoud = `export { WebGLRenderer, Scene, PerspectiveCamera, PMREMGenerator, Box3, Vector3, DirectionalLight, SRGBColorSpace, NeutralToneMapping } from 'three';
export { OrbitControls } from 'three/addons/controls/OrbitControls.js';
export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';`;
await build({ stdin: { contents: inhoud, resolveDir: process.cwd() }, bundle: true, minify: true, format: 'esm', target: 'es2022', legalComments: 'inline', outfile: 'app/js/vendor/three.js' });
