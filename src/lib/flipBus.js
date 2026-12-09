// Holds the GSAP Flip state of the "preview" card in the sign form, so the
// wall can animate the freshly-added signature flying from the form into place.
let pending = null;

export const setPendingFlip = (id, state) => {
  pending = { id, state };
};

export const takePendingFlip = (id) => {
  if (pending && pending.id === id) {
    const s = pending.state;
    pending = null;
    return s;
  }
  return null;
};
