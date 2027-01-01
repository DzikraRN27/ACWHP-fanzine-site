import { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';
import Navbar from '../components/Navbar';
import './Zine.css';

const PAGE_CANVAS_BG = '#000000';
const A4_RATIO = 1 / 1.4142;

pdfjs.GlobalWorkerOptions.workerSrc = new URL(
    'pdfjs-dist/build/pdf.worker.min.mjs',
    import.meta.url
).toString();

function getPrevPage(current, total) {
    if (current <= 1) return 1;

    if (total && current === total) {
        return total % 2 === 1
        ? Math.max(1, total - 1)
        : Math.max(1, total - 2);
    }

    return Math.max(1, current - 2);
}

function getNextPage(current, total) {
    if (!total || current >= total) return current;
    if (current === 1) return Math.min(2, total);

    const next = current + 2;
    return next >= total ? total : next;
}

function normalizeTargetPage(target, total) {
    if (!total) return 1;
    const clamped = Math.min(total, Math.max(1, target));
    if (clamped === 1 || clamped === total) return clamped;

    return clamped % 2 === 1 ? clamped - 1 : clamped;
}

function PageIndicator({
    pageLabel,
    numPages,
    isEditing,
    pageInput,
    onStartEdit,
    onInputChange,
    onCommit,
    onCancel,
    className = '',
}) {
    if (!isEditing) {
    return (
      <span
        className={`zine-page-indicator ${className}`.trim()}
        onClick={onStartEdit}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onStartEdit();
          }
        }}
        title="Click to jump to a page"
      >
        Page {pageLabel} of {numPages ?? '…'}
      </span>
    );
  }

  return (
    <span
      className={`zine-page-indicator zine-page-indicator--editing ${className}`.trim()}
    >
      Page{' '}
      <input
        type="number"
        className="zine-page-input"
        value={pageInput}
        onChange={(e) => onInputChange(e.target.value)}
        onFocus={(e) => e.target.select()}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onCommit();
          } else if (e.key === 'Escape') {
            e.preventDefault();
            onCancel();
          }
        }}
        onBlur={onCommit}
        min={1}
        max={numPages ?? 1}
        autoFocus
      />{' '}
      of {numPages ?? '…'}
    </span>
  );
}

function canUseFullscreen(){
    return Boolean(
        document.fullscreenEnabled ||
        document.webkitFullscreenEnabled ||
        document.mozFullscreenEnabled ||
        document.msFullscreenEnabled
    );
}

function PreloadPages({ pageNumber, numPages, viewerHeight }) {
    if(!numPages) return null;

    const next = getNextPage(pageNumber, numPages);
    const prev = getPrevPage(pageNumber, numPages);
    const pagesToPreload = [next, prev].filter(
        (p, i, arr) => 
            p !== pageNumber &&
        p !== next + 1 && 
        arr.indexOf(p) === i
    );

    const nextSpreadRight = (() => {
        if (!numPages || next === 1 || next === numPages) return null;
        return next + 1 < numPages ? next + 1 : null;
    })();

    const allPreload = [...new Set([...pagesToPreload, nextSpreadRight])].filter(Boolean);

    return (
        <>
        {allPreload.map((p) => (
            <div 
                key={p}
                className="zine-preload-spread"
                aria-hidden="true"
            >
                <Page 
                    pageNumber={p}
                    height={viewerHeight}
                    renderAnnotationLayer={false}
                    renderTextLayer={false}
                />

            </div>
        ))}
        </>
    )
}

