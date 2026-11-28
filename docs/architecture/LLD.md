# LOW-LEVEL DESIGN (LLD) & TECHNICAL SPECIFICATION
## PROJECT MNEMOS — VISUAL SECOND BRAIN
**Document ID:** `ARCH-LLD-001`  
**Version:** `1.0.0`  
**Status:** `Approved / Ready for Implementation`  
**Last Updated:** `2026-11-29`  
**Author:** `Lead 3D Graphics & Systems Engineer`  

---

## 1. Class Diagrams & Core TypeScript Data Contracts

All entities across the ingestion pipeline, vector index, and 3D scene graph are strongly typed.

### 1.1 Core Entity Definitions (`src/types/models.ts`)

```typescript
export type CategoryType = 'ideas' | 'reflections' | 'conversations' | 'knowledge';

export type SourceType = 'notes' | 'email' | 'transcript' | 'bookmark' | 'manual';

export interface SpatialCoordinate3D {
  x: number;
  y: number;
  z: number;
}

export interface MnemosNode {
  id: string;
  title: string;
  summary: string;
  rawContent: string;
  category: CategoryType;
  tags: string[];
  sourceType: SourceType;
  sourceUri?: string;
  
  // 3D Spatial Attributes
  position: SpatialCoordinate3D;
  targetPosition: SpatialCoordinate3D; // For smooth force-directed physics transitions
  velocity: SpatialCoordinate3D;
  radius: number;                      // Node scale based on connection weight
  colorHex: string;                    // Derived from category
  
  // Semantic Vector Metadata
  embedding: number[];                 // 768-dimensional vector from Gemini
  clusterId?: string;
  
  // Timestamps
  createdAt: number;
  updatedAt: number;
}

export interface MnemosEdge {
  id: string;
  sourceId: string;
  targetId: string;
  similarityWeight: number;            // Normalized cosine similarity [0.0 - 1.0]
  pulsePhase: number;                  // Animated shader wave offset [0.0 - 1.0]
  isActive: boolean;
}

export interface SpatialAnchor {
  id: string;
  name: string;
  description: string;
  roomZone: 'desk' | 'bookshelf' | 'lounge' | 'skylight';
  position: SpatialCoordinate3D;
  rotation: [number, number, number];
  associatedNodeIds: string[];
}
```

---

## 2. 3D Mathematical Projection & Force-Directed Engine

### 2.1 The Celestial Hemisphere Projection Formula
Nodes are mapped to 3D space based on their category centroid and vector similarity:

```
Category Centroids:
- Ideas:          C_1 = (+25.0, +35.0, +25.0)   Color = #00E5FF
- Reflections:    C_2 = (-25.0, +35.0, +25.0)   Color = #FFD700
- Conversations:  C_3 = (-25.0, +35.0, -25.0)   Color = #E040FB
- Knowledge Base: C_4 = (+25.0, +35.0, -25.0)   Color = #00E676
```

#### Coordinate Computation:
Given category centroid $C_{cat} = (C_x, C_y, C_z)$ and node index $i$:
$$x = C_x + r \cdot \sin(\theta) \cdot \cos(\phi)$$
$$y = \max(15.0, C_y + r \cdot \cos(\theta))$$
$$z = C_z + r \cdot \sin(\theta) \cdot \sin(\phi)$$

Where $r \in [5.0, 18.0]$ is proportional to $(1.0 - \text{clusterDensity})$, guaranteeing that all knowledge nodes float strictly in the sky hemisphere above the ground room ceiling ($y \ge 15.0$).

---

### 2.2 3D Force-Directed Relaxation Step (`src/engine/physics.ts`)

