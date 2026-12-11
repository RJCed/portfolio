import { useEffect, useRef, useState } from 'react';
import type { ObserverLocation } from '../../astronomy/types';
import {
  KNOWN_LOCATIONS,
  requestBrowserLocation,
  type GeolocationOutcome,
} from '../../astronomy/services/observer';

interface ObserverDialogProps {
  open: boolean;
  observer: ObserverLocation;
  onSelect: (observer: ObserverLocation) => void;
  onClose: () => void;
}

/**
 * Location chooser built on the native <dialog> element, which supplies the
 * focus trap, Escape handling and inert background for free. Geolocation is only
 * requested from the explicit button below, with the reason stated first.
 */
export function ObserverDialog({ open, observer, onSelect, onClose }: ObserverDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [pending, setPending] = useState(false);
  const [outcome, setOutcome] = useState<GeolocationOutcome | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const handleClose = () => onClose();
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onClose]);

  const useBrowserLocation = async () => {
    setPending(true);
    setOutcome(null);
    const result = await requestBrowserLocation();
    setPending(false);
    setOutcome(result);
    if (result.status === 'success') {
      onSelect(result.location);
      onClose();
    }
  };

  return (
    <dialog ref={dialogRef} className="dialog" aria-labelledby="observer-dialog-title">
      <header className="dialog__header">
        <div>
          <p className="eyebrow">Observing location</p>
          <h2 id="observer-dialog-title">Where are you watching from?</h2>
        </div>
        <button
          type="button"
          className="icon-button"
          onClick={onClose}
          aria-label="Close location chooser"
        >
          <span aria-hidden="true">×</span>
        </button>
      </header>

      <p className="dialog__body">
        The sky depends on latitude and longitude. Choosing a place changes the view; it is not sent
        anywhere. The site stores no coordinates and has no backend.
      </p>

      <div className="dialog__actions">
        <button
          type="button"
          className="button button--primary"
          onClick={useBrowserLocation}
          disabled={pending}
          aria-describedby="geolocation-status"
        >
          {pending ? 'Requesting location…' : 'Use my location'}
        </button>
        <p id="geolocation-status" className="dialog__status" role="status">
          {outcome
            ? outcome.status === 'success'
              ? `Using ${outcome.location.label}.`
              : outcome.message
            : 'Your browser will ask for permission. You can decline and pick a place below.'}
        </p>
      </div>

      <fieldset className="dialog__places">
        <legend>Or choose a place</legend>
        <div className="dialog__grid">
          {KNOWN_LOCATIONS.map((location) => (
            <button
              key={location.id}
              type="button"
              className="button button--ghost"
              aria-pressed={
                observer.source !== 'default' &&
                observer.label === location.label &&
                observer.latitude === location.latitude
              }
              onClick={() => {
                onSelect(location);
                onClose();
              }}
            >
              {location.label}
              <span className="button__meta">{location.timeZone}</span>
            </button>
          ))}
        </div>
      </fieldset>
    </dialog>
  );
}
