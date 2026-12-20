
export const APP_MODE = "spark";

export function createFeatures(mode = "spark") {
  const backend = mode === "blaze";

  return Object.freeze({
    authentication: true,
    emailVerification: true,
    productCatalogue: true,
    searchAI: true,
    shoppingCart: true,
    publicQRVerification: true,
    qrStudio: true,
    whiteLabel: true,

    checkout: backend,
    placeOrder: backend,
    cancelOrder: backend,
    updateOrderStatus: backend,
    productManagement: backend,
    artisanManagement: backend,
    provenanceManagement: backend,
    onlinePayments: false,
    phoneOTP: false
  });
}

export const FEATURES = createFeatures(APP_MODE);

