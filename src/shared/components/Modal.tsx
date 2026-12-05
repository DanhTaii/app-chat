import { useId, type ReactNode } from "react";
import "./modal.scss";

interface ModalProps {
  isOpen: boolean;
  title: string;
  closeLabel?: string;
  disableClose?: boolean;
  onClose: () => void;
  children: ReactNode;
}

function Modal({isOpen, title, closeLabel = "Close", disableClose = false, onClose, children,}: ModalProps) {
  const titleId = useId();

  if (!isOpen) return null;
  const handleClose = () => {
    if (!disableClose) onClose();
  };

  return (
    <div className="shared-modal__backdrop" role="presentation" onClick={handleClose}>
      <div className="shared-modal__dialog" role="dialog" aria-modal="true" aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}>
        <div className="shared-modal__header">
          <h3 id={titleId}>{title}</h3>
          <button type="button" className="shared-modal__close" onClick={handleClose} disabled={disableClose} aria-label={closeLabel}>
            <i className="fa-solid fa-xmark"></i>
          </button>
        </div>
        <div className="shared-modal__body">{children}</div>
      </div>
    </div>
  );
}

export default Modal;
