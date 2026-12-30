import { Button } from "@/components/ui/button"
import { Shuffle, Search } from 'lucide-react';

export function Home() {
  return (
    <div className="flex min-h-svh p-6">
      <div className="flex max-w-md min-w-0 flex-col gap-4">
        <div>
          <h1>All Rubik's Cube Methods</h1>
          <p>Don&apos;t worry, I&apos;ve invented them all. No need to do any more method development.</p>
          <p>Just pick one and start solving!</p>
          <div className="flex gap-4">
            <Button className="mt-2"> <Shuffle/> Random Method</Button>
            <Button className="mt-2"> <Search/> Search</Button>
          </div>
          <h1>How Does it Work?</h1>
          <p>Using Athefre's Notation Based Reference System (NBRS), you can reference any cube state in a standardized way.</p>
          <p>This site can generate any sequence of cube states and provide a solution for each.</p>
        </div>
      </div>
    </div>
  )
}

export default Home
