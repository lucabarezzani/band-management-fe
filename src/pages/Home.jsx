import { useSelector } from 'react-redux';
import MusicianHome from '../components/home/MusicianHome';
import DirectorHome from '../components/home/DirectorHome';
import AdminHome from '../components/home/AdminHome';
import DefaultHome from '../components/home/DefaultHome';

const HOMES = { ADMIN: AdminHome, DIRECTOR: DirectorHome, MUSICIAN: MusicianHome };

function Home() {
  const user = useSelector((state) => state.auth.user);
  const RoleHome = HOMES[user?.role] ?? DefaultHome;

  return (
    <>
      <h2 className="mb-3">{user ? `Ciao, ${user?.firstName}`: ''}</h2>
        <RoleHome />
    </>
  );
}

export default Home;