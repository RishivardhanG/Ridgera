import * as THREE from "three";
import { prepareFingertipUV } from "./prepareFingertipUV";

export function normalizeHandRig(root: THREE.Object3D): THREE.Object3D {
  root.updateMatrixWorld(true);

  // Search for Index_Tip or IndexPad_Anchor
  let indexTip: THREE.Object3D | null = null;
  root.traverse((child) => {
    if (child.name === "Index_Tip" || child.name === "IndexPad_Anchor") {
      indexTip = child;
    }
  });

  const tipWorldPos = new THREE.Vector3();
  if (indexTip) {
    (indexTip as THREE.Object3D).getWorldPosition(tipWorldPos);
  } else {
    // Fallback: estimate from bounding box
    const bbox = new THREE.Box3().setFromObject(root);
    tipWorldPos.set(bbox.max.x, (bbox.max.y + bbox.min.y) * 0.5, (bbox.max.z + bbox.min.z) * 0.5);
  }

  // Scale: wrist-to-middle-tip ≈ 2.0
  const bbox = new THREE.Box3().setFromObject(root);
  const currentLength = bbox.max.x - bbox.min.x;
  if (currentLength > 0.01) {
    const scaleFactor = 2.0 / currentLength;
    root.scale.multiplyScalar(scaleFactor);
  }

  // Shift so index pad center is at (0, 0, 0)
  root.updateMatrixWorld(true);
  if (indexTip) {
    (indexTip as THREE.Object3D).getWorldPosition(tipWorldPos);
    root.position.sub(tipWorldPos);
  }

  // Generate uvRidge on any fingertip meshes
  root.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry && (mesh.name.includes("Index") || mesh.name.includes("Tip") || mesh === indexTip)) {
        prepareFingertipUV(mesh.geometry);
      }
    }
  });

  return root;
}
