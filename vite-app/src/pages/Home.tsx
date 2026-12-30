import Header from "@/components/header";
import { Button } from "@/components/ui/button"
import { Shuffle, Search } from 'lucide-react';
import { Link } from "react-router";

export function Home() {
  return (
    <>
      <Header title="All Rubik's Cube Methods" />
      <p>Don&apos;t worry, I&apos;ve invented them all. No need to do any more method development.</p>
      <p>Just pick one and start solving!</p>
      <div className="flex flex-col md:flex-row gap-4">
        <Button className="mt-2"> <Shuffle/> Random Method</Button>
        <Button className="mt-2"> <Search/> Search</Button>
        <Button className="mt-2">
          <Link to="/playground"> Playground</Link>
        </Button>
        <Button className="mt-2">
          <Link to={`/method?nbrs=${encodeURIComponent("dL>dR>URF+ULF+UBL+UBR>US+M")}`}> CFOP</Link>
        </Button>
      </div>
      <h1>How Does it Work?</h1>
      <p>Using Athefre's Notation Based Reference System (NBRS), you can reference any group of pieces or cube state in a standardized way.</p>
      <p>This site can generate any sequence of cube states and provide a solution for each.</p>
    </>
  )
}

export default Home
