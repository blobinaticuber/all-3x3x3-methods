import { Link, useNavigate } from "react-router";
import { Button } from "./ui/button";
import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from "./ui/navigation-menu";
import { House, Shuffle } from "lucide-react";
import { generateNbrsMethod } from "@/lib/nbrsMethodGenerator";

interface HeaderProps {
    title: string;
}

function Header({ title }: HeaderProps) {
    const navigate = useNavigate()

    async function goToRandomMethod() {
        // const nbrs = await randomSteps();
        const nbrs = await generateNbrsMethod()
        navigate(`/method?nbrs=${encodeURIComponent(nbrs)}`);
    }

    return (
        <>
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
            <h1>All Rubik's Cube Methods</h1>
            <NavigationMenu>
                <NavigationMenuList className="flex-wrap gap-2">
                    <NavigationMenuItem>
                        <Link to="/"> 
                            <Button><House/> Home</Button>
                        </Link>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <Button onClick={() => void goToRandomMethod()}><Shuffle/> Random Method</Button>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <Link to="/playground"> 
                            <Button>Playground</Button>
                        </Link>
                    </NavigationMenuItem>
                </NavigationMenuList>
            </NavigationMenu>
        </header>
        <h2>{title}</h2>
        </>
    )
}

export default Header