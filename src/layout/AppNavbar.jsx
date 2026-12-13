import Container from 'react-bootstrap/Container';
import Nav from 'react-bootstrap/Nav';
import Navbar from 'react-bootstrap/Navbar';
import NavDropdown from 'react-bootstrap/NavDropdown';
import logo from '../assets/logo.png'
import { useSelector, useDispatch } from 'react-redux';
import { NavLink, useNavigate, Link } from 'react-router';
import { logout } from '../store/authSlice.js'
import { PersonCircle } from 'react-bootstrap-icons';
import { Image } from 'react-bootstrap';
import { hasRole } from '../utils/roles';

function AppNavbar() {

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/")
  };

  return (
  <Navbar expand="lg" className="bg-body-tertiary">
    <Container>
      <Navbar.Brand href="#home">
        <img src={logo} alt="bandmanagement-logo" style={{height:50}}></img>  
      </Navbar.Brand>
      <Navbar.Toggle aria-controls="basic-navbar-nav" />
      <Navbar.Collapse id="basic-navbar-nav">
        
          {user ? (
            <>
            <Nav className="me-auto">
              {hasRole(user,"ADMIN") && (<>
                <Nav.Link as={NavLink} to="/admin/users">Utenti</Nav.Link>
                <Nav.Link as={NavLink} to="/admin/instruments">Strumenti</Nav.Link>
              </>)}
              { hasRole(user, "DIRECTOR") &&
              <NavDropdown title="Pezzi" id="basic-nav-dropdown1">
                <NavDropdown.Item as={Link} to="/pieces">Elenco Pezzi</NavDropdown.Item>
                <NavDropdown.Item as={Link} to="/pieces/new">Nuovo Pezzo</NavDropdown.Item>
              </NavDropdown>
              }
              <NavDropdown title="Eventi" id="basic-nav-dropdown1">
                <NavDropdown.Item as={Link} to="/events">Prossimi Eventi</NavDropdown.Item>
                { hasRole(user,"DIRECTOR") &&
                  <NavDropdown.Item as={Link} to="/events/new">Nuovo Evento</NavDropdown.Item>
                }
              </NavDropdown>
            </Nav>
            <Nav className="ms-auto">
              <NavDropdown title={
                <>
                  {user.avatarUrl ? (
                    <Image
                      src={user.avatarUrl}
                      roundedCircle
                      width={32}
                      height={32}
                      style={{ objectFit: 'cover' }}
                      className="me-2"
                      alt=""
                    />
                  ) : (
                    <PersonCircle size={32} className="me-2" />
                  )}
                </>
              } id="profile-dropdown">
                <NavDropdown.Item as={Link} to ="/me">Profilo</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>Logout</NavDropdown.Item>
              </NavDropdown>
            </Nav>
            </>) : 
            (<>
              <Nav className="ms-auto">
                <Nav.Link as={NavLink} to="/login">Accedi</Nav.Link>
              </Nav>
            </>)}
      </Navbar.Collapse>
    </Container>
  </Navbar>
  );
}

export default AppNavbar;