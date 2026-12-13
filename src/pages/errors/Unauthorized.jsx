import ErrorPage from "../../components/ErrorPage";

function Unauthorized () {
    
    return <ErrorPage message="Non sei autorizzato a vedere questa pagina." />
}

export default Unauthorized;