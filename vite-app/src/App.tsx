import { Route, Routes } from "react-router"
import Home from "./pages/Home"

export function App() {
  return (
    <div className="flex min-h-svh p-6">
      <Routes>
          <Route path="/" element={<Home />} />
      </Routes>
    </div>
  )
}

export default App
