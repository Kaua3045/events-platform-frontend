export const useCart = (userId: string = "non-exists") => {
  const cart = useState("cart", () => ({ items: [] as any[] }));

  async function loadCart() {
    cart.value = await $fetch(`/api/cart/${userId}`);
  }

  async function addItem(item: any) {
    const existing = cart.value.items.find((i) => i.ticketId === item.ticketId);
    if (existing) {
      existing.quantity += item.quantity;
    } else {
      cart.value.items.push(item);
    }
    await saveCart();
  }

  async function removeItem(ticketId: string) {
    cart.value.items = cart.value.items.filter((i) => i.ticketId !== ticketId);
    await saveCart();
  }

  async function clear() {
    cart.value.items = [];
    await $fetch(`/api/cart/${userId}`, { method: "DELETE" });
  }

  async function saveCart() {
    await $fetch(`/api/cart/${userId}`, {
      method: "POST",
      body: cart.value,
    });
  }

  return {
    cart,
    loadCart,
    addItem,
    removeItem,
    clear,
  };
};
