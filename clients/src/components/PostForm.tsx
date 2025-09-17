import React, { useEffect, useState } from "react";
import axios from "axios";
import ModalConfirm from "./ModalConfirm";

interface Post {
  id?: number; // mới thêm có thể chưa có id — json-server sẽ tự gán
  title: string;
  image: string;
  content?: string;
  date: string; // "YYYY-MM-DD"
  status: "published" | "draft" | "blocked";
}

interface PostFormProps {
  mode: "add" | "edit";
  post?: Post; // khi edit thì có
  onClose: () => void;
  onSuccess: () => void; // gọi để parent refresh danh sách
}

/**
 * Form thêm / sửa bài viết.
 * - Validate: title, image, content không được rỗng
 * - Kiểm tra trùng title bằng API: GET /post?title=...
 * - "Làm mới" sẽ mở modal xác nhận trước khi clear inputs
 * - Sử dụng POST /post để thêm, PUT /post/:id để cập nhật
 */
export default function PostForm({ mode, post, onClose, onSuccess }: PostFormProps) {
  const [title, setTitle] = useState("");
  const [image, setImage] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<"published" | "draft">("draft");

  // modal state
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // nếu là edit, populate dữ liệu
  useEffect(() => {
    if (mode === "edit" && post) {
      setTitle(post.title ?? "");
      setImage(post.image ?? "");
      setContent(post.content ?? "");
      setStatus(post.status === "published" ? "published" : "draft");
    } else if (mode === "add") {
      // đảm bảo form rỗng khi thêm
      setTitle("");
      setImage("");
      setContent("");
      setStatus("draft");
    }
  }, [mode, post]);

  // Hành động "Làm mới" sau khi xác nhận
  function doResetForm() {
    setTitle("");
    setImage("");
    setContent("");
    setStatus("draft");
    setShowResetConfirm(false);
  }

  async function handleSubmit() {
    // validate cơ bản
    if (!title.trim() || !image.trim() || !content.trim()) {
      setErrorMessage("Tên bài viết, hình ảnh và nội dung không được để trống.");
      return;
    }

    try {
      // check trùng tên (json-server: GET /post?title=xxx)
      const res = await axios.get(`http://localhost:3000/post?title=${encodeURIComponent(title.trim())}`);
      const found: Post[] = res.data;

      const isDuplicate =
        found.length > 0 && (mode === "add" || (mode === "edit" && found.some((p) => p.id !== post?.id)));

      if (isDuplicate) {
        setErrorMessage("Tên bài viết đã tồn tại. Vui lòng dùng tên khác.");
        return;
      }

      if (mode === "add") {
        // POST (không truyền id — json-server auto tạo id)
        await axios.post("http://localhost:3000/post", {
          title: title.trim(),
          image: image.trim(),
          content: content.trim(),
          date: new Date().toISOString().split("T")[0],
          status,
        } as Post);
      } else if (mode === "edit" && post && post.id !== undefined) {
        // PUT cập nhật đầy đủ object
        await axios.put(`http://localhost:3000/post/${post.id}`, {
          ...post,
          title: title.trim(),
          image: image.trim(),
          content: content.trim(),
          status,
        });
      }

      onSuccess();
      onClose();
    } catch (err) {
      console.error(err);
      setErrorMessage("Lỗi khi lưu dữ liệu. Kiểm tra console để biết thêm chi tiết.");
    }
  }

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div style={{ width: 560, background: "#fff", borderRadius: 8, padding: 16, position: "relative" }}>
        <h3 style={{ marginTop: 0 }}>{mode === "add" ? "Thêm mới bài viết" : "Cập nhật bài viết"}</h3>

        {/* nút đóng (x) */}
        <button
          onClick={onClose}
          style={{ position: "absolute", right: 12, top: 12, border: "none", background: "transparent", fontSize: 18 }}
        >
          ✖
        </button>

        {/* form fields */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <input
            type="text"
            placeholder="Tiêu đề"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{ padding: 8 }}
          />
          <input
            type="text"
            placeholder="Link hình ảnh"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            style={{ padding: 8 }}
          />
          <textarea
            placeholder="Nội dung"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
            style={{ padding: 8 }}
          />
          <div>
            <label>
              <select value={status} onChange={(e) => setStatus(e.target.value as any)} style={{ padding: 6 }}>
                <option value="draft">Bản nháp</option>
                <option value="published">Xuất bản</option>
              </select>
            </label>
          </div>

          {/* lỗi (nếu có) */}
          {errorMessage && (
            <div style={{ color: "red", padding: 8, background: "#fff0f0", borderRadius: 4 }}>{errorMessage}</div>
          )}

          {/* actions */}
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button onClick={() => setShowResetConfirm(true)}>Làm mới</button>
            <button onClick={onClose}>Hủy</button>
            <button onClick={handleSubmit}>{mode === "add" ? "Xuất bản" : "Cập nhật"}</button>
          </div>
        </div>

        {/* Modal xác nhận reset */}
        <ModalConfirm
          show={showResetConfirm}
          title="Xác nhận làm mới"
          message="Bạn có chắc muốn xóa hết giá trị trong form?"
          confirmLabel="Xác nhận"
          cancelLabel="Hủy"
          onClose={() => setShowResetConfirm(false)}
          onConfirm={doResetForm}
        />
      </div>
    </div>
  );
}
