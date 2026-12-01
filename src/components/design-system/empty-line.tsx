// An empty list is one muted line in the list's place ("Yanıt bekleyen işiniz yok."): no box, no icon, no illustration.
export function EmptyLine({ text }: { text: string }) {
  return <p className="py-3.5 text-body text-ink-muted lg:py-2.5">{text}</p>
}
