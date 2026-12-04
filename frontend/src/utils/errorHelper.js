export function extractApiError(error, fallback = "Đã có lỗi xảy ra") {
  const data = error?.response?.data;
  if (!data) {
    return {
      message: error?.message || fallback,
      fieldErrors: {},
    };
  }
  return {
    message: data.message || data.error || fallback,
    fieldErrors: data.errors && typeof data.errors === "object" ? data.errors : {},
  };
}