```typescript
export function computeForceStep(
  nodes: MnemosNode[],
  edges: MnemosEdge[],
  delta: number
): void {
  const K_REPULSION = 40.0;
  const K_SPRING = 0.05;
  const DAMPING = 0.85;
  const MIN_Y = 15.0; // Floor boundary for the celestial sky

  // 1. Coulomb Repulsion between all node pairs
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      const dx = nodes[i].position.x - nodes[j].position.x;
      const dy = nodes[i].position.y - nodes[j].position.y;
      const dz = nodes[i].position.z - nodes[j].position.z;
      const distSq = dx * dx + dy * dy + dz * dz + 0.01;
      const dist = Math.sqrt(distSq);

      if (dist < 30.0) {
        const force = K_REPULSION / distSq;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        const fz = (dz / dist) * force;

        nodes[i].velocity.x += fx;
        nodes[i].velocity.y += fy;
        nodes[i].velocity.z += fz;

        nodes[j].velocity.x -= fx;
        nodes[j].velocity.y -= fy;
        nodes[j].velocity.z -= fz;
      }
    }
  }

  // 2. Hooke's Spring Attraction along edges
  for (const edge of edges) {
    const s = nodes.find(n => n.id === edge.sourceId);
    const t = nodes.find(n => n.id === edge.targetId);
    if (!s || !t) continue;

    const dx = t.position.x - s.position.x;
    const dy = t.position.y - s.position.y;
    const dz = t.position.z - s.position.z;
    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const force = (dist - 10.0) * K_SPRING * edge.similarityWeight;

    s.velocity.x += (dx / dist) * force;
    s.velocity.y += (dy / dist) * force;
    s.velocity.z += (dz / dist) * force;

    t.velocity.x -= (dx / dist) * force;
    t.velocity.y -= (dy / dist) * force;
    t.velocity.z -= (dz / dist) * force;
  }

  // 3. Integrate Velocity & Enforce Boundary Constraint
  for (const node of nodes) {
    node.position.x += node.velocity.x * delta;
    node.position.y += node.velocity.y * delta;
    node.position.z += node.velocity.z * delta;

    // Hard ceiling constraint: celestial plane stays above ground room
    if (node.position.y < MIN_Y) {
      node.position.y = MIN_Y;
      node.velocity.y = Math.abs(node.velocity.y) * 0.5; // Upward bounce
    }

    node.velocity.x *= DAMPING;
    node.velocity.y *= DAMPING;
    node.velocity.z *= DAMPING;
  }
}
```

---

## 3. Custom GLSL Shader Specifications

### 3.1 Glowing Node Sphere Shader (`src/shaders/nodeGlow.glsl`)

#### Vertex Shader:
```glsl
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
```

#### Fragment Shader:
```glsl
uniform vec3 uColor;
uniform float uTime;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
  vec3 viewDir = normalize(-vPosition);
  float fresnel = 1.0 - max(dot(viewDir, vNormal), 0.0);
  fresnel = pow(fresnel, 2.5);

  // Subtle pulsating aura
  float pulse = 0.85 + 0.15 * sin(uTime * 2.5);
  vec3 finalColor = uColor * (0.6 + fresnel * 1.5) * pulse;

  gl_FragColor = vec4(finalColor, clamp(fresnel + 0.35, 0.0, 1.0));
}
```

---

## 4. State Management Architecture (Zustand Stores)

### 4.1 Spatial Navigation Store (`src/store/useSpatialStore.ts`)

```typescript
import { create } from 'zustand';
import { SpatialCoordinate3D } from '../types/models';

interface SpatialState {
  navigationMode: 'first-person' | 'celestial-orbit';
  activeCameraTarget: SpatialCoordinate3D | null;
  selectedNodeId: string | null;
  hoveredNodeId: string | null;
  isDetailDrawerOpen: boolean;

  setNavigationMode: (mode: 'first-person' | 'celestial-orbit') => void;
  flyToNode: (nodeId: string, position: SpatialCoordinate3D) => void;
  setHoveredNode: (nodeId: string | null) => void;
  closeDetailDrawer: () => void;
}

export const useSpatialStore = create<SpatialState>((set) => ({
  navigationMode: 'first-person',
  activeCameraTarget: null,
  selectedNodeId: null,
  hoveredNodeId: null,
  isDetailDrawerOpen: false,

  setNavigationMode: (mode) => set({ navigationMode: mode }),
  flyToNode: (nodeId, position) => set({
    selectedNodeId: nodeId,
    activeCameraTarget: position,
    isDetailDrawerOpen: true,
    navigationMode: 'celestial-orbit',
  }),
  setHoveredNode: (nodeId) => set({ hoveredNodeId: nodeId }),
  closeDetailDrawer: () => set({ isDetailDrawerOpen: false, selectedNodeId: null }),
}));
```

---

## 5. UI Component Hierarchy

```
<App>
 ├── <HUDOverlay> (HTML / Tailwind CSS Layer)
 │    ├── <TopSearchBar>         --> Semantic & keyword query, Ctrl+K shortcut
 │    ├── <CategoryFilterPills>  --> Ideas (Cyan), Reflections (Gold), etc.
 │    ├── <NodeDetailDrawer>     --> Glassmorphic inspector, Markdown view, AI Chat
 │    └── <ControlsGuideHUD>     --> "WASD to Walk, Tab to Orbit, Drag to Look"
 └── <SpatialCanvas> (Three.js / React Three Fiber Layer)
      ├── <ambientLight> & <directionalLight>
      ├── <MemoryPalaceRoom>     --> 3D Ground environment, furniture meshes, floor
      ├── <CelestialConstellation>
      │    ├── <InstancedMeshNodes>  --> 10,000+ nodes in 1 draw call via InstancedMesh
      │    └── <SynapticEdgeSegments> --> Glowing LineSegments with pulse shader
      └── <SpatialCameraRig>     --> CameraControls, fly-to interpolation, WASD listener
```
