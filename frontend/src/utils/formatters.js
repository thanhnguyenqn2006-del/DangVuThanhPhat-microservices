export const SIZE_PRICE_STEP = 5000;

export const SIZE_OPTIONS = [
  { value: "S", label: "Size S (-5.000đ)" },
  { value: "M", label: "Size M (Chuẩn)" },
  { value: "L", label: "Size L (+5.000đ)" },
];

export const SUGAR_OPTIONS = ["0%", "30%", "50%", "70%", "100%"];

export const ICE_OPTIONS = [
  { value: "NORMAL", label: "100% Đá" },
  { value: "LESS_ICE", label: "Ít đá" },
  { value: "NO_ICE", label: "Không đá" },
  { value: "HOT", label: "Nóng" },
];

export const PAYMENT_METHODS = [
  { value: "CASH", label: "Tiền mặt (CASH)" },
  { value: "MOMO", label: "Ví MoMo" },
  { value: "VNPAY", label: "VNPay" },
];

export function formatCurrency(amount) {
  const num = Number(amount || 0);
  return num.toLocaleString("vi-VN") + " đ";
}

export function calculateSizePrice(basePrice, size) {
  const price = Number(basePrice || 0);
  if (size === "S") {
    return price > SIZE_PRICE_STEP ? price - SIZE_PRICE_STEP : price;
  }
  if (size === "L") {
    return price + SIZE_PRICE_STEP;
  }
  return price;
}

export function getIceLabel(value) {
  return ICE_OPTIONS.find((item) => item.value === value)?.label || value || "100% Đá";
}

