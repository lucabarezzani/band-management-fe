import { Link } from "react-router";
import mainimage from '../assets/mainimage.png'
import { Image } from 'react-bootstrap'

function ErrorPage ({ message }) {
    return (<>
    <div className='text-center mt-4'>
      <Image src={mainimage} fluid style={{ objectFit: 'contain', maxWidth: 1000, width:'100%', maxHeight: '50vh' }} alt="Logo" />
      <h1>{message}</h1>
      <h2>Ritorna alla <Link to="/">Home</Link></h2>
    </div>
  </>);
}

export default ErrorPage;