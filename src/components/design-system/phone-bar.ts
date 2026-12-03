// The middle of the phone top bar (ADR-0013 madde 4): between the account (left) and the bell and pencil (right). A
// page's title, or a record's way back, is placed here. A landscape phone (short), whose bar scrolls away, keeps it in
// the page. The offsets follow the bar's own parts: the 44 px account button, and the two 44 px icons with their gap.
export const phoneBarSlot =
  'max-lg:fixed max-lg:top-[env(safe-area-inset-top)] max-lg:right-[calc(var(--edge-right)+6rem)] max-lg:left-[calc(var(--edge-left)+3.25rem)] max-lg:z-30 max-lg:h-14 short:static short:h-auto'
