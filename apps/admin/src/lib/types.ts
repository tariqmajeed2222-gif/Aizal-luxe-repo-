export type AdminUser = { id: string; email: string; firstName: string; lastName: string; role: string };
export type Category = { id: string; name: string; slug: string; description?: string | null; image?: string | null; sortOrder: number; isActive: boolean; _count?: { products: number } };
export type Collection = { id: string; name: string; slug: string; description?: string | null; image?: string | null; isFeatured: boolean; _count?: { products: number } };
export type Product = {
  id: string; name: string; slug: string; sku: string; description: string; shortDescription: string; fabric?: string | null; careInstructions?: string | null;
  price: string | number; compareAtPrice?: string | number | null; costPrice?: string | number | null; status: string;
  isFeatured: boolean; isNewArrival: boolean; isBestSeller: boolean; badge?: string | null; color?: string | null; colorHex?: string | null;
  images: { id: string; url: string; alt?: string | null }[]; variants: { id: string; size: string; sku: string; isActive: boolean }[];
  inventory?: { quantity: number; reorderLevel: number; location: string; movements?: { id: string; type: string; quantity: number; note?: string | null; createdAt: string }[] } | null;
  category?: Category | null; collection?: Collection | null; categoryId?: string; collectionId?: string | null;
};
export type Customer = { id: string; email: string; firstName: string; lastName: string; phone?: string | null; isActive: boolean; createdAt: string; totalSpent: number; orderCount: number; orders?: any[]; addresses?: any[] };
export type Order = {
  id: string; orderNumber: string; status: string; paymentStatus: string; paymentMethod: string;
  subtotal: string | number; discountTotal: string | number; shippingTotal: string | number; grandTotal: string | number; couponCode?: string | null;
  shippingAddress: string; adminNote?: string | null; customerNote?: string | null; createdAt: string;
  items: { id: string; name: string; size: string; sku: string; image?: string | null; unitPrice: string | number; quantity: number; totalPrice: string | number }[];
  payment?: { method: string; status: string; amount: string | number; transactionId?: string | null; cardLast4?: string | null; paidAt?: string | null; refundedAmount: string | number } | null;
  shipment?: { id: string; carrier: string; trackingNumber: string; status: string; estimatedDelivery?: string | null; deliveredAt?: string | null; events: { id: string; status: string; location?: string | null; note?: string | null; createdAt: string }[] } | null;
  returnRequests?: { id: string; returnNumber: string; status: string; reason: string; description?: string | null; adminNote?: string | null; refundAmount?: string | number | null; createdAt: string }[];
  statusHistory?: { id: string; status: string; note?: string | null; createdAt: string }[];
  user?: { id: string; email: string; firstName: string; lastName: string; phone?: string | null } | null; guestEmail?: string | null; guestPhone?: string | null;
};
export type InventoryItem = { id: string; productId: string; quantity: number; reserved: number; reorderLevel: number; location: string; product: { id: string; name: string; sku: string; price: string | number; images: { url: string }[]; category?: { name: string } }; movements: { id: string; type: string; quantity: number; note?: string | null; createdAt: string }[] };
