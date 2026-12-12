import { Modal } from 'react-bootstrap'

function ConfirmModal({ show = true, onHide, closeButton = true, title, message, buttons}) {

  return (
    <>
      <Modal show={show} onHide={onHide} centered>
        <Modal.Header closeButton={closeButton}>
          <Modal.Title>{title}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {message}
        </Modal.Body>
        <Modal.Footer> 
          { buttons }
        </Modal.Footer>
      </Modal>
    </>
  );
}

export default ConfirmModal;