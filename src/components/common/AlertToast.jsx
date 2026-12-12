import {Toast, ToastContainer } from 'react-bootstrap';

function AlertToast({ bg, closeToast, message }) {

  return (<ToastContainer position="top-end" className="p-3" containerPosition="fixed">
        <Toast bg={bg} delay={5000} show onClose={closeToast} autohide>
          <Toast.Body className="text-white">{message}</Toast.Body>
        </Toast>
      </ToastContainer>);
}

export default AlertToast;