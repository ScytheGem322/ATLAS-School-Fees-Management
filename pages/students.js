// Students page view.
function studentsPage() {
  let list = db.students.filter(
    (studentRecord) =>
      String(studentRecord.id).includes(search.trim()) &&
      (filter === "All" || balanceStatus(studentRecord) === filter) &&
      (yearFilter === "All" ||
        Number(studentRecord.year) === Number(yearFilter)),
  );
  let actions =
    role === "Admin"
      ? '<button class="btn outline" data-action="import-students">Import CSV</button><button class="btn" data-action="add-student">+ Add student</button>'
      : "";

  return `${pageHead("Students", "View student records and fee status.", actions)}
    <article class="card">
      <div class="toolbar">
        <input id="search" placeholder="Search by student ID only" value="${esc(search)}">
        <select id="filter">
          <option value="All" ${filter === "All" ? "selected" : ""}>All fee statuses</option>
          <option value="Paid" ${filter === "Paid" ? "selected" : ""}>Paid</option>
          <option value="Partial" ${filter === "Partial" ? "selected" : ""}>Partial</option>
          <option value="Unpaid" ${filter === "Unpaid" ? "selected" : ""}>Unpaid</option>
        </select>
        <select id="year-filter" onchange="yearFilter=this.value;render()">
          <option value="All" ${yearFilter === "All" ? "selected" : ""}>All years</option>
          ${[1, 2, 3, 4]
            .map(
              (year) =>
                `<option value="${year}" ${Number(yearFilter) === year ? "selected" : ""}>Year ${year}</option>`,
            )
            .join("")}
        </select>
        <span class="subtle" style="margin-left:auto;font-size:11px">${list.length} records</span>
      </div>
      ${tableStudents(list)}
    </article>`;
}
