import { useEffect, useState } from "react";
import { categoryService } from "../../services/categoryService";
import { productService } from "../../services/productService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../utils/formatters";

const EMPTY_FORM = {
  name: "",
  description: "",
  price: "",
  imageUrl: "",
  status: "AVAILABLE",
  categoryId: "",
};

export default function ProductManagePage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    try {
      const [productsData, categoriesData] = await Promise.all([
        productService.getAll(),
        categoryService.getAll(),
      ]);
      setProducts(productsData);
      setCategories(categoriesData);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách món").message);
    }
  };

  useEffect(() => {
    loadData();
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

    const payload = {
      name: form.name,
      description: form.description,
      price: form.price === "" ? null : Number(form.price),
      imageUrl: form.imageUrl,
      status: form.status,
      categoryId: form.categoryId ? Number(form.categoryId) : null,
    };

    try {
      setLoading(true);
      if (editingId) {
        await productService.update(editingId, payload);
        setSuccessMessage("Cập nhật món trà sữa thành công!");
      } else {
        await productService.create(payload);
        setSuccessMessage("Thêm món trà sữa mới thành công!");
      }
      resetForm();
      await loadData();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu món trà sữa");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.id);
    setForm({
      name: product.name || "",
      description: product.description || "",
      price: product.price ?? "",
      imageUrl: product.imageUrl || "",
      status: product.status || "AVAILABLE",
      categoryId: product.categoryId ? String(product.categoryId) : "",
    });
    setFieldErrors({});
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa món này?")) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await productService.remove(id);
      if (editingId === id) resetForm();
      setSuccessMessage("Đã xóa món trà sữa!");
      await loadData();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa món").message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>🧋 Quản lý Món Trà Sữa</h2>
      </div>

      {errorMessage && <div className="alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert-success">{successMessage}</div>}

      <div className="admin-grid">
        <div className="panel-card">
          <h3>{editingId ? `Cập nhật món #${editingId}` : "Thêm món mới"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Tên món *</label>
              <input
                type="text"
                className="form-input"
                placeholder="VD: Trà Sữa Trân Châu Đường Đen"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-field">
              <label>Giá bán Size M (VNĐ) *</label>
              <input
                type="number"
                className="form-input"
                placeholder="35000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
            </div>

            <div className="form-field">
              <label>Danh mục</label>
              <select
                className="form-input"
                value={form.categoryId}
                onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              >
                <option value="">-- Chọn danh mục --</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label>Trạng thái</label>
              <select
                className="form-input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="AVAILABLE">AVAILABLE (Đang bán)</option>
                <option value="OUT_OF_STOCK">OUT_OF_STOCK (Tạm hết)</option>
              </select>
            </div>

            <div className="form-field">
              <label>URL hình ảnh</label>
              <input
                type="text"
                className="form-input"
                placeholder="https://..."
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
              />
            </div>

            <div className="form-field">
              <label>Mô tả món</label>
              <textarea
                rows={3}
                className="form-input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Đang lưu..." : editingId ? "Lưu cập nhật" : "➕ Thêm món"}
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
          <h3>Danh sách món trà sữa ({products.length})</h3>
          <div className="table-wrap">
            <table className="order-table" style={{ marginBottom: 0 }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Ảnh</th>
                  <th>Tên món</th>
                  <th>Danh mục</th>
                  <th>Giá (Size M)</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>#{p.id}</td>
                    <td>
                      {p.imageUrl ? (
                        <img src={p.imageUrl} alt={p.name} className="thumb-img" />
                      ) : (
                        "—"
                      )}
                    </td>
                    <td>
                      <strong>{p.name}</strong>
                    </td>
                    <td>{p.categoryName || "—"}</td>
                    <td>{formatCurrency(p.price)}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          p.status === "OUT_OF_STOCK" ? "bad" : "ok"
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "5px 10px", fontSize: "0.84rem" }}
                          onClick={() => handleEdit(p)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn-danger-ghost"
                          onClick={() => handleDelete(p.id)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={7}>Chưa có món trà sữa nào.</td>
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

