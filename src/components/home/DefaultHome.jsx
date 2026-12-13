import mainimage from '../../assets/mainimage.png'
import { Image } from 'react-bootstrap'

function DefaultHome() {
  
  return (<>
    <center>
      <Image src={mainimage} width={1000} height={500} style={{ objectFit: 'cover' }} alt="Avatar" />
      <h1>Ciao! Benvenuto in Band Management</h1>
      <h2>Accedi o registrati utilizzando il bottone "Accedi" in alto a destra!</h2>
    </center>
  </>);
}

export default DefaultHome;