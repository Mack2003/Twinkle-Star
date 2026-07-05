import Matter from 'matter-js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PHYSICS } from './game-constants';

export type BodyData = {
  id: string;
  letter: string;
  body: Matter.Body;
  isLocked: boolean;
};

export function usePhysicsWorld(width: number, height: number) {
  const engineRef = useRef<Matter.Engine | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const [bodies, setBodies] = useState<BodyData[]>([]);

  // Initialize the engine and boundaries once we know dimensions
  useEffect(() => {
    if (width === 0 || height === 0) return;

    // Create engine
    const engine = Matter.Engine.create({
      gravity: PHYSICS.GRAVITY,
    });
    engineRef.current = engine;

    // Create boundaries (Ground, Left Wall, Right Wall)
    const t = PHYSICS.WALL.THICKNESS;
    const ground = Matter.Bodies.rectangle(width / 2, height + t / 2, width, t, { isStatic: true });
    const leftWall = Matter.Bodies.rectangle(-t / 2, height / 2, t, height, { isStatic: true });
    const rightWall = Matter.Bodies.rectangle(width + t / 2, height / 2, t, height, {
      isStatic: true,
    });

    Matter.World.add(engine.world, [ground, leftWall, rightWall]);

    // Start physics loop
    const tick = () => {
      Matter.Engine.update(engine, 1000 / 60);

      // Force React state update to trigger Skia re-render of bodies
      // Using a functional update to ensure we always have latest reference
      setBodies((prev) => [...prev]);

      animationFrameId.current = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      Matter.Engine.clear(engine);
      engineRef.current = null;
    };
  }, [width, height]);

  const addLetterBody = useCallback((id: string, letter: string, x: number, y: number) => {
    if (!engineRef.current) return;

    const body = Matter.Bodies.rectangle(x, y, PHYSICS.BLOCK.SIZE, PHYSICS.BLOCK.SIZE, {
      restitution: PHYSICS.BLOCK.RESTITUTION,
      friction: PHYSICS.BLOCK.FRICTION,
      density: PHYSICS.BLOCK.DENSITY,
      label: `letter-${id}`,
    });

    Matter.World.add(engineRef.current.world, body);

    setBodies((prev) => [...prev, { id, letter, body, isLocked: false }]);
  }, []);

  const removeBody = useCallback((id: string) => {
    if (!engineRef.current) return;
    setBodies((prev) => {
      const target = prev.find((b) => b.id === id);
      if (target) {
        Matter.World.remove(engineRef.current!.world, target.body);
      }
      return prev.filter((b) => b.id !== id);
    });
  }, []);

  const lockBodyToSlot = useCallback((id: string, x: number, y: number) => {
    setBodies((prev) => {
      const target = prev.find((b) => b.id === id);
      if (target && !target.isLocked) {
        // Move to position, stop velocity, and make static
        Matter.Body.setPosition(target.body, { x, y });
        Matter.Body.setAngle(target.body, 0);
        Matter.Body.setVelocity(target.body, { x: 0, y: 0 });
        Matter.Body.setAngularVelocity(target.body, 0);
        Matter.Body.setStatic(target.body, true);

        target.isLocked = true;
      }
      return [...prev];
    });
  }, []);

  return {
    engine: engineRef.current,
    bodies,
    addLetterBody,
    removeBody,
    lockBodyToSlot,
  };
}
