import TwistyPlayer from "@/components/cubing/TwistyPlayer";
import Header from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { nbrsToConfig } from "@/lib/nbrs";
import type { TwistyPlayerConfig } from "cubing/twisty";
import { useState } from "react";

function Playground() {

  const [inputText, setInputText] = useState("");

  function inputTextToConfig(inputText: string): TwistyPlayerConfig {
    return nbrsToConfig(inputText);
  }

  const [playgroundConfig, setPlaygroundConfig] = useState<TwistyPlayerConfig | undefined>(undefined);

  const [isInvalid, setIsInvalid] = useState(false);

  function handleGo() {
    try {
      const config = inputTextToConfig(inputText);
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

      <h3>NBRS Notation Reference</h3>
      <h4>Piece Groups:</h4>
      <p>Use the standard notation letters of <kbd>U</kbd>, <kbd>R</kbd>, <kbd>F</kbd>, <kbd>D</kbd>, <kbd>L</kbd>, and <kbd>B</kbd> for normal layers, <kbd>u</kbd>, <kbd>r</kbd>, <kbd>f</kbd>, <kbd>d</kbd>, <kbd>l</kbd>, and <kbd>b</kbd> for the wide layers, and <kbd>M</kbd>, <kbd>E</kbd>, and <kbd>S</kbd> for the slice layers.</p>
      <p>Multiple letters grouped together form the intersection of those layers.</p>
      <p>Use <kbd>+</kbd> or <kbd>-</kbd> to add or subtract groups together.</p>
      <p><strong>Examples:</strong></p>
      <ul>
        <li><kbd>d-dFR</kbd> - F2L minus the FR pair</li>
        <li><kbd>dL</kbd> - Left block in Roux</li>
        <li><kbd>dM+dS</kbd> - D Layer cross pieces</li>
      </ul>

      <h4>Piece Types & Orientation:</h4>
      <p>Functions that reference a specific piece type and orientation. In the brackets you can put a piece group. Then in square brackets you can specify an orientation.</p>
      <p><strong>Examples:</strong></p>
      <ul>
        <li><kbd>C()</kbd> - All corner pieces</li>
        <li><kbd>E(U)[O(z)]</kbd> - Edges of the U layer oriented w.r.t. the z-axis</li>
      </ul>

    </>
  );
}

export default Playground;