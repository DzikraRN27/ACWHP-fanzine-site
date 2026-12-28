import { Link } from 'react-router-dom';
import './Home.css';

function Home() {
    return (
       <div className="home">
        <header className="home-header">
            <h1 className="home-title">A Cage with Human Parts</h1>
            <p className="home-subtitle">An unofficial Deltarune fanzine</p>
        </header>

        <main className="home-main">
            <div className="video-wrapper">
                <iframe src="https://www.youtube.com/embed/s8VPA4Ccgs4"
                title="acwhp intro animation" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media;
                gyroscope; picture-in-picture; web-share"
                allowFullScreen
                />
            </div>

            <nav className="home-nav" aria-label="Main sections">
                <Link to="/merch" className="home-btn">
                <img 
                    src="/ButtonTemplate.png" 
                    alt=""
                    aria-hidden="true"
                    className="home-btn_base" 
                />
                <img 
                    src="/ButtonHoverTemplate.png"
                    alt=""
                    aria-hidden="true"
                    className="home-btn_hover" 
                />
                <span className="home-btn_label">MERCH</span>
                </Link>

                <img src="/acwhp_emblem.gif"
                alt="acwhp logo"
                className="home-emblem"
                />

                <Link to="/zine" className="home-btn">
                <img 
                    src="/ButtonTemplate.png" 
                    alt=""
                    aria-hidden="true"
                    className="home-btn_base" 
                />
                <img 
                    src="/ButtonHoverTemplate.png"
                    alt=""
                    aria-hidden="true"
                    className="home-btn_hover" 
                />
                <span className="home-btn_label">ZINE</span>
                </Link>
            </nav>
        </main>

        <footer className="home-footer">
            <img 
            src="/KrisSword.png"
            alt=""
            aria-hidden="true"
            className="footer_icon"
            />
        </footer>
       </div>
    );
}

export default Home;