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
              <Nav.Link href="#home">Home</Nav.Link><Nav.Link href="#link">Link</Nav.Link><NavDropdown title="Dropdown" id="basic-nav-dropdown1">
                <NavDropdown.Item href="#action/3.1">Action</NavDropdown.Item>
                <NavDropdown.Item href="#action/3.2">
                  Another action
                </NavDropdown.Item>
                <NavDropdown.Item href="#action/3.3">Something</NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item href="#action/3.4">
                  Separated link
                </NavDropdown.Item>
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