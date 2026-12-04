import { useEffect, useState } from "react";
import { inventoryService } from "../../services/inventoryService";
import { extractApiError } from "../../utils/errorHelper";
import { formatCurrency } from "../../utils/formatters";

const EMPTY_ING = {
  code: "",
  name: "",
  unit: "kg",
  quantityInStock: "",
  minQuantity: "5",
  unitPrice: "",
};

const EMPTY_TX = {
  ingredientId: "",
  transactionType: "IMPORT",
  quantity: "",
  unitPrice: "",
  note: "",
};

export default function InventoryManagePage() {
  const [ingredients, setIngredients] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [ingForm, setIngForm] = useState(EMPTY_ING);
  const [txForm, setTxForm] = useState(EMPTY_TX);
  const [editingId, setEditingId] = useState(null);
  const [ingErrors, setIngErrors] = useState({});
  const [txErrors, setTxErrors] = useState({});
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const loadData = async () => {
    try {
      const [ingData, txData] = await Promise.all([
        inventoryService.getAllIngredients(),
        inventoryService.getAllTransactions(),
      ]);
      setIngredients(ingData);
      setTransactions([...txData].sort((a, b) => b.id - a.id));
    } catch (err) {
      setErrorMessage(
        extractApiError(err, "Không thể kết nối Inventory Service (cổng 8083)").message
      );
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const resetIngForm = () => {
    setIngForm(EMPTY_ING);
    setEditingId(null);
    setIngErrors({});
  };

  const handleSaveIngredient = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIngErrors({});

    const payload = {
      code: ingForm.code,
      name: ingForm.name,
      unit: ingForm.unit,
      quantityInStock:
        ingForm.quantityInStock === "" ? null : Number(ingForm.quantityInStock),
      minQuantity: ingForm.minQuantity === "" ? null : Number(ingForm.minQuantity),
      unitPrice: ingForm.unitPrice === "" ? null : Number(ingForm.unitPrice),
    };

    try {
      if (editingId) {
        await inventoryService.updateIngredient(editingId, payload);
        setSuccessMessage("Cập nhật nguyên liệu thành công!");
      } else {
        await inventoryService.createIngredient(payload);
        setSuccessMessage("Thêm nguyên liệu mới thành công!");
      }
      resetIngForm();
      await loadData();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lưu nguyên liệu");
      setErrorMessage(parsed.message);
      setIngErrors(parsed.fieldErrors);
    }
  };

  const handleCreateTransaction = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setTxErrors({});

    const payload = {
      ingredientId: txForm.ingredientId ? Number(txForm.ingredientId) : null,
      transactionType: txForm.transactionType,
      quantity: txForm.quantity === "" ? null : Number(txForm.quantity),
      unitPrice: txForm.unitPrice === "" ? null : Number(txForm.unitPrice),
      note: txForm.note,
    };

    try {
      await inventoryService.createTransaction(payload);
      setSuccessMessage("Đã lập phiếu kho thành công!");
      setTxForm(EMPTY_TX);
      await loadData();
    } catch (err) {
      const parsed = extractApiError(err, "Không thể lập phiếu nhập/xuất kho");
      setErrorMessage(parsed.message);
      setTxErrors(parsed.fieldErrors);
    }
  };

  const handleEdit = (ing) => {
    setEditingId(ing.id);
    setIngForm({
      code: ing.code || "",
      name: ing.name || "",
      unit: ing.unit || "",
      quantityInStock: ing.quantityInStock ?? "",
      minQuantity: ing.minQuantity ?? "",
      unitPrice: ing.unitPrice ?? "",
    });
    setIngErrors({});
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Bạn có chắc muốn xóa nguyên liệu này?")) return;
    setErrorMessage("");
    setSuccessMessage("");
    try {
      await inventoryService.removeIngredient(id);
      if (editingId === id) resetIngForm();
      setSuccessMessage("Đã xóa nguyên liệu!");
      await loadData();
    } catch (err) {
      setErrorMessage(extractApiError(err, "Không thể xóa nguyên liệu").message);
    }
  };

  const lowStockCount = ingredients.filter((i) => i.status !== "IN_STOCK").length;

  return (
    <div>
      <div className="section-header">
        <h2>📦 Quản lý Kho Nguyên liệu Pha chế (Inventory Service)</h2>
      </div>

      {lowStockCount > 0 && (
        <div className="alert-warning">
          ⚠️ Có <strong>{lowStockCount}</strong> nguyên liệu đang ở trạng thái sắp hết hoặc hết hàng!
        </div>
      )}

      {errorMessage && <div className="alert-error">{errorMessage}</div>}
      {successMessage && <div className="alert-success">{successMessage}</div>}

      <div className="admin-grid">
        <div>
          <div className="panel-card">
            <h3>{editingId ? `Cập nhật nguyên liệu #${editingId}` : "Thêm nguyên liệu"}</h3>
            <form onSubmit={handleSaveIngredient}>
              <div className="form-field">
                <label>Mã nguyên liệu *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="VD: NL01"
                  value={ingForm.code}
                  onChange={(e) => setIngForm({ ...ingForm, code: e.target.value })}
                />
                {ingErrors.code && <span className="field-error">{ingErrors.code}</span>}
              </div>

              <div className="form-field">
                <label>Tên nguyên liệu *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="VD: Lá trà Oolong"
                  value={ingForm.name}
                  onChange={(e) => setIngForm({ ...ingForm, name: e.target.value })}
                />
                {ingErrors.name && <span className="field-error">{ingErrors.name}</span>}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div className="form-field">
                  <label>Đơn vị *</label>
                  <input
                    type="text"
                    className="form-input"
                    value={ingForm.unit}
                    onChange={(e) => setIngForm({ ...ingForm, unit: e.target.value })}
                  />
                  {ingErrors.unit && <span className="field-error">{ingErrors.unit}</span>}
                </div>

                <div className="form-field">
                  <label>Tồn kho hiện tại</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={ingForm.quantityInStock}
                    onChange={(e) =>
                      setIngForm({ ...ingForm, quantityInStock: e.target.value })
                    }
                  />
                  {ingErrors.quantityInStock && (
                    <span className="field-error">{ingErrors.quantityInStock}</span>
                  )}
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div className="form-field">
                  <label>Ngưỡng tối thiểu</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={ingForm.minQuantity}
                    onChange={(e) =>
                      setIngForm({ ...ingForm, minQuantity: e.target.value })
                    }
                  />
                </div>

                <div className="form-field">
                  <label>Đơn giá nhập (VNĐ)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={ingForm.unitPrice}
                    onChange={(e) =>
                      setIngForm({ ...ingForm, unitPrice: e.target.value })
                    }
                  />
                </div>
              </div>

              <div style={{ display: "flex", gap: "8px" }}>
                <button type="submit" className="btn btn-primary">
                  {editingId ? "Lưu cập nhật" : "➕ Thêm nguyên liệu"}
                </button>
                {editingId && (
                  <button type="button" className="btn btn-outline" onClick={resetIngForm}>
                    Hủy
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="panel-card">
            <h3>Lập phiếu Nhập / Xuất kho</h3>
            <form onSubmit={handleCreateTransaction}>
              <div className="form-field">
                <label>Nguyên liệu *</label>
                <select
                  className="form-input"
                  value={txForm.ingredientId}
                  onChange={(e) => setTxForm({ ...txForm, ingredientId: e.target.value })}
                >
                  <option value="">-- Chọn nguyên liệu --</option>
                  {ingredients.map((ing) => (
                    <option key={ing.id} value={ing.id}>
                      {ing.code} - {ing.name} (còn {ing.quantityInStock} {ing.unit})
                    </option>
                  ))}
                </select>
                {txErrors.ingredientId && (
                  <span className="field-error">{txErrors.ingredientId}</span>
                )}
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                <div className="form-field">
                  <label>Loại phiếu *</label>
                  <select
                    className="form-input"
                    value={txForm.transactionType}
                    onChange={(e) =>
                      setTxForm({ ...txForm, transactionType: e.target.value })
                    }
                  >
                    <option value="IMPORT">IMPORT (Nhập kho)</option>
                    <option value="EXPORT">EXPORT (Xuất pha chế)</option>
                  </select>
                </div>

                <div className="form-field">
                  <label>Số lượng *</label>
                  <input
                    type="number"
                    step="0.1"
                    className="form-input"
                    value={txForm.quantity}
                    onChange={(e) => setTxForm({ ...txForm, quantity: e.target.value })}
                  />
                  {txErrors.quantity && (
                    <span className="field-error">{txErrors.quantity}</span>
                  )}
                </div>
              </div>

              <div className="form-field">
                <label>Ghi chú</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="VD: Nhập đầu tuần / Xuất ca sáng"
                  value={txForm.note}
                  onChange={(e) => setTxForm({ ...txForm, note: e.target.value })}
                />
              </div>

              <button type="submit" className="btn btn-success" style={{ width: "100%" }}>
                Xác nhận phiếu kho
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="panel-card">
            <h3>Tồn kho nguyên liệu ({ingredients.length})</h3>
            <div className="table-wrap">
              <table className="order-table" style={{ marginBottom: 0 }}>
                <thead>
                  <tr>
                    <th>Mã</th>
                    <th>Tên nguyên liệu</th>
                    <th>Tồn kho</th>
                    <th>Đơn giá</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {ingredients.map((ing) => (
                    <tr key={ing.id}>
                      <td>
                        <strong>{ing.code}</strong>
                      </td>
                      <td>{ing.name}</td>
                      <td>
                        {ing.quantityInStock} {ing.unit}
                        <div style={{ fontSize: "0.76rem", color: "#6e5a4f" }}>
                          Min: {ing.minQuantity} {ing.unit}
                        </div>
                      </td>
                      <td>{ing.unitPrice ? formatCurrency(ing.unitPrice) : "—"}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            ing.status === "IN_STOCK"
                              ? "ok"
                              : ing.status === "LOW_STOCK"
                              ? "warn"
                              : "bad"
                          }`}
                        >
                          {ing.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            type="button"
                            className="btn btn-outline"
                            style={{ padding: "5px 10px", fontSize: "0.84rem" }}
                            onClick={() => handleEdit(ing)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn-danger-ghost"
                            onClick={() => handleDelete(ing.id)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {ingredients.length === 0 && (
                    <tr>
                      <td colSpan={6}>Chưa có nguyên liệu nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="panel-card">
            <h3>Lịch sử Nhập / Xuất kho ({transactions.length})</h3>
            <div className="table-wrap">
              <table className="order-table" style={{ marginBottom: 0 }}>
                <thead>
                  <tr>
                    <th>Loại</th>
                    <th>Nguyên liệu</th>
                    <th>Số lượng</th>
                    <th>Ghi chú</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.slice(0, 12).map((tx) => (
                    <tr key={tx.id}>
                      <td>
                        <span
                          className={`status-badge ${
                            tx.transactionType === "IMPORT" ? "ok" : "info"
                          }`}
                        >
                          {tx.transactionType}
                        </span>
                      </td>
                      <td>
                        <strong>{tx.ingredientCode}</strong> - {tx.ingredientName}
                      </td>
                      <td>
                        {tx.quantity} {tx.ingredientUnit}
                      </td>
                      <td>{tx.note || "—"}</td>
                    </tr>
                  ))}
                  {transactions.length === 0 && (
                    <tr>
                      <td colSpan={4}>Chưa có phiếu nhập/xuất kho nào.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

