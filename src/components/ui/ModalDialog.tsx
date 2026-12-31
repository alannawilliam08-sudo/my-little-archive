"use client";

import React, { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  ariaLabel?: string;
  lightDismiss?: boolean;
  maxWidthClass?: string;
  hideHeader?: boolean;
  children: React.ReactNode;
}

export function ModalDialog({
  open,
  onClose,
  title,
  ariaLabel,
  lightDismiss = true,
  maxWidthClass = "max-w-lg",
  hideHeader = false,
  children,
}: ModalDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Native close event sync + fallback light-dismiss when closedby isn't supported
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose();
    };

    dialog.addEventListener("close", handleClose);

    let cleanupFallback: (() => void) | undefined;
    if (
      lightDismiss &&
      typeof HTMLDialogElement !== "undefined" &&
      !("closedBy" in HTMLDialogElement.prototype)
    ) {
      let pressedOutside = false;
      const isOutside = (e: PointerEvent) => {
        const r = dialog.getBoundingClientRect();
        return (
          e.clientX < r.left ||
          e.clientX > r.right ||
          e.clientY < r.top ||
          e.clientY > r.bottom
        );
      };
      const onPointerDown = (e: PointerEvent) => {
        pressedOutside = isOutside(e);
      };
      const onPointerUp = (e: PointerEvent) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close();
        }
        pressedOutside = false;
      };
      dialog.addEventListener("pointerdown", onPointerDown);
      dialog.addEventListener("pointerup", onPointerUp);
      cleanupFallback = () => {
        dialog.removeEventListener("pointerdown", onPointerDown);
        dialog.removeEventListener("pointerup", onPointerUp);
      };
    }

    return () => {
      dialog.removeEventListener("close", handleClose);
      cleanupFallback?.();
    };
  }, [lightDismiss, onClose]);

  const closedByProps = {
    closedby: lightDismiss ? "any" : "closerequest",
  } as Record<string, string>;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={title && !hideHeader ? titleId : undefined}
      aria-label={!title || hideHeader ? ariaLabel ?? title ?? "Dialog" : undefined}
      {...closedByProps}
      className={`w-[calc(100vw-1.5rem)] ${maxWidthClass} rounded-2xl text-mocha`}
    >
      {open && (
        <div
          className={
            hideHeader
              ? "relative"
              : "bg-cream border border-border-warm rounded-2xl shadow-notebook overflow-hidden flex flex-col max-h-[calc(100dvh-2rem)]"
          }
        >
          {!hideHeader && (
            <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-border-warm/80 bg-cream">
              {title ? (
                <h1
                  id={titleId}
                  className="font-serif text-xl font-semibold text-mocha tracking-tight"
                >
                  {title}
                </h1>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="p-1.5 rounded-full text-taupe-readable hover:text-mocha hover:bg-desk transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          )}
          <div className={hideHeader ? "" : "overflow-y-auto px-6 py-5"}>
            {children}
          </div>
        </div>
      )}
    </dialog>
  );
}
