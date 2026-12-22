import { useEffect } from "react";
import { X } from "lucide-react";

const Modal = ({ children, onClose, label, width = "max-w-[440px]" }) => {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="modal-in fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/55 p-4 sm:items-center"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`relative my-8 w-full ${width} rounded-[10px] bg-sheet p-7 shadow-[0_28px_70px_-24px_rgba(23,32,28,0.55)] sm:p-9`}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 cursor-pointer rounded-full p-2 text-muted hover:text-ink"
        >
          <X size={20} />
        </button>
        {children}
      </div>
    </div>
  );
};

export default Modal;
