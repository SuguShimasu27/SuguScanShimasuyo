import { log } from '../shared/utils/log.js';
import { toastify } from '../shared/feedback/toastify.js';
import { createResult } from '../features/scan-results/create-result.js';
import { triggerScanEffects } from '../features/scan-results/scan-effects.js';
import { getSettings } from '../features/settings/settings-storage.js';

/**
 * Creates a controller for handling barcode detection events from the camera
 * and file scanners.
 *
 * @param {{
 *   cameraScannerEl: HTMLElement,
 *   cameraScannerResultsEl: HTMLElement,
 *   fileScannerEl: HTMLElement,
 *   fileScannerResultsEl: HTMLElement,
 *   historyEl: HTMLElement
 * }} params - Controller dependencies.
 * @returns {Function} A function that removes the controller's event listeners.
 */
export function createBarcodeDetectionController({
  
  cameraScannerEl,
  cameraScannerResultsEl,
  
  copyAllButtonEl,
  fileScannerEl,
  fileScannerResultsEl,
  historyEl

}) {
  async function handleBarcodeDetectSuccess(evt) {
    const { barcodeValue, source } = evt.detail;
    const resultsEl = source === 'camera-scanner' ? cameraScannerResultsEl : fileScannerResultsEl;

    createResult(resultsEl, barcodeValue);

    const [, settings] = await getSettings();
    if (settings?.addToHistory) {
      historyEl.add(barcodeValue);
    }

    triggerScanEffects();
  }

  async function handleBarcodeDetectError(evt) {
    const { error } = evt.detail;

    log.error(error);

    toastify(
      '<strong>No barcode detected</strong><br><small>Please try again with a different image.</small>',
      { variant: 'danger', announce: 'alert', trustDangerousInnerHTML: true }
    );

    triggerScanEffects({ success: false });
  }
  async function handleButtonClick ()  {
    
    const moreResults = cameraScannerResultsEl.querySelectorAll('scan-result');
    const resultsArray = Array.from(moreResults);
    const resultsDetails = resultsArray.map((result) =>{
      const resultID = result.shadowRoot.querySelector('.result__datetime').textContent;
      const resultTime = result.shadowRoot.querySelector('.result__datetime').textContent;

      return `${resultID}-${resultTime}`;
    });
    const combinedResults = resultsDetails.join('\n');
    console.log(combinedResults);
    // moreResults.forEach((moreScan) => {
    //   console.log(moreScan.textContent);
    // });
    // const moreResultsArray = Array.from(moreResults);
    // const mapResults = moreResultsArray.map((moreScan) => {
    //   return moreScan.getAttribute(value)
    // });
    // const combineScan = mapResults.join('\n');
    // console.log(combineScan);
    await navigator.clipboard.writeText(combinedResults);
  }

  cameraScannerEl.addEventListener('barcode-detect-success', handleBarcodeDetectSuccess);
  copyAllButtonEl.addEventListener('click', handleButtonClick);
  fileScannerEl.addEventListener('barcode-detect-success', handleBarcodeDetectSuccess);
  fileScannerEl.addEventListener('barcode-detect-error', handleBarcodeDetectError);

  return function destroyBarcodeDetectionController() {
    cameraScannerEl.removeEventListener('barcode-detect-success', handleBarcodeDetectSuccess);
    fileScannerEl.removeEventListener('barcode-detect-success', handleBarcodeDetectSuccess);
    fileScannerEl.removeEventListener('barcode-detect-error', handleBarcodeDetectError);
  };
}
