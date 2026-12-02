import React, { useEffect, useId, useRef, useState } from "react";

const Dropdown = ({
  trigger,
  children,
  align = "right",
  className = "",
  menuClassName = "",
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return undefined;

    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-block ${className}`}>
      {trigger({
        open,
        toggle: () => setOpen((prev) => !prev),
        buttonProps: {
          "aria-expanded": open,
          "aria-haspopup": "true",
          "aria-controls": menuId,
        },
      })}

      {open && (
        <div
          id={menuId}
          className={`absolute top-full z-40 mt-2 min-w-56 rounded-xl border border-ink/15 bg-white p-1.5 shadow-lg ${
            align === "left" ? "left-0" : "right-0"
          } ${menuClassName}`}
          onClick={() => setOpen(false)}
        >
          {children}
        </div>
      )}
    </div>
  );
};

export default Dropdown;
