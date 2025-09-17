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

interface ListPostProps {
  onEdit: (post: Post) => void; // parent gọi mở form edit
  refreshKey: number; // khi đổi thì reload list
}

/**
 * Hiển thị danh sách bài viết và các chức năng:
 * - Chặn / Bỏ chặn (với modal xác nhận)
 * - Sửa (gọi onEdit)
 * - Xóa (confirm browser + delete)
 */
export default function ListPost({ onEdit, refreshKey }: ListPostProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [selected, setSelected] = useState<Post | null>(null); // dùng cho chặn
  const [showBlockModal, setShowBlockModal] = useState(false);

  async function fetchPosts() {
    try {
      const res = await axios.get("http://localhost:3000/post");
      setPosts(res.data || []);
    } catch (err) {
      console.error("Lỗi khi lấy danh sách:", err);
      setPosts([]);
    }
  }

  useEffect(() => {
    fetchPosts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refreshKey]); // reload khi parent đổi refreshKey

  async function handleConfirmBlock() {
    if (!selected) return;
    try {
      // toggling blocked/published
      const newStatus = selected.status === "blocked" ? "published" : "blocked";
      await axios.patch(`http://localhost:3000/post/${selected.id}`, { status: newStatus });
      setShowBlockModal(false);
      setSelected(null);
      fetchPosts();
    } catch (err) {
      console.error("Lỗi khi chặn/bỏ chặn:", err);
    }
  }

  async function handleDelete(p: Post) {
    if (!window.confirm("Bạn có chắc chắn muốn xóa bài viết này không?")) return;
    try {
      await axios.delete(`http://localhost:3000/post/${p.id}`);
      fetchPosts();
    } catch (err) {
      console.error("Lỗi khi xóa:", err);
    }
  }

  return (
    <div>
      <table style={{ borderCollapse: "collapse", width: "100%" }} border={1}>
        <thead>
          <tr>
            <th style={{ width: 60 }}>STT</th>
            <th>Tiêu đề</th>
            <th>Hình ảnh</th>
            <th>Ngày viết</th>
            <th>Trạng thái</th>
            <th style={{ width: 240 }}>Chức năng</th>
          </tr>
        </thead>
        <tbody>
          {posts.length === 0 ? (
            <tr>
              <td colSpan={6} style={{ textAlign: "center", padding: 12 }}>
                Không có bài viết
              </td>
            </tr>
          ) : (
            posts.map((p, idx) => (
              <tr key={p.id}>
                <td style={{ textAlign: "center" }}>{idx + 1}</td>
                <td>{p.title}</td>
                <td style={{ textAlign: "center" }}>
                  <img src={p.image} width={80} alt={p.title} />
                </td>
                <td style={{ textAlign: "center" }}>{p.date}</td>
                <td style={{ textAlign: "center" }}>
                  {p.status === "blocked" ? (
                    <span style={{ color: "red" }}>Ngừng xuất bản</span>
                  ) : p.status === "published" ? (
                    <span style={{ color: "green" }}>Đã xuất bản</span>
                  ) : (
                    <span>Bản nháp</span>
                  )}
                </td>
                <td style={{ display: "flex", gap: 8, justifyContent: "center" }}>
                  <button
                    onClick={() => {
                      setSelected(p);
                      setShowBlockModal(true);
                    }}
                  >
                    {p.status === "blocked" ? "Bỏ chặn" : "Chặn"}
                  </button>

                  <button
                    onClick={() => {
                      onEdit(p);
                    }}
                  >
                    Sửa
                  </button>

                  <button onClick={() => handleDelete(p)}>Xoá</button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>

      {/* Modal xác nhận chặn / bỏ chặn */}
      <ModalConfirm
        show={showBlockModal}
        title={selected?.status === "blocked" ? "Xác nhận bỏ chặn" : "Xác nhận chặn"}
        message={
          selected?.status === "blocked"
            ? "Bạn có chắc muốn bỏ chặn bài viết này?"
            : "Bạn có chắc muốn chặn (ngừng xuất bản) bài viết này?"
        }
        confirmLabel="Xác nhận"
        cancelLabel="Hủy"
        onClose={() => {
          setShowBlockModal(false);
          setSelected(null);
        }}
        onConfirm={handleConfirmBlock}
      />
    </div>
  );
}
