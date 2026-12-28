import { Link } from "react-router-dom";
import "./Navbar.css";

function Navbar({ title }) {
    return (
        <header className="navbar">
            <Link to="/" className="navbar-emblem">
            <img 
                src="/ACWHP_LOGO_Static.png"
                alt=""
                aria-hidden="true"
                className="navbar-icon"
            />
            </Link>
                        <span className="navbar-title">{title}</span>


            <nav className="navbar-links" aria-label="Site navigation">
                <Link to="/" className="navbar-link">HOME</Link>
                {title === 'Zine' ? (
                    <Link to="/merch" className="navbar-link">MERCH</Link>
                ) : (
                    <Link to="/zine" className="navbar-link">ZINE</Link>
                )}
            </nav>
        </header>
    );
}

export default Navbar;