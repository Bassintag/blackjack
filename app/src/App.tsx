import { ChartNoAxesCombinedIcon, SheetIcon } from "lucide-react";
import { Outlet } from "react-router";
import { CardContent, CardHeader, CardTitle } from "./components/Card";
import { Navbar, NavbarLink, NavbarLinks } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { RulesForm } from "./features/rules/components/RulesForm";

const App = () => {
  return (
    <main className="flex min-h-dvh flex-col pl-67">
      <Sidebar>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">Rules</CardTitle>
        </CardHeader>
        <CardContent className="flex grow flex-col">
          <RulesForm />
        </CardContent>
      </Sidebar>
      <header className="px-3 pt-3">
        <Navbar>
          <NavbarLinks>
            <NavbarLink to="/trainer">
              <ChartNoAxesCombinedIcon />
              <span>Train</span>
            </NavbarLink>
            <NavbarLink to="/tables">
              <SheetIcon />
              <span>Strategy</span>
            </NavbarLink>
          </NavbarLinks>
        </Navbar>
      </header>
      <Outlet />
    </main>
  );
};

export const element = <App />;
