import React from "react";

interface ModalConfirmProps {
  show: boolean;
  title?: string;
  message?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
}

/**
 * Modal xác nhận/tin nhắn dùng chung.
 * - show: hiển thị hay không
 * - title, message: text
 * - confirmLabel, cancelLabel: nhãn nút
 */
export default function ModalConfirm({
  show,
  title = "Xác nhận",
  message,
  confirmLabel = "Xác nhận",
  cancelLabel = "Hủy",
  onClose,
  onConfirm,
}: ModalConfirmProps) {
  if (!show) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          width: 380,
          background: "#fff",
          borderRadius: 8,
          padding: 18,
          boxShadow: "0 6px 24px rgba(0,0,0,0.2)",
        }}
      >
        <h3 style={{ margin: "0 0 8px 0" }}>{title}</h3>
        {message && <p style={{ marginTop: 0 }}>{message}</p>}
        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 14 }}>
          <button onClick={onClose}>{cancelLabel}</button>
          <button onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
