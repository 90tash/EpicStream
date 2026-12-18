import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './navbar.css';
import { Link, NavLink, matchPath, useLocation, useNavigate } from 'react-router-dom';
import { HouseIcon as House } from '@phosphor-icons/react/dist/csr/House';
import { ListBulletsIcon as List } from '@phosphor-icons/react/dist/csr/ListBullets';
import { MagnifyingGlassIcon as Search } from '@phosphor-icons/react/dist/csr/MagnifyingGlass';
import { StackIcon as Stack } from '@phosphor-icons/react/dist/csr/Stack';
import { TelevisionSimpleIcon as Tv } from '@phosphor-icons/react/dist/csr/TelevisionSimple';

const Navbar = () => {
    const location = useLocation();
    const isBrowsePage = ['/networks', '/mylist', '/franchises', '/franchises/:slug', '/servers']
        .some((path) => matchPath(path, location.pathname));
    const isPeoplePage = matchPath('/person/:id', location.pathname);
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const [isCompact, setIsCompact] = useState(() => window.scrollY > 48);
    const navRef = useRef(null);

    useLayoutEffect(() => {
        const nav = navRef.current;
        const activeLink = nav.querySelector('[aria-current="page"]');
        if (!activeLink) return;

        const alignHighlight = () => {
            nav.style.setProperty('--navbar-highlight-x', `${activeLink.offsetLeft}px`);
            nav.style.setProperty('--navbar-highlight-width', `${activeLink.offsetWidth}px`);
        };

        alignHighlight();
        const observer = new ResizeObserver(alignHighlight);
        observer.observe(nav);
        observer.observe(activeLink, { box: 'border-box' });
        return () => observer.disconnect();
    }, [location.pathname]);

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
            <nav ref={navRef} className="navbar-actions" aria-label="Main navigation">
                <NavLink to="/" end className="navbar-action navbar-tab" aria-label="Home" title="Home">
                    <House size={20} aria-hidden="true" />
                    <span>Home</span>
                </NavLink>
                <NavLink to="/mylist" className="navbar-action navbar-tab" aria-label="My List" title="My List">
                    <List size={20} aria-hidden="true" />
                    <span>My List</span>
                </NavLink>
                <span className="navbar-divider" aria-hidden="true" />
                <button type="button" className="navbar-action" onClick={handleSearchClick} aria-label="Search" title="Search">
                    <Search size={20} aria-hidden="true" />
                </button>
                <NavLink to="/franchises" className="navbar-action" aria-label="Franchises" title="Franchises">
                    <Stack size={20} aria-hidden="true" />
                </NavLink>
                <NavLink to="/networks" className="navbar-action" aria-label="Browse by Network" title="Browse by Network">
                    <Tv size={20} aria-hidden="true" />
                </NavLink>
            </nav>
        </header>
    );
};

export default Navbar;
