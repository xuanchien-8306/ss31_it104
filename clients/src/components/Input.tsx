import React from "react";

interface InputProps {
  onAdd: () => void; // gọi khi bấm "Thêm bài viết"
}

/**
 * Chỉ giữ UI: input tìm kiếm + select + nút thêm bài viết.
 * onAdd được truyền từ parent để mở form thêm.
 */
export default function Input({ onAdd }: InputProps) {
  return (
    <div style={{ marginBottom: 20 }}>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <input type="text" placeholder="Nhập từ khoá tìm kiếm" style={{ padding: 6 }} />
        <select style={{ padding: 6 }}>
          <option value="">Lọc bài viết</option>
          <option value="id">Theo Id</option>
          <option value="title">Theo tên</option>
          <option value="date">Theo ngày</option>
        </select>
        {/* nút Thêm bài viết gọi onAdd */}
        <button onClick={onAdd} style={{ padding: "6px 10px" }}>
          ➕ Thêm bài viết
        </button>
      </div>
    </div>
  );
}
