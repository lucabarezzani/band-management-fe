import { Container } from "react-bootstrap";
// import {Outlet} from "react-router";
import AppNavbar from "./AppNavbar"
import AppFooter from "./AppFooter"
import { Outlet } from "react-router";

function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <AppNavbar />
      <main className="flex-grow-1">
        <Container>
          <Outlet />
      </Container>
      </main>
      <AppFooter />
    </div>
  );
}

export default Layout