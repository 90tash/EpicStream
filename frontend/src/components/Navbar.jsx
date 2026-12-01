import { useEffect, useState } from 'react';
import './navbar.css';
import { Link, NavLink, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { Search, Bookmark, House, Layers, Tv } from 'lucide-react';

const Navbar = () => {
    const location = useLocation();
    const isBrowsePage = ['/networks', '/mylist', '/franchises', '/franchises/:slug']
        .some((path) => matchPath(path, location.pathname));
    const isPeoplePage = matchPath('/person/:id', location.pathname);
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const [isCompact, setIsCompact] = useState(() => window.scrollY > 48);

    useEffect(() => {
        const updateSize = () => setIsCompact(window.scrollY > 48);
        window.addEventListener('scroll', updateSize, { passive: true });
        updateSize();
        return () => window.removeEventListener('scroll', updateSize);
    }, []);

    const handleSearchClick = () => {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.set('search', 'true');
        navigate({ pathname: location.pathname, search: nextParams.toString() }, { state: location.state });
    };

    return (
        <header className={`header${isBrowsePage ? ' header-browse' : ''}${isPeoplePage ? ' header-people' : ''}${isCompact ? ' header-compact' : ''}`}>
            <Link to="/" className="brand-link" aria-label="EpicStream home">
                <img src="/icon.png" alt="" width="48" height="48" />
            </Link>
            <nav className="navbar-actions" aria-label="Main navigation">
                <NavLink to="/" end className="navbar-action navbar-tab" aria-label="Home">
                    <House aria-hidden="true" />
                    <span>Home</span>
                </NavLink>
                <NavLink to="/mylist" className="navbar-action navbar-tab navbar-list" aria-label="My List" title="My List">
                    <Bookmark aria-hidden="true" />
                    <span>My List</span>
                </NavLink>
                <span className="navbar-divider" aria-hidden="true" />
                <button type="button" className="navbar-action" onClick={handleSearchClick} aria-label="Search" title="Search">
                    <Search aria-hidden="true" />
                </button>
                <NavLink to="/franchises" className="navbar-action" aria-label="Franchises" title="Franchises">
                    <Layers aria-hidden="true" />
                </NavLink>
                <NavLink to="/networks" className="navbar-action" aria-label="Browse by Network" title="Browse by Network">
                    <Tv aria-hidden="true" />
                </NavLink>
            </nav>
        </header>
    );
};

export default Navbar;
