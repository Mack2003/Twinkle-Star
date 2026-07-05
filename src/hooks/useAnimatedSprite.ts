import { useState, useCallback, useRef } from 'react';

export interface SpriteControllerState {
  /** The currently active animation key */
  animation: string;
  /** Overrides the JSON loop configuration. If undefined, falls back to JSON. */
  loopOverride?: boolean;
  /** Overrides the JSON fps configuration. If undefined, falls back to JSON. */
  fpsOverride?: number;
  /** Whether the animation is currently playing */
  playing: boolean;
  /** Callback fired by AnimatedSprite when a non-looping animation finishes */
  onAnimationEnd?: () => void;
}

export interface PlayOptions {
  /** Override the loop behavior for this specific playback */
  loop?: boolean;
  /** Override the frames per second for this specific playback */
  fps?: number;
}

interface QueuedAnimation {
  animation: string;
  options?: PlayOptions;
}

export interface PlayChain {
  playAfter: (animation: string, options?: PlayOptions) => PlayChain;
}

export function useAnimatedSprite(initialAnimation: string, initialOptions?: PlayOptions) {
  const [state, setState] = useState<Omit<SpriteControllerState, 'onAnimationEnd'>>({
    animation: initialAnimation,
    loopOverride: initialOptions?.loop,
    fpsOverride: initialOptions?.fps,
    playing: true,
  });

  const queueRef = useRef<QueuedAnimation[]>([]);

  const onAnimationEnd = useCallback(() => {
    if (queueRef.current.length > 0) {
      const next = queueRef.current.shift()!;
      setState({
        animation: next.animation,
        loopOverride: next.options?.loop,
        fpsOverride: next.options?.fps,
        playing: true,
      });
    }
  }, []);

  /**
   * Plays a specific animation.
   * @param animation The animation key to play (e.g., 'idle', 'jump')
   * @param options Optional configuration like overriding loop behavior
   */
  const play = useCallback((animation: string, options?: PlayOptions): PlayChain => {
    // Immediate interrupt: clear any existing queue
    queueRef.current = [];

    setState({
      animation,
      loopOverride: options?.loop,
      fpsOverride: options?.fps,
      playing: true,
    });

    const chainObj: PlayChain = {
      playAfter: (nextAnim: string, nextOpts?: PlayOptions) => {
        if (queueRef.current.length >= 5) {
          throw new Error(
            'AnimatedSprite Error: Cannot chain more than 5 animations in sequence using playAfter().',
          );
        }
        if (queueRef.current.length >= 2) {
          console.warn(
            'AnimatedSprite Warning: Chaining more than 2 animations. Please ensure this is intended.',
          );
        }
        queueRef.current.push({ animation: nextAnim, options: nextOpts });
        return chainObj;
      },
    };

    return chainObj;
  }, []);

  /** Pauses the current animation */
  const pause = useCallback(() => {
    setState((s) => ({ ...s, playing: false }));
  }, []);

  /** Resumes the current animation */
  const resume = useCallback(() => {
    setState((s) => ({ ...s, playing: true }));
  }, []);

  return {
    /** The state object to be spread onto the <AnimatedSprite /> component */
    spriteState: { ...state, onAnimationEnd } as SpriteControllerState,
    play,
    pause,
    resume,
  };
}
