import { useEffect, useState } from "react";
import { nbrsToConfig } from "@/lib/nbrs";
import TwistyPlayer from "./cubing/TwistyPlayer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";

interface MethodStepProps {
    stepNumber?: number;
    description?: string;
    NBRS: string;
}

function MethodStep({ stepNumber, description, NBRS }: MethodStepProps) {
    const [config, setConfig] = useState<Awaited<ReturnType<typeof nbrsToConfig>> | null>(null);

    useEffect(() => {
        let cancelled = false;

        nbrsToConfig(NBRS).then((resolvedConfig) => {
            if (!cancelled) setConfig(resolvedConfig);
        });

        return () => {
            cancelled = true;
        };
    }, [NBRS]);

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