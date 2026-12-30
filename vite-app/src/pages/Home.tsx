import Header from "@/components/header";
import { Button } from "@/components/ui/button"
import { randomSteps } from "@/lib/random-steps";
import { Shuffle, Search } from 'lucide-react';
import { Link } from "react-router";

const nbrs = await randomSteps(); 

export function Home() {

  
  return (
    <>
      <Header title="All Rubik's Cube Methods" />
      <p>Don&apos;t worry, I&apos;ve invented them all. No need to do any more method development.</p>
      <p>Just pick one and start solving!</p>
      <div className="flex flex-col md:flex-row gap-4">
        <Button className="mt-2">
          <Shuffle/>
          <Link to={`/method?nbrs=${encodeURIComponent(nbrs)}`}>  Random Method</Link>
        </Button>
        <Button className="mt-2"> <Search/> Search</Button>
        <Button className="mt-2">
          <Link to="/playground"> Playground</Link>
        </Button>
      </div>

      <h2>Examples</h2>
      <div className="flex flex-col md:flex-row gap-4">
        <Button className="mt-2">
          <Link to={`/method?nbrs=${encodeURIComponent("dM+dS>dFR+dFL+dBL+dBR>U")}`}> CFOP</Link>
        </Button>
        <Button className="mt-2">
          <Link to={`/method?nbrs=${encodeURIComponent("dL>dR>URF+ULF+UBL+UBR>US+M")}`}> Roux</Link>
        </Button>
        <Button className="mt-2">
          <Link to={`/method?nbrs=${encodeURIComponent("DSl>uFl>dBr>UBr>fR>ubL+DFl+DBL+USM")}`}> WTF</Link>
        </Button>
      </div>

      <h2>How Does it Work?</h2>
      <p>Using Athefre's Notation Based Reference System (NBRS), you can reference any group of pieces or cube state in a standardized way.</p>
      <p>This site can generate any sequence of cube states and provide a solution for each.</p>
    </>
  )
}

export default Home