function Zine() {
    const [numPages, setNumPages] = useState(null);
    const [pageNumber, setPageNumber] = useState(1);
    const [viewerHeight, setViewerHeight] = useState(600);
    const [isExpanded, setIsExpanded] = useState(false);
    const viewerRef = useRef(null);
    const [isEditingPage, setIsEditingPage] = useState(false);
    const [pageInput, setPageInput] = useState('');
    const isFrontCover = pageNumber === 1;
    const isBackCover = numPages !== null && pageNumber === numPages;
    const [supportsFullscreen] = useState(canUseFullscreen);
    const [displayedLeft, setDisplayedLeft] = useState(1);
    const [displayedRight, setDisplayedRight] = useState(null);
    const targetLeft = pageNumber;

    const rightPage = 
        numPages !== null &&
        !isFrontCover &&
        !isBackCover && 
        pageNumber + 1 < numPages
            ? pageNumber + 1
            : null;

    const pageLabel = rightPage ? `${pageNumber}-${rightPage}` : `${pageNumber}`;

    const targetRight = rightPage;

    const isSwapping = targetLeft !== displayedLeft || targetRight !== displayedRight;

    useEffect(() => {

        function updateHeight() {
            const narrow = window.innerWidth <= 768;
            const verticalOffset = narrow 
                ? isExpanded
                    ? 170
                    : 290
                : isExpanded
                    ? 100
                    : 210;

            const availableHeight = Math.max(
                160,
                window.innerHeight - verticalOffset
            );

            const viewerWidth = viewerRef.current
                ? viewerRef.current.clientWidth 
                : window.innerWidth;    

            const horizontalPadding = narrow ? 24 : 190;
            const usableWidth = Math.max(160, viewerWidth - horizontalPadding);

            const pagesInSpread = rightPage ? 2 : 1;;
            const widthLimitedHeight = usableWidth / (pagesInSpread * A4_RATIO);

            const targetHeight = Math.min(availableHeight, widthLimitedHeight);

            setViewerHeight(Math.max(140, Math.floor(targetHeight)));
        }

        updateHeight();

        window.addEventListener('resize', updateHeight);
        document.addEventListener('fullscreenchange', updateHeight);

        return () => {
            window.removeEventListener('resize', updateHeight);
            document.removeEventListener('fullscreenchange', updateHeight);
        }
    }, [isExpanded, rightPage]);

    function openExpanded() {
        if (!supportsFullscreen) return;

        setIsEditingPage(false);
        setIsExpanded(true);

        const el = viewerRef.current;
        if (!el) return;

        const request = el.requestFullscreen || el.webkitRequestFullscreen;
        if (request) {
            try {
                const result = request.call(el);
                if(result && typeof result.catch === 'function') {
                    result.catch(() => null);
                }
            } catch {
                return;
            }
        }
    }

    function closeExpanded() {
        setIsEditingPage(false);
        setIsExpanded(false);

        const exit = document.exitFullscreen || document.webkitExitFullscreen;
        const fsElement =
            document.fullscreenElement || document.webkitFullscreenElement;

    if (fsElement && exit) {
      try {
        const result = exit.call(document);
        if (result && typeof result.catch === 'function') {
          result.catch(() => null);
        }
      } catch {
        return; 
      }
    }
    }

    useEffect(() => {
    function handleFullscreenChange() {
        const fsElement =
            document.fullscreenElement || document.webkitFullscreenElement;
        if (!fsElement) {
            setIsExpanded(false);
        }
    }

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
    };
  }, []);

    useEffect(() => {
        if (!isExpanded) return;

        function handleKeyDown(e) {
            if(e.key === 'Escape') closeExpanded();
            if(e.key === 'ArrowLeft') {
                setIsEditingPage(false);
                setPageNumber((p) => getPrevPage(p, numPages));
            }
            if(e.key === 'ArrowRight') {
                setIsEditingPage(false);
                setPageNumber((p) => getNextPage(p, numPages));
            }
        }

        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', handleKeyDown);

        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isExpanded, numPages])

    function onDocumentLoadSuccess({ numPages }) {
        setNumPages(numPages);
    }

    function handlePageRenderSuccess() {
        setDisplayedLeft(targetLeft);
        setDisplayedRight(targetRight);
    }

    function startEditingPage() {
        if (!numPages) return;
        setPageInput(String(pageNumber));
        setIsEditingPage(true);
    }

    function cancelEditingPage() {
        setIsEditingPage(false);
    }

    function commitPageInput() {
        const parsed = parseInt(pageInput, 10);
            if (!Number.isNaN(parsed) && numPages) {
                const clamped = Math.min(numPages, Math.max(1, parsed));
                const target = normalizeTargetPage(clamped, numPages);
            setPageNumber(target);
            }
        setIsEditingPage(false);
    }

    function stepPage(direction) {
        setIsEditingPage(false);
        setPageNumber((p) =>
        direction === 'prev' ? getPrevPage(p, numPages) : getNextPage(p, numPages));
  }

    return (
        <div className="zine-page">
            <Navbar title="Zine" />

            <main className="zine-content">
                <div 
                ref={viewerRef}
                className={`zine-viewer${isExpanded ? ' is-expanded' : ''}`}
                >
                    {isExpanded && (
                        <button 
                        type="button"
                        className="zine-overlay-close"
                        onClick={closeExpanded}
                        >
                           ✕ CLOSE 
                        </button>
                    )}

                    <button
                        type="button"
                        className="zine-side-btn"
                        onClick={() => stepPage('prev')}
                        disabled={pageNumber <= 1}
                        aria-label="previous page"
                    >
                        &#8249;
                    </button>

                    <div className="zine-page-frame">
                        <Document
                            file="/acwhp_digital_singles_small.pdf"
                            onLoadSuccess={onDocumentLoadSuccess}
                        loading={<p className="zine-loading">Loading zine…</p>}
                        >
                            <div className="zine-displayed-spread">
                                 <Page
                                pageNumber={pageNumber}
                                height={viewerHeight}
                                canvasBackground={PAGE_CANVAS_BG}
                                className="zine-pdf-page"
                            />
                            {rightPage && (
                                <Page
                                    pageNumber={rightPage}
                                    height={viewerHeight}
                                    canvasBackground={PAGE_CANVAS_BG}
                                    className="zine-pdf-page"
                                />
                            )}
                            </div>

                            {isSwapping && (
                                <div className="zine-preload-spread">
                                    <Page 
                                        pageNumber={targetLeft}
                                        height={viewerHeight}
                                        canvasBackground={PAGE_CANVAS_BG}
                                        className="zine-pdf-page"
                                        onRenderSuccess={handlePageRenderSuccess}
                                    />
                                    {targetRight && (
                                        <Page 
                                            pageNumber={targetRight}
                                            height={viewerHeight}
                                            canvasBackground={PAGE_CANVAS_BG}
                                            className="zine-pdf-page"
                                        />
                                    )}
                                    
                                </div>
                            )}

                            <PreloadPages 
                                pageNumber={pageNumber}
                                numPages={numPages}
                                canvasBackground={PAGE_CANVAS_BG}
                                viewerHeight={viewerHeight}
                            />
                           
                        </Document>
                    </div>

                    <button
                        type="button"
                        className="zine-side-btn"
                        onClick={() => stepPage('next')}
                        disabled={numPages !== null && pageNumber >= numPages}
                        aria-label="Next page"
                    >
                        &#8250;
                    </button>

                    {isExpanded && (
                            <PageIndicator 
                                pageLabel={pageLabel}
                                numPages={numPages}
                                isEditing={isEditingPage}
                                pageInput={pageInput}
                                onStartEdit={startEditingPage}
                                onInputChange={setPageInput}
                                onCommit={commitPageInput}
                                onCancel={cancelEditingPage}
                                className="zine-overlay-indicator"
                            />                                
                    )}
                </div>

                    {!isExpanded && (
                            <PageIndicator 
                                pageLabel={pageLabel}
                                numPages={numPages}
                                isEditing={isEditingPage}
                                pageInput={pageInput}
                                onStartEdit={startEditingPage}
                                onInputChange={setPageInput}
                                onCommit={commitPageInput}
                                onCancel={cancelEditingPage}
                            />                                               
                    )}

                {!isExpanded && (<div className="zine-actions">
                    {supportsFullscreen && (
                        <button 
                        type="button"
                        className="zine-expand-btn"
                        onClick={openExpanded}
                    >
                        EXPAND VIEW
                    </button>
                    )}
        
                <a 
                href="ACWHP_digital_zines.zip"
                download="ACWHP_digital_zine.zip"
                className="zine-download-btn"
                >
                    Download Zine (ZIP)
                </a>
                </div>
                )}
            </main>
        </div>
    );
}

export default Zine;