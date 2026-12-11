import { useEffect } from "react";

const ModalWrapper = ({ open, setOpen, children }) => {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    if (open) {
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity"
        onClick={() => setOpen(false)}
      />
      <div
        style={{ padding: "28px" }}
        className="w-full max-w-xl relative z-10 transform overflow-hidden rounded-3xl bg-white text-left shadow-2xl border border-slate-200/80 transition-all"
      >
        {children}
      </div>
    </div>
  );
};

export default ModalWrapper;
