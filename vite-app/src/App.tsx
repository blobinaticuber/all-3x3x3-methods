import { Route, Routes } from "react-router"
import Home from "./pages/Home"
import Playground from "./pages/Playground"
import Method from "./pages/Method"

export function App() {
  return (
    <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/method" element={<Method title="Method" />} />
        <Route path="/playground" element={<Playground />} />
    </Routes>
  )
}

export default App
