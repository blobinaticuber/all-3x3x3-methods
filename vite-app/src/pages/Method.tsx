import Header from "@/components/header";
import MethodStep from "@/components/method-step";
import { useSearchParams } from "react-router";

interface MethodProps {
    title: string;
}



function Method({ title }: MethodProps) {

    const [searchParams] = useSearchParams()
    let nbrs = searchParams.get("nbrs") || ""
    nbrs = decodeURIComponent(nbrs)
    let steps = nbrs.split(">")
    


    return (
        <>
        <Header title={title} />

        {steps.map((step, index) => (
            <MethodStep key={index} stepNumber={index + 1} NBRS={step} />
        ))}

        {/* <MethodStep NBRS="dL"/>
        <MethodStep NBRS="dR"/>
        <MethodStep NBRS="URF+ULF+UBL+UBR"/>
        <MethodStep NBRS="US+M" /> */}
        </>
    )
}

export default Method