import React from "react";
import Modal from "./Modal";
import Button from "./Button";

const ConfirmationDialog = ({
  open,
  onClose,
  onConfirm,
  title = "Confirm action",
  description = "Are you sure you want to continue?",
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  loading = false,
  destructive = false,
}) => {
  return (
    <Modal open={open} onClose={loading ? undefined : onClose} title={title} description={description}>
      <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          autoFocus
          disabled={loading}
          onClick={onClose}
        >
          {cancelLabel}
        </Button>
        <Button
          type="button"
          variant={destructive ? "primary" : "secondary"}
          size="sm"
          disabled={loading}
          onClick={onConfirm}
          className={destructive ? "bg-red-700 hover:bg-red-800" : ""}
        >
          {loading ? "Processing..." : confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

export default ConfirmationDialog;
