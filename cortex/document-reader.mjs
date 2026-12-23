import * as pdfjs from './vendor/pdfjs/pdf.min.mjs';

globalThis.pdfjsLib = pdfjs;
const { EventBus, LinkTarget, PDFLinkService, PDFViewer } = await import('./vendor/pdfjs/pdf_viewer.mjs');
const assetUrl = (path) => new URL('./vendor/pdfjs/' + path, import.meta.url).href;
pdfjs.GlobalWorkerOptions.workerSrc = assetUrl('pdf.worker.min.mjs');

export async function openDocument(url) {
  const container = document.getElementById('scroll-view');
  const controls = document.getElementById('zoom-controls');
  const status = document.getElementById('document-status');
  const eventBus = new EventBus();
  const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK });
  const loadingTask = pdfjs.getDocument({
    url,
    standardFontDataUrl: assetUrl('standard_fonts/'),
    useWasm: false,
  });
  const lifecycle = new AbortController();

  try {
    const pdf = await loadingTask.promise;
    const firstPage = Promise.withResolvers();
    const viewer = new PDFViewer({
      container,
      eventBus,
      linkService,
      imageResourcesPath: assetUrl('images/'),
      annotationMode: pdfjs.AnnotationMode.ENABLE,
      abortSignal: lifecycle.signal,
    });
    linkService.setViewer(viewer);
    eventBus.on('pagesinit', () => { viewer.currentScaleValue = 'page-width'; });
    eventBus.on('pagerendered', ({ pageNumber, error }) => {
      if (pageNumber === 1) error ? firstPage.reject(error) : firstPage.resolve();
    });
    container.hidden = false;
    viewer.setDocument(pdf);
    linkService.setDocument(pdf, url.href);
    await Promise.all([viewer.firstPagePromise, firstPage.promise]);
    document.getElementById('zoom-out').onclick = () => viewer.decreaseScale();
    document.getElementById('zoom-in').onclick = () => viewer.increaseScale();
    document.getElementById('fit-width').onclick = () => { viewer.currentScaleValue = 'page-width'; };
    controls.hidden = false;
    status.hidden = true;
  } catch (error) {
    container.hidden = true;
    lifecycle.abort();
    await loadingTask.destroy();
    throw error;
  }
}
