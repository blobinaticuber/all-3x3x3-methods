import { useEffect, useRef } from "react";
import {
  TwistyPlayer as CubingTwistyPlayer,
  type TwistyPlayerConfig,
} from "cubing/twisty";

export type TwistyPlayerProps = {
    config?: TwistyPlayerConfig;
    className?: string;
};

const defaultConfig: TwistyPlayerConfig = {
    puzzle: "3x3x3",
    background: "none",
    controlPanel: "none",
};

function TwistyPlayer({ config, className }: TwistyPlayerProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const options = { ...defaultConfig, ...config };

    const player = new CubingTwistyPlayer(options);
    mount.appendChild(player);

    return () => player.remove();
  }, [config]);

  return <div ref={mountRef} className={className} />;
}

export default TwistyPlayer;