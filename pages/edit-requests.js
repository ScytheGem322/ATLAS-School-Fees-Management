// Admin request review and Treasurer request history.
function requestsPage() {
  let list = db.requests.filter((request) => {
    let studentName = request.studentId ? student(request.studentId).name : "";
    return (
      `${studentName} ${request.type} ${request.detail}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (filter === "All" || request.status === filter)
    );
  });

  return `${pageHead("Edit requests", "Review student record changes and new fee type requests.")}
    <article class="card">
      <div class="toolbar">
        <input id="search" placeholder="Search requests" value="${esc(search)}">
        <select id="filter">
          <option ${filter === "All" ? "selected" : ""}>All</option>
          <option ${filter === "Pending" ? "selected" : ""}>Pending</option>
          <option ${filter === "Approved" ? "selected" : ""}>Approved</option>
          <option ${filter === "Rejected" ? "selected" : ""}>Rejected</option>
        </select>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Request</th>
              <th>Student</th>
              <th>Type</th>
              <th>Details</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            ${
              list
                .map((request) => {
                  let studentName =
                    request.original?.name ||
                    (request.studentId ? student(request.studentId).name : "—");
                  return `<tr>
                  <td><b>${esc(request.id)}</b></td>
                  <td>${esc(studentName)}${request.studentId ? `<small>${esc(request.studentId)}</small>` : ""}</td>
                  <td>${esc(request.type)}</td>
                  <td>${esc(request.detail)}</td>
                  <td>${dateFmt(request.date)}</td>
                  <td>${badge(request.status)}</td>
                  <td>${request.proposed ? `<button class="link-btn" data-request-view="${esc(request.id)}">Compare</button> ` : ""}${role === "Admin" && request.status === "Pending" ? `<button class="link-btn" data-approve="${esc(request.id)}">Approve</button><button class="link-btn" style="color:var(--red)" data-reject="${esc(request.id)}">Reject</button>` : "—"}</td>
                </tr>`;
                })
                .join("") ||
              '<tr><td colspan="7" class="empty">No requests found.</td></tr>'
            }
          </tbody>
        </table>
      </div>
    </article>`;
}
