/** The book is shown unless book.yaml explicitly sets `visible: false`. */
export function isBookVisible(book: { visible?: boolean }): boolean {
  return book.visible !== false;
}
