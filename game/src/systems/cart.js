// Bobbin cart: rolls back and forth along a rail and blocks sight and movement.
export function initCart(def) {
  return {
    x: def.x,
    y: def.y,
    w: def.w ?? 78,
    h: def.h ?? 44,
    x0: def.x0,
    x1: def.x1,
    dir: def.dir ?? 1,
    speed: def.speed ?? 30,
    rolling: def.rolling ?? true,
    bob: 0,
  };
}

export function updateCart(cart, dt, state) {
  if (!cart) return;
  if (state.frozen) return;
  if (!cart.rolling) return;
  cart.x += cart.dir * cart.speed * dt;
  cart.bob += dt * 5;
  if (cart.x >= cart.x1) {
    cart.x = cart.x1;
    cart.dir = -1;
  } else if (cart.x <= cart.x0) {
    cart.x = cart.x0;
    cart.dir = 1;
  }
}
