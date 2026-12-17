/* Pure library rules. No page or DOM code lives in this file. */
(function (root) {
  "use strict";
  const MAX_LOANS = 3;
  const LOAN_DAYS = 14;

  function addDays(dateString, days) {
    const d = new Date(dateString + "T12:00:00");
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }
  function activeLoansForMember(loans, memberId) {
    return loans.filter(x => x.member_id === memberId && !x.returned_at);
  }
  function availableCopies(book, loans) {
    const active = loans.filter(x => x.book_id === book.id && !x.returned_at).length;
    return Math.max(0, Number(book.copies) - active);
  }
  function canBorrow(book, member, loans) {
    if (!book || !member) return { ok:false, reason:"Выберите книгу и читателя." };
    if (availableCopies(book, loans) < 1) return { ok:false, reason:"Нет свободных экземпляров. Читателя можно добавить в очередь." };
    if (activeLoansForMember(loans, member.id).length >= MAX_LOANS) return { ok:false, reason:"У читателя уже 3 активные книги." };
    return { ok:true, reason:"" };
  }
  function makeLoan(book, member, loans, today) {
    const check = canBorrow(book, member, loans);
    if (!check.ok) throw new Error(check.reason);
    return { id: "loan_" + Date.now() + "_" + Math.random().toString(36).slice(2,7),
      book_id:book.id, member_id:member.id, borrowed_at:today, due_date:addDays(today, LOAN_DAYS), returned_at:null };
  }
  function isOverdue(loan, today) {
    return !loan.returned_at && loan.due_date < today;
  }
  function enqueue(book, member, waitingList) {
    if (waitingList.some(x => x.book_id === book.id && x.member_id === member.id && !x.fulfilled_at))
      throw new Error("Этот читатель уже ожидает данную книгу.");
    return { id:"wait_" + Date.now() + "_" + Math.random().toString(36).slice(2,7),
      book_id:book.id, member_id:member.id, requested_at:new Date().toISOString(), fulfilled_at:null };
  }
  function nextWaiting(bookId, waitingList) {
    return waitingList.filter(x => x.book_id === bookId && !x.fulfilled_at)
      .sort((a,b) => a.requested_at.localeCompare(b.requested_at))[0] || null;
  }
  function validateBook(title, author, copies) {
    return Boolean(title.trim() && author.trim() && Number.isInteger(Number(copies)) && Number(copies) > 0);
  }
  const api = { MAX_LOANS, LOAN_DAYS, addDays, activeLoansForMember, availableCopies, canBorrow, makeLoan, isOverdue, enqueue, nextWaiting, validateBook };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.LibraryLogic = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
