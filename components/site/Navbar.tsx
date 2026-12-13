import { useMatch } from "@tanstack/react-router";
import { Navbar as NavbarClient } from "./NavbarClient";

export function Navbar() {
  const rootMatch = useMatch({ from: "__root__", shouldThrow: false });
  const starCount =
    typeof rootMatch?.loaderData === "number" ? rootMatch.loaderData : null;

  return <NavbarClient starCount={starCount} />;
}

export default Navbar;
