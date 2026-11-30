import strainsData from "@/_data/strains-data.json";
import { CartItem } from "@/_types/cart-types";
import { createStrainSlug } from "@/_lib/utils/slug-utils";
import { calculateDeliveryFee } from "@/_lib/utils/delivery-fee";
import { validateCartStock } from "@/_actions/validate-cart-stock";

type BuildOrderResult =
  | { error: string }
  | {
      error: null;
      items: CartItem[];
      totalPrice: number;
      deliveryFee: number;
      totalWithDelivery: number;
    };

export async function buildOrder(rawCartData: unknown): Promise<BuildOrderResult> {
  let parsed: unknown;

  try {
    parsed = JSON.parse(String(rawCartData));
  } catch {
    return { error: "Invalid cart data" };
  }

  if (!Array.isArray(parsed) || parsed.length === 0) {
    return { error: "Your cart is empty" };
  }

  const requested: { id: string; quantity: number }[] = [];

  for (const entry of parsed) {
    const id = entry?.id;
    const quantity = entry?.quantity;

    if (typeof id !== "string" || !id) {
      return { error: "Invalid cart data" };
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      return { error: "Invalid quantity in cart" };
    }
    if (requested.some((item) => item.id === id)) {
      return { error: "Invalid cart data" };
    }

    requested.push({ id, quantity });
  }

  const totalClones = requested.reduce((sum, item) => sum + item.quantity, 0);
  if (totalClones < 4) {
    return { error: "You must have at least 4 clones in your cart" };
  }

  const stockCheck = await validateCartStock(requested.map((item) => item.id));
  if (!stockCheck.valid) {
    return { error: `Out of stock: ${stockCheck.outOfStockItems.join(", ")}` };
  }

  const items = requested.map(({ id, quantity }) => {
    const strain = strainsData.find((s) => createStrainSlug(s.title) === id)!;
    return {
      id,
      name: strain.title,
      price: strain.price,
      image: strain.images[0],
      quantity,
    };
  });

  const totalPrice = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );
  const deliveryFee = calculateDeliveryFee(totalClones);

  return {
    error: null,
    items,
    totalPrice,
    deliveryFee,
    totalWithDelivery: totalPrice + deliveryFee,
  };
}
