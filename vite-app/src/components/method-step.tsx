import { useMemo } from "react";
import { nbrsToConfig } from "@/lib/nbrs";
import TwistyPlayer from "./cubing/TwistyPlayer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface MethodStepProps {
    stepNumber?: number;
    description?: string;
    NBRS: string;
}

function MethodStep({ stepNumber, NBRS }: MethodStepProps) {
    const config = useMemo(() => nbrsToConfig(NBRS), [NBRS]);

    return (
        <Card className="my-4">
            <CardHeader>
                <CardTitle>Step {stepNumber}</CardTitle>
                <CardDescription>Solve the {NBRS} pieces.</CardDescription>
            </CardHeader>
            <CardContent>
                {/* Additional content for the step can go here */}
                {config && <TwistyPlayer config={config} />}
            </CardContent>
        </Card>
    )
}

export default MethodStep