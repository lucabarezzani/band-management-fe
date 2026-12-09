import { Navigate } from "react-router";

function Unauthorized () {
    return <h1>NON SEI AUTORIZZATO. Ritorna alla <Navigate to="/">Home</Navigate></h1>
}

export default Unauthorized