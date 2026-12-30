import { useEffect, useRef } from "react";
import {
  TwistyPlayer as CubingTwistyPlayer,
  type TwistyPlayerConfig,
} from "cubing/twisty";

export type TwistyPlayerProps = {
  config?: TwistyPlayerConfig;
  className?: string;
};

function TwistyPlayer({ config, className }: TwistyPlayerProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const player = new CubingTwistyPlayer(config);
    mount.appendChild(player);

    return () => player.remove();
  }, [config]);

  return <div ref={mountRef} className={className} />;
}

export default TwistyPlayer;