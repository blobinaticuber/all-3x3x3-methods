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

  const [isInvalid, setIsInvalid] = useState(false);

  async function handleGo() {
    try {
      const config = await inputTextToConfig(inputText);
      setPlaygroundConfig(config);
      setIsInvalid(false);
    } catch {
      setPlaygroundConfig(undefined);
      setIsInvalid(true);
    }
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      handleGo();
    }
  }

  return (
    <>
      <Header title="Playground" />
      <p>Type in any NBRS string to test it on a cube. See the reference on <a className="link" href="https://sites.google.com/site/athefre/steps-concepts/nbrs">Athefre's website</a> for the full notation.</p>
      <div className="flex">
        <Input className="my-4 w-3/4 md:w-1/2" 
          value={inputText} 
          onChange={(e) => {
            setInputText(e.target.value)
            setIsInvalid(false)}}
          onKeyDown={handleKeyDown}
          placeholder="Enter text"
          aria-invalid={isInvalid} />
        <Button className="my-4 ml-2" onClick={handleGo}>Go</Button>
      </div>
      <p className={isInvalid ? `text-sm text-destructive` : `text-sm text-destructive hidden`}>
        Error: Could not parse {`"${inputText}"`} as a valid NBRS expression.
      </p>
      <TwistyPlayer config={playgroundConfig} />
    </>
  );
}

export default Playground;