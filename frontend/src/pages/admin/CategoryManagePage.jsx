import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { extractApiError } from "../../utils/errorHelper";

const EMPTY_FORM = { name: "", description: "" };

export default function CategoryManagePage() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadCategories = async () => {
    try {
      const data = await categoryService.getAll();
      setCategories(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh mục").message);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const resetForm = () => {
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setFieldErrors({});

    try {
      setLoading(true);
      if (editingId) {
        await categoryService.update(editingId, form);
        setSuccessMessage("Cập nhật danh mục thành công!");
      } else {
        await categoryService.create(form);
        setSuccessMessage("Thêm danh mục mới thành công!");
      }
      resetForm();
      await loadCategories();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu danh mục");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setForm({
      name: category.name || "",
      description: category.description || "",
    });
    setFieldErrors({});
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa danh mục này?")) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await categoryService.remove(id);
      if (editingId === id) resetForm();
      setSuccessMessage("Đã xóa danh mục!");
      await loadCategories();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa danh mục").message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>📂 Quản lý Danh mục Đồ uống</h2>
      </div>

      {errorMessage && <div className="alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert-success">{successMessage}</div>}

      <div className="admin-grid">
        <div className="panel-card">
          <h3>{editingId ? `Cập nhật danh mục #${editingId}` : "Thêm danh mục mới"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Tên danh mục *</label>
              <input
                type="text"
                className="form-input"
                placeholder="VD: Trà Sữa Truyền Thống"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-field">
              <label>Mô tả</label>
              <textarea
                rows={3}
                className="form-input"
                placeholder="Mô tả ngắn về nhóm đồ uống..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
              {fieldErrors.description && (
                <span className="field-error">{fieldErrors.description}</span>
              )}
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Đang lưu..." : editingId ? "Lưu cập nhật" : "➕ Thêm mới"}
              </button>
              {editingId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Hủy sửa
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="panel-card">
          <h3>Danh sách danh mục ({categories.length})</h3>
          <div className="table-wrap">
            <table className="order-table" style={{ marginBottom: 0 }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên danh mục</th>
                  <th>Mô tả</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id}>
                    <td>#{cat.id}</td>
                    <td>
                      <strong>{cat.name}</strong>
                    </td>
                    <td>{cat.description || "—"}</td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "5px 10px", fontSize: "0.84rem" }}
                          onClick={() => handleEdit(cat)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn-danger-ghost"
                          onClick={() => handleDelete(cat.id)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {categories.length === 0 && (
                  <tr>
                    <td colSpan={4}>Chưa có danh mục nào.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

