import Header from "@/components/header";
import MethodStep from "@/components/method-step";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty";
import { Ghost } from "lucide-react";
import { useSearchParams } from "react-router";

interface MethodProps {
    title: string;
}



function Method({ title }: MethodProps) {

    const [searchParams] = useSearchParams()
    let nbrs = searchParams.get("nbrs") || null

    if (!nbrs) {
        return (
            <>
                <Header title={title} />
                <Empty className="border border-dashed">
                    <EmptyHeader>
                        <EmptyMedia variant="icon">
                        <Ghost />
                        </EmptyMedia>
                        <EmptyTitle>Incorrect or invalid URL</EmptyTitle>
                        <EmptyDescription>The URL does not contain any data to create a method.</EmptyDescription>
                    </EmptyHeader>
                </Empty>
            </>
        )
    }

    nbrs = decodeURIComponent(nbrs)
    const steps = nbrs.split(">")
    


    return (
        <>
        <Header title={title} />

        {steps.map((step, index) => (
            <MethodStep key={index} stepNumber={index + 1} NBRS={step} />
        ))}
        </>
    )
}

export default Method