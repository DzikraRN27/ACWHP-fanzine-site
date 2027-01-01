import Navbar from '../components/Navbar';
import './Merch.css';

const SOCIAL_ICONS = {
    twitter: '/merch/icons/twitter.png',
    bluesky: '/merch/icons/bluesky.webp',
    tumblr: '/merch/icons/tumblr.png',
    instagram: '/merch/icons/instagram.png',
    website: '/merch/icons/www.png',
    ao3: '/merch/icons/ao3.png',
};

const MERCH_ITEMS = [
    {
        id: 1,
        type: 'Paper Doll',
        artists: [
            {
                name: 'DonDad',
                socials: [
                    { platform: 'bluesky', label: 'dondadarts'},
                    { platform: 'tumblr', label: 'donaldtheduckdad'}
                ],
            },
        ],
        image: '/merch/merchmedia/paperdoll_dondad.webp',
        downloadFile: '/merch/downloadables/dondad-merch.zip',
        downloadName: 'DonDad ACWHP Merch.zip'
    },
    {
        id: 2,
        type: 'Lockscreen + Homescreen + Icons',
        artists: [
            {
                name: 'Moni',
                socials: [
                    { platform: 'tumblr', label: 'monicracar'},
                    { platform: 'instagram', label: 'monicracar'},
                    { platform: 'twitter', label: 'monicracar'}
                ],
            },
            {
                name: 'Monster-Kind',
                socials: [
                    { platform: 'twitter', label: 'Monster_kinds'},
                    { platform: 'tumblr', label: 'monster-kind'},
                ],
            },
        ],
        image: '/merch/merchmedia/moni_monster-kind.webp',
        downloadFile: '/merch/downloadables/moni-monster-kind-merch.zip',
        downloadName: 'Moni + Monster-Kind ACWHP Merch.zip'
    },
    {
        id: 3,
        type: 'Wallpaper',
        artists: [
            {
                name: 'Professional_D',
                socials: [
                    { platform: 'tumblr', label: 'professional-D'},
                    { platform: 'instagram', label: 'Im_going_to_fucking_lose_it'},
                    { platform: 'bluesky', label: 'professional-d'}
                ],
            },
        ],
        image: '/merch/merchmedia/ProfessionalD.webp',
        downloadFile: '/merch/downloadables/professionald-merch.zip',
        downloadName: 'Professional_D ACWHP Merch.zip'
    },
    {
        id: 4,
        type: 'Coloring Page + Stamp',
        artists: [
            {
                name: 'Moni',
                socials: [
                    { platform: 'tumblr', label: 'monicracar'},
                    { platform: 'instagram', label: 'monicracar'},
                    { platform: 'twitter', label: 'monicracar'}
                ],
            },
        ],
        image: '/merch/merchmedia/moni.gif',
        downloadFile: '/merch/downloadables/moni-merch.zip',
        downloadName: 'Moni ACWHP Merch.zip'
    },
    {
        id: 5,
        type: 'Bookmarks + Stamps',
        artists: [
            {
                name: 'Draaug',
                socials: [
                    { platform: 'tumblr', label: 'draaug'},
                    { platform: 'website', label: 'atrickofthelight.neocities.org'}
                ],
            },
        ],
        image: '/merch/merchmedia/draaug.gif',
        downloadFile: '/merch/downloadables/draaug-merch.zip',
        downloadName: 'Draaug ACWHP Merch.zip'
    },
    {
        id: 6,
        type: 'Wallpaper + Paper Cage',
        artists: [
            {
                name: 'Attila',
                socials: [
                    { platform: 'tumblr', label: 'mirroredgiraffe'},
                    { platform: 'instagram', label: 'mirroredgiraffe'},
                    { platform: 'ao3', label: 'mirroredgiraffe'}
                ],
            },
        ],
        image: '/merch/merchmedia/attila.webp',
        downloadFile: '/merch/downloadables/attila-merch.zip',
        downloadName: 'Attila ACWHP Merch.zip'
    }
];

function Merch() {
    return (
        <div className="merch-page">
            <Navbar title="Merch" />

            <main className="merch-content">
                <div className="merch-grid">
                    {MERCH_ITEMS.map((item) => {
                        const artistNames = item.artists.map((artist) => artist.name).join(' + ');

                        return (
                            <article key={item.id} className="merch-card">
                                <img 
                                    src={item.image}
                                    alt={`${item.type} by ${artistNames}`}
                                    className="merch-card__image"
                                    loading="lazy"
                                />

                                <h2 className="merch-card__artist">{artistNames}</h2>
                                <p className="merch-card__type">{item.type}</p>

                                <div className="merch-card__socials-grid">
                                    {item.artists.map((artist) => (
                                        <div key={artist.name} className="merch-card__artist-col">
                                           

                                            <ul className="merch-card__socials">
                                                {artist.socials.map((social) => {
                                                    const iconSrc = SOCIAL_ICONS[social.platform];
                                                    
                                                    return (
                                                        <li key={`${artist.name}-${social.platform}-${social.label}`}>
                                                            <span className="merch-card__social-text">
                                                                {iconSrc && (
                                                                    <img 
                                                                        src={iconSrc}
                                                                        alt=""
                                                                        aria-hidden="true"
                                                                        className="merch-card__social-icon"
                                                                    />
                                                                )}
                                                                <span>{social.label}</span>
                                                            </span>
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    ))}
                                </div>

                                <a 
                                    href={item.downloadFile}
                                    download={item.downloadName}
                                    className="merch-card__download"
                                >
                                        <img 
                                            src="/DownloadButton.png"
                                            alt=""
                                            aria-hidden="true"
                                            className="merch-card__download-icon"
                                        />
                                    <span>Download</span>
                                </a>
                            </article>
                        )
                    })}
                </div>
            </main>

            <footer className="merch-footer">
                <h1 className="merch-music">ACWHP Background Music</h1>
                 <img 
                                    src="/merch/merchmedia/outerlet.webp"
                                    alt=""
                                    className="merch-bgm__image"
                                    loading="lazy"
                                />
                <h2 className="music-title">Piano That May Not Be Played That Well</h2>
                <div className="music-credits">
                    <p>Composed by Toby Fox</p>
                    <p>Arranged by Outerlet</p>
                    
                    <span className="merch-bgm__social-text">                                           
                        <img 
                            src="/merch/icons/twitter.png"
                            alt=""
                            aria-hidden="true"
                            className="merch-bgm__social-icon"
                        />
                        <span>Outerlet_</span>
                    </span>
                    <span className="merch-bgm__social-text">                                           
                        <img 
                            src="/merch/icons/youtube.webp"
                            alt=""
                            aria-hidden="true"
                            className="merch-bgm__social-icon"
                        />
                        <span>Outerlet</span>
                    </span>
                </div>
                    <a 
                                    href="/merch/downloadables/outerlet-music.zip"
                                    download="Outerlet PTMNBPTW.zip"
                                    className="merch-card__download"
                                >
                                        <img 
                                            src="/DownloadButton.png"
                                            alt=""
                                            aria-hidden="true"
                                            className="merch-card__download-icon"
                                        />
                                    <span>Download</span>
                                </a>

            </footer>
        </div>
    );
}

export default Merch;