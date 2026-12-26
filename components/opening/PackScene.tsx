'use client';

import {
  RefObject,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { invalidate, useFrame, useThree } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import {
  AnimationMixer,
  CanvasTexture,
  LoopOnce,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  SRGBColorSpace,
  Vector3,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { IMAGE_PATHS } from '@/lib/paths';
import { drawCardFace, type ICardFace } from '@/utils/shared/cardFace';

/** Blender 카메라의 종횡비. 이보다 좁은 화면에서는 가로 화각을 이 기준으로 고정합니다 */
const BLENDER_ASPECT = 0.75;

/** 팩의 아래 끝에서 다 올라온 카드의 위 끝까지가 Blender 화면 높이에서 차지하는 비율. 화면 가운데가 중심입니다 */
const ACTION_HEIGHT = 0.86;

/** 안내와 건너뛰기가 놓이는 아래쪽 높이(px). OpeningStage의 배치와 같습니다 */
const CONTROLS_HEIGHT = 165;
const TOP_MARGIN = 16;

/**
 * Blender area light를 대신하는 방향광
 * @description glTF가 area light를 내보내지 못해 위치 노드만 남습니다.
 * 남색 팩이 라이트와 다크의 바탕에 묻히지 않도록 테두리 빛(Rim)은 세게, 환경광은 약하게 맞췄습니다.
 */
const LIGHTS = [
  { node: 'KeyLight', intensity: 2.4 },
  { node: 'RimLeft', intensity: 7 },
  { node: 'RimRight', intensity: 8 },
  { node: 'FillBounce', intensity: 0.55 },
] as const;

const ENVIRONMENT_INTENSITY = 0.3;

export interface IPackScene {
  card: ICardFace;
  progressRef: RefObject<number>;
  /** 카드 면까지 붙인 화면을 처음 그린 후 1회 */
  onReadyAction: () => void;
}

export default function PackScene({
  card,
  progressRef,
  onReadyAction,
}: IPackScene) {
  const { scene, nodes, materials, animations } = useGLTF(IMAGE_PATHS.PACK_GLB);

  /* effect 의존성이라 참조가 유지되어야 합니다 */
  const mixer = useMemo(() => new AnimationMixer(scene), [scene]);

  useEffect(() => {
    animations.forEach(clip => {
      const action = mixer.clipAction(clip);
      action.setLoop(LoopOnce, 1);
      action.clampWhenFinished = true;
      action.play();
    });
    invalidate();

    return () => {
      mixer.stopAllAction();
    };
  }, [mixer, animations]);

  /* 스크롤 진행도로 프레임을 직접 지정합니다. 이징은 Blender 키프레임 구간 배분에 이미 들어 있어 1:1 선형입니다 */
  useFrame(() => {
    animations.forEach(
      clip =>
        (mixer.clipAction(clip).time = progressRef.current * clip.duration),
    );
    mixer.update(0);
  });

  usePackCamera(nodes.PackCamera as PerspectiveCamera);
  useRoomEnvironment();
  useCardFace(
    materials.CardPlaceholder as MeshStandardMaterial,
    card,
    onReadyAction,
  );

  return (
    <>
      <primitive object={scene} />
      {LIGHTS.map(({ node, intensity }) => (
        <directionalLight
          key={node}
          position={(nodes[node] as Object3D).getWorldPosition(new Vector3())}
          intensity={intensity}
        />
      ))}
    </>
  );
}

/**
 * GLB의 PackCamera를 기본 카메라로 씁니다
 * @description 좁은 화면에서는 화각을 넓혀 Blender의 가로 구도를 지키고, 낮은 화면에서는 팩이 아래의 안내와
 * 겹치지 않을 만큼만 위로 올립니다. 올려도 카드가 잘리면 화각을 더 넓힙니다.
 */
function usePackCamera(camera: PerspectiveCamera) {
  const set = useThree(state => state.set);
  const { width, height } = useThree(state => state.size);

  /* fov를 직접 바꾸므로 Blender 원래 값을 처음 한 번만 보관합니다 */
  camera.userData.baseFov ??= camera.fov;
  const baseFov: number = camera.userData.baseFov;

  useLayoutEffect(() => set({ camera }), [set, camera]);

  useLayoutEffect(() => {
    const zoomOut = Math.max(
      1,
      (BLENDER_ASPECT * height) / width,
      (ACTION_HEIGHT * height) / (height - CONTROLS_HEIGHT - TOP_MARGIN),
    );
    const packBottom = (height / 2) * (1 + ACTION_HEIGHT / zoomOut);
    const lift = Math.max(0, packBottom - (height - CONTROLS_HEIGHT));

    camera.fov =
      (Math.atan(Math.tan((baseFov * Math.PI) / 360) * zoomOut) * 360) /
      Math.PI;
    camera.aspect = width / height;
    camera.setViewOffset(width, height, 0, lift, width, height);
    invalidate();
  }, [camera, width, height, baseFov]);
}

/** 반사용 환경광. drei Environment 프리셋은 외부 CDN에서 HDR을 받으므로 RoomEnvironment를 굽습니다 */
function useRoomEnvironment() {
  /* 씬은 three.js가 소유한 가변 객체입니다. 훅이 반환한 값을 바꾸면 React Compiler가
     최적화를 포기하므로, 스토어 접근자로 effect 안에서 꺼내 씁니다 */
  const get = useThree(state => state.get);

  useEffect(() => {
    const { gl, scene } = get();
    const pmrem = new PMREMGenerator(gl);
    const environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = environment;
    scene.environmentIntensity = ENVIRONMENT_INTENSITY;
    invalidate();

    return () => {
      scene.environment = null;
      environment.dispose();
      pmrem.dispose();
    };
  }, [get]);
}

/**
 * 카드 앞면을 서버가 뽑은 카드로 교체합니다
 * @description 교체하기 전의 GLB 기본 면은 옛 디자인입니다. 준비됐다고 알리기 전까지 OpeningStage가 가립니다.
 * useGLTF가 씬을 캐시하므로 언마운트 시 원래 면으로 되돌려야 다음 개봉에 이전 카드가 남지 않습니다.
 */
function useCardFace(
  placeholder: MeshStandardMaterial,
  { name, date, address, material }: ICardFace,
  onReadyAction: () => void,
) {
  const [error, setError] = useState<unknown>(null);
  if (error) throw error;

  const statusRef = useRef<'drawing' | 'drawn' | 'notified'>('drawing');

  useEffect(() => {
    const original = placeholder.map;
    const originalToneMapped = placeholder.toneMapped;
    let face: CanvasTexture | null = null;
    let isCancelled = false;

    drawCardFace({ name, date, address, material })
      .then(canvas => {
        if (isCancelled) return;
        face = new CanvasTexture(canvas);
        face.flipY = false;
        face.colorSpace = SRGBColorSpace;
        placeholder.map = face;
        /* 톤매핑을 거치면 채도가 빠져 CSS 재질 색과 어긋납니다. 조명 음영은 그대로 받습니다 */
        placeholder.toneMapped = false;
        placeholder.needsUpdate = true;
        statusRef.current = 'drawn';
        invalidate();
      })
      .catch(cause => {
        if (!isCancelled) setError(cause);
      });

    return () => {
      isCancelled = true;
      statusRef.current = 'drawing';
      placeholder.map = original;
      placeholder.toneMapped = originalToneMapped;
      placeholder.needsUpdate = true;
      face?.dispose();
    };
  }, [placeholder, name, date, address, material]);

  /* 이 콜백은 그리기 직전에 불립니다. 새 면이 화면에 나온 다음 프레임에 알립니다 */
  useFrame(() => {
    if (statusRef.current !== 'drawn') return;
    statusRef.current = 'notified';
    requestAnimationFrame(onReadyAction);
  });
}

useGLTF.preload(IMAGE_PATHS.PACK_GLB);
