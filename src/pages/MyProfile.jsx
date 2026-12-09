import { useDispatch, useSelector } from 'react-redux';
import { Tab, Nav, Row, Col, Card } from 'react-bootstrap';
import UpdateUserDataForm from '../components/UpdateUserDataForm';
import ChangePasswordForm from '../components/ChangePasswordForm';
import UpdateMyAvatarForm from '../components/UpdateMyAvatarForm';
import { updateMyProfile } from '../api/users';
import { userUpdated } from '../store/authSlice';

function MyProfile() {

  const dispatch = useDispatch();
  const user = useSelector((state) => state.auth.user);

  const handleSaveProfile = async (data) => {
      const updated = await updateMyProfile(data);
      dispatch(userUpdated(updated));
  };
  
  return (
    <div className="py-4">
      <h2 className="mb-4">Il mio profilo</h2>
      <Tab.Container defaultActiveKey="data" unmountOnExit>
        <Row>
          <Col md={3} className="mb-3">
            <Nav variant="pills" className="flex-column">
              <Nav.Item>
                <Nav.Link eventKey="data">Dati personali</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="password">Password</Nav.Link>
              </Nav.Item>
              <Nav.Item>
                <Nav.Link eventKey="avatar">Immagine profilo</Nav.Link>
              </Nav.Item>
            </Nav>
          </Col>

          <Col md={9}>
            <Tab.Content>
              <Tab.Pane eventKey="data">
                <Card className="shadow-sm">
                  <Card.Body>
                    <Card.Title>Dati personali</Card.Title>
                    <UpdateUserDataForm user={user} onSave={handleSaveProfile} />
                  </Card.Body>
                </Card>
              </Tab.Pane>

              <Tab.Pane eventKey="password">
                <Card className="shadow-sm">
                  <Card.Body>
                    <Card.Title>Cambia password</Card.Title>
                    <ChangePasswordForm />
                  </Card.Body>
                </Card>
              </Tab.Pane>

              <Tab.Pane eventKey="avatar">
                <Card className="shadow-sm">
                  <Card.Body>
                    <Card.Title>Immagine profilo</Card.Title>
                    <UpdateMyAvatarForm />
                  </Card.Body>
                </Card>
              </Tab.Pane>
            </Tab.Content>
          </Col>
        </Row>
      </Tab.Container>
    </div>
  );
}

export default MyProfile;