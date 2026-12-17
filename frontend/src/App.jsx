import './App.css'
import { Route, Routes, useMatch } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/home/HomePage'
import MovieDetails from './pages/MovieDetails';
import TvDetails from './pages/TvDetails';
import WatchPage from './pages/WatchPage';
import PeopleDetails from './pages/PeopleDetails';
import MyListPage from './pages/MyListPage';
import FranchisePage from './pages/FranchisePage';
import NetworksPage from './pages/NetworksPage';
import ServerCatalogPage from './pages/ServerCatalogPage';
import SearchPage from './pages/home/discover/search';

import { Toaster } from 'react-hot-toast';

function App() {
  const isWatching = useMatch('/watch/:type/:id');
  return (
    <>
      {!isWatching && <Navbar />}
      <Routes>
        <Route path='/' element={<HomePage />} />
        <Route path="/tv/:id" element={<TvDetails />} />
        <Route path="/movie/:id" element={<MovieDetails />} />
        <Route path="/watch/:type/:id" element={<WatchPage />} />
        <Route path="/person/:id" element={<PeopleDetails />} />
        <Route path="/mylist" element={<MyListPage />} />
        <Route path="/franchises" element={<FranchisePage />} />
        <Route path="/franchises/:slug" element={<FranchisePage />} />
        <Route path="/networks" element={<NetworksPage />} />
        <Route path="/servers" element={<ServerCatalogPage />} />
      </Routes>
      <SearchPage />
      <Toaster 
        toastOptions={{
          style: {
            background: 'rgba(11, 13, 16, 0.98)',
            color: '#f6f7fb',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            fontFamily: 'var(--app-font)',
            fontSize: '14px',
            fontWeight: '500',
            borderRadius: '16px',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.05)',
            padding: '12px 18px',
          },
          success: {
            iconTheme: {
              primary: '#ffffff',
              secondary: '#0b0d10',
            },
          },
          error: {
            iconTheme: {
              primary: '#ffffff',
              secondary: '#0b0d10',
            },
          },
        }}
      />
    </>

  );
}

export default App;
