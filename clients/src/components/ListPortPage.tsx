import React, { useState } from "react";
import Input from "../components/Input";
import ListPost from "../components/ListPost";
import PostForm from "../components/PostForm";
import { Post } from "../types";

/**
 * Page chính gom Input + ListPost + PostForm.
 * - Parent quản lý showForm / mode / editPost / refreshKey
 */
export default function ListPostPage() {
  const [showForm, setShowForm] = useState(false);
  const [formMode, setFormMode] = useState<"add" | "edit">("add");
  const [editPost, setEditPost] = useState<Post | undefined>(undefined);
  const [refreshKey, setRefreshKey] = useState(0); // tăng để ListPost reload

  function openAdd() {
    setFormMode("add");
    setEditPost(undefined);
    setShowForm(true);
  }

  function openEdit(p: Post) {
    setFormMode("edit");
    setEditPost(p);
    setShowForm(true);
  }

  function handleSuccess() {
    // gọi khi thêm/sửa thành công -> reload list
    setRefreshKey((k) => k + 1);
  }

  return (
    <div style={{ padding: 16 }}>
      <h2>Danh sách bài viết</h2>

      {/* Input nhận onAdd */}
      <Input onAdd={openAdd} />

      {/* List */}
      <ListPost onEdit={openEdit} refreshKey={refreshKey} />

      {/* Form (add/edit) */}
      {showForm && (
        <PostForm
          mode={formMode}
          post={formMode === "edit" ? editPost : undefined}
          onClose={() => setShowForm(false)}
          onSuccess={() => {
            handleSuccess();
            setShowForm(false);
          }}
        />
      )}
    </div>
  );
}
