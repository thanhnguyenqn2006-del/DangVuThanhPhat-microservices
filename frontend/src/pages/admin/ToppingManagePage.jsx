import { useEffect, useState } from "react";
import { toppingService } from "../../services/toppingService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../utils/formatters";

const EMPTY_FORM = { name: "", price: "", status: "AVAILABLE" };

export default function ToppingManagePage() {
  const [toppings, setToppings] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const loadToppings = async () => {
    try {
      const data = await toppingService.getAll();
      setToppings(data);
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể tải danh sách topping").message);
    }
  };

  useEffect(() => {
    loadToppings();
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
      price: form.price === "" ? null : Number(form.price),
      status: form.status,
    };

    try {
      setLoading(true);
      if (editingId) {
        await toppingService.update(editingId, payload);
        setSuccessMessage("Cập nhật topping thành công!");
      } else {
        await toppingService.create(payload);
        setSuccessMessage("Thêm topping mới thành công!");
      }
      resetForm();
      await loadToppings();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu topping");
      setErrorMessage(parsed.message);
      setFieldErrors(parsed.fieldErrors);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (topping) => {
    setEditingId(topping.id);
    setForm({
      name: topping.name || "",
      price: topping.price ?? "",
      status: topping.status || "AVAILABLE",
    });
    setFieldErrors({});
    setErrorMessage("");
    setSuccessMessage("");
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa topping này?")) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await toppingService.remove(id);
      if (editingId === id) resetForm();
      setSuccessMessage("Đã xóa topping!");
      await loadToppings();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa topping").message);
    }
  };

  return (
    <div>
      <div className="section-header">
        <h2>🫧 Quản lý Topping Trà Sữa</h2>
      </div>

      {errorMessage && <div className="alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert-success">{successMessage}</div>}

      <div className="admin-grid">
        <div className="panel-card">
          <h3>{editingId ? `Cập nhật topping #${editingId}` : "Thêm topping mới"}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-field">
              <label>Tên topping *</label>
              <input
                type="text"
                className="form-input"
                placeholder="VD: Trân Châu Đen"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {fieldErrors.name && <span className="field-error">{fieldErrors.name}</span>}
            </div>

            <div className="form-field">
              <label>Giá thêm (VNĐ) *</label>
              <input
                type="number"
                className="form-input"
                placeholder="5000"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
              />
              {fieldErrors.price && <span className="field-error">{fieldErrors.price}</span>}
            </div>

            <div className="form-field">
              <label>Trạng thái</label>
              <select
                className="form-input"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="AVAILABLE">AVAILABLE (Còn topping)</option>
                <option value="OUT_OF_STOCK">OUT_OF_STOCK (Tạm hết)</option>
              </select>
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? "Đang lưu..." : editingId ? "Lưu cập nhật" : "➕ Thêm topping"}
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
          <h3>Danh sách topping ({toppings.length})</h3>
          <div className="table-wrap">
            <table className="order-table" style={{ marginBottom: 0 }}>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Tên topping</th>
                  <th>Giá</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {toppings.map((t) => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>
                      <strong>{t.name}</strong>
                    </td>
                    <td>{formatCurrency(t.price)}</td>
                    <td>
                      <span
                        className={`status-badge ${
                          t.status === "OUT_OF_STOCK" ? "bad" : "ok"
                        }`}
                      >
                        {t.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button
                          type="button"
                          className="btn btn-outline"
                          style={{ padding: "5px 10px", fontSize: "0.84rem" }}
                          onClick={() => handleEdit(t)}
                        >
                          Sửa
                        </button>
                        <button
                          type="button"
                          className="btn-danger-ghost"
                          onClick={() => handleDelete(t.id)}
                        >
                          Xóa
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {toppings.length === 0 && (
                  <tr>
                    <td colSpan={5}>Chưa có topping nào.</td>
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

