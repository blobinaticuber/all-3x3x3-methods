import TwistyPlayer from "@/components/cubing/TwistyPlayer";
import Header from "@/components/header";

function Playground() {
  return (
    <>
      <Header title="Playground" />
      <TwistyPlayer config={{ 
        alg: "R U R' U' R' F R2 U' R' U' R U R' F'" ,
        }} />
    </>
  );
}

export default Playground;