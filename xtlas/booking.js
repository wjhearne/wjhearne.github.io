(() => {
  const booking = window.xtlasBooking;
  const link = document.getElementById('booking-link');
  const status = document.getElementById('booking-status');
  if (!link || !status || booking?.ownerApproved !== true) return;
  try {
    const destination = new URL(booking.url);
    if (destination.protocol !== 'https:' || destination.origin !== booking.origin ||
        destination.username || destination.password) return;
    link.href = destination.href;
    link.hidden = false;
    status.hidden = true;
  } catch {
    // The page keeps its non-booking fallback if configuration is absent or invalid.
  }
})();
