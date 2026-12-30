import { Link } from "react-router";
import { Button } from "./ui/button";
import { NavigationMenu, NavigationMenuItem, NavigationMenuList } from "./ui/navigation-menu";

interface HeaderProps {
    title: string;
}

function Header({ title }: HeaderProps) {
    return (
        <>
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 mb-4">
            <h1>All Rubik's Cube Methods</h1>
            <NavigationMenu>
                <NavigationMenuList className="flex-wrap">
                    <NavigationMenuItem>
                        <Button className="mt-2">
                            <Link to="/"> Home</Link>
                        </Button>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <Button className="mt-2">
                            <Link to="/method"> Method</Link>
                        </Button>
                    </NavigationMenuItem>
                    <NavigationMenuItem>
                        <Button className="mt-2">
                            <Link to="/playground"> Playground</Link>
                        </Button>
                    </NavigationMenuItem>

                </NavigationMenuList>
            </NavigationMenu>
        </header>
        <h2>{title}</h2>
        </>
    )
}

export default Header