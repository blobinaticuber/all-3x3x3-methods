import Header from "@/components/header";
import { Item, ItemContent, ItemDescription, ItemTitle } from "@/components/ui/item";
import { Link } from "react-router";

export function Home() {

	
	return (
		<>
			<Header title="All Rubik's Cube Methods" />
			<p>Method development is dead and I killed it. Have you ever invented a Rubik's Cube solving method? No you didn't</p>

			<h2>Examples</h2>

			<div className="flex flex-wrap gap-4">
				<Link to={`/method?nbrs=${encodeURIComponent("dM+dS>dFR+dFL+dBL+dBR>U")}`}>
					<Item variant="muted" className="hover:bg-accent">
						<ItemContent>
							<ItemTitle>CFOP</ItemTitle>
							<ItemDescription>Most popular method used by speedsolvers today.</ItemDescription>
						</ItemContent>
					</Item>
				</Link>

				<Link to={`/method?nbrs=${encodeURIComponent("dM+dS>dFR+dFL+dBL+dBR>U")}`}>
					<Item variant="muted" className="hover:bg-accent">
						<ItemContent>
							<ItemTitle>Roux</ItemTitle>
							<ItemDescription>Invented by Gilles Roux. Uses a blockbuilding approach with an intuitive ending.</ItemDescription>
						</ItemContent>
					</Item>
				</Link>
			</div>

			<h2>How Does it Work?</h2>
			<p>Using Athefre's <a className="hover:underline text-sidebar-primary" href="https://sites.google.com/site/athefre/steps-concepts/nbrs">Notation Based Reference System</a> (NBRS), you can reference any group of pieces or cube state in a standardized way.</p>
			<p>This site can generate any sequence of cube states and provide a solution for each.</p>
		</>
	)
}

export default Home
