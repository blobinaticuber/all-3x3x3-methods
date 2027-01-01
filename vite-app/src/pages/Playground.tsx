import TwistyPlayer from "@/components/cubing/TwistyPlayer";
import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { nbrsToConfig } from "@/lib/nbrs";
import type { TwistyPlayerConfig } from "cubing/twisty";
import { useState } from "react";

function Playground() {

  const [inputText, setInputText] = useState("");

  function inputTextToConfig(inputText: string): Promise<TwistyPlayerConfig> {
    return nbrsToConfig(inputText);
  }

  const [playgroundConfig, setPlaygroundConfig] = useState<TwistyPlayerConfig | undefined>(undefined);

  return (
    <>
      <Header title="Playground" />
      <p>Type in any NBRS string to test it on a cube.</p>
      <div className="flex">
        <Input className="my-4 w-3/4 md:w-1/2" 
          value={inputText} 
          onChange={(e) => setInputText(e.target.value)} 
          placeholder="Enter text"
          aria-invalid={!!playgroundConfig} />
        <Button className="my-4 ml-2" onClick={() => inputTextToConfig(inputText).then((config) => setPlaygroundConfig(config))}>Go</Button>
      </div>
      <TwistyPlayer config={playgroundConfig} />
    </>
  );
}

export default Playground;