import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Cart from "../../components/Cart";
import ProductCard from "../../components/ProductCard";
import { useCart } from "../../context/CartContext";
import { categoryService } from "../../services/categoryService";
import { orderService } from "../../services/orderService";
import { productService } from "../../services/productService";
import { toppingService } from "../../services/toppingService";

export default function ProductListPage() {
  const navigate = useNavigate();
  const {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    totalAmount,
  } = useCart();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [toppings, setToppings] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("ALL");
  const [searchTerm, setSearchTerm] = useState("");
  const [fetching, setFetching] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const [customerInfo, setCustomerInfo] = useState({
    customerName: "",
    customerPhone: "",
    shippingAddress: "",
    paymentMethod: "CASH",
    note: "",
  });

  useEffect(() => {
    async function fetchMenuData() {
      try {
        setFetching(true);
        setErrorMessage("");
        const [productsRes, categoriesRes, toppingsRes] = await Promise.all([
          productService.getAll(),
          categoryService.getAll(),
          toppingService.getAll(),
        ]);
        setProducts(productsRes);
        setCategories(categoriesRes);
        setToppings(toppingsRes);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message ||
            "Không thể tải danh sách món từ Product Service (cổng 8081)."
        );
      } finally {
        setFetching(false);
      }
    }

    fetchMenuData();
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const matchCategory =
        selectedCategoryId === "ALL" ||
        String(product.categoryId) === String(selectedCategoryId);
      const keyword = searchTerm.trim().toLowerCase();
      const matchSearch =
        !keyword ||
        product.name.toLowerCase().includes(keyword) ||
        (product.description || "").toLowerCase().includes(keyword);
      return matchCategory && matchSearch;
    });
  }, [products, selectedCategoryId, searchTerm]);

  const handleChangeCustomerInfo = (field, value) => {
    setCustomerInfo((prev) => ({ ...prev, [field]: value }));
  };

  async function handleCreateOrder() {
    if (cartItems.length === 0) {
      setErrorMessage("Vui lòng chọn ít nhất một ly trà sữa trước khi đặt hàng!");
      return;
    }

    const orderData = {
      customerName: customerInfo.customerName.trim() || undefined,
      customerPhone: customerInfo.customerPhone.trim() || undefined,
      shippingAddress: customerInfo.shippingAddress.trim() || undefined,
      paymentMethod: customerInfo.paymentMethod,
      note: customerInfo.note.trim() || undefined,
      items: cartItems.map((item) => ({
        productId: item.productId,
        quantity: Number(item.quantity),
        size: item.size,
        sugarLevel: item.sugarLevel,
        iceLevel: item.iceLevel,
        toppingIds: item.toppingIds,
      })),
    };

    try {
      setSubmitting(true);
      setErrorMessage("");
      const createdOrder = await orderService.create(orderData);
      clearCart();
      navigate(`/order-success?code=${encodeURIComponent(createdOrder.orderCode)}`, {
        state: { order: createdOrder },
      });
    } catch (error) {
      const apiData = error.response?.data;
      const fieldErrors = apiData?.errors
        ? Object.values(apiData.errors).join("; ")
        : "";
      setErrorMessage(
        [apiData?.message || "Không thể đặt hàng!", fieldErrors]
          .filter(Boolean)
          .join(" — ")
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div>
      <div className="section-header">
        <h2>🧋 Thực đơn Trà Sữa &amp; Đặt món</h2>
      </div>

      {errorMessage && <div className="alert-error">{errorMessage}</div>}

      <div className="filter-bar">
        <div className="category-pills">
          <button
            type="button"
            className={`pill-btn ${selectedCategoryId === "ALL" ? "active" : ""}`}
            onClick={() => setSelectedCategoryId("ALL")}
          >
            Tất cả ({products.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`pill-btn ${
                String(selectedCategoryId) === String(cat.id) ? "active" : ""
              }`}
              onClick={() => setSelectedCategoryId(cat.id)}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <input
          type="search"
          className="search-input"
          placeholder="Tìm tên món trà sữa..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="shop-grid">
        <div>
          {fetching ? (
            <p>Đang tải thực đơn từ Product Service...</p>
          ) : filteredProducts.length === 0 ? (
            <p>Không tìm thấy món phù hợp.</p>
          ) : (
            <div className="product-grid">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  toppings={toppings}
                  onAddToCart={addToCart}
                />
              ))}
            </div>
          )}
        </div>

        <Cart
          items={cartItems}
          totalAmount={totalAmount}
          customerInfo={customerInfo}
          onChangeCustomerInfo={handleChangeCustomerInfo}
          onUpdateQuantity={updateQuantity}
          onRemoveItem={removeFromCart}
          onClearCart={clearCart}
          onSubmitOrder={handleCreateOrder}
          loading={submitting}
        />
      </div>
    </div>
  );
}

