import { useEffect, useState } from "react";
import API from "../api";

export default function Dashboard() {
  const [list, setList] = useState([]);
  const [open, setOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false); // State for the new modal
  const [form, setForm] = useState({ id: "", name: "", email: "", phone: "", department: "" });
  const [createForm, setCreateForm] = useState({ name: "", email: "", phone: "", department: "" });
  const [err, setErr] = useState("");

  const load = async () => {
    setErr("");
    try {
      const data = await API.list();
      setList(data);
    } catch {
      setErr("Failed to load employees");
    }
  };

  useEffect(() => {
    load();
  }, []);

  const logout = async () => {
    try {
      await API.logout();
    } catch {}
    API.clearToken();
    window.location = "/login";
  };

  // --- Modal Controls ---
  const openModal = (e) => { setForm(e); setOpen(true); };
  const close = () => setOpen(false);
  
  const openAddModal = () => setAddModalOpen(true);
  const closeAddModal = () => {
    setCreateForm({ name: "", email: "", phone: "", department: "" }); // Reset form on close
    setAddModalOpen(false);
  };

  const onForm = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));
  const onCreate = (k, v) => setCreateForm((prev) => ({ ...prev, [k]: v }));

  // CREATE
  const create = async (e) => {
    e.preventDefault();
    try {
      await API.create(createForm);
      await load();
      closeAddModal(); // Close modal on success
    } catch (ex) {
      alert("Create failed: " + ex.message);
    }
  };

  // UPDATE
  const update = async () => {
    try {
      await API.update(form.id, form);
      await load();
      close();
    } catch (ex) {
      alert("Update failed: " + ex.message);
    }
  };

  // DELETE
  const remove = async () => {
    if (!window.confirm("Delete this employee?")) return;
    try {
      await API.remove(form.id);
      await load();
      close();
    } catch (ex) {
      alert("Delete failed: " + ex.message);
    }
  };

  return (
    <div style={page}>
      {/* Header */}
      <header style={header}>
        <div style={logo}>
          <IconBriefcase />
          <h1 style={h1}>Employee Dashboard</h1>
        </div>
        <button type="button" onClick={logout} style={btnGhost}>
          <IconLogout /> Logout
        </button>
      </header>

      <main style={mainContent}>
        <div style={leftColumn}>
          {/* Error Message */}
          {err && <div style={errorText}>{err}</div>}

          {/* Employee List Card */}
          <div style={card}>
             <div style={cardHeader}>
                <h2 style={h2}>Current Employees</h2>
                <button type="button" onClick={openAddModal} style={btnPrimary}>
                    <IconPlus /> Add Employee
                </button>
             </div>
             <div style={employeeList}>
              {list.length > 0 ? (
                list.map((e) => (
                  <button key={e.id} style={employeeCard} onClick={() => openModal(e)}>
                    <div style={avatar}>{e.name.charAt(0)}</div>
                    <div style={employeeInfo}>
                      <div style={employeeName}>{e.name}</div>
                      <div style={employeeEmail}>{e.email}</div>
                    </div>
                    <IconChevronRight />
                  </button>
                ))
              ) : (
                <div style={emptyState}>
                  <IconUsers />
                  <p>No employees found.</p>
                  <span>Click "Add Employee" to get started.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal for ADDING Employee */}
      {addModalOpen && (
        <div style={backdrop} onClick={closeAddModal}>
          <form onSubmit={create} style={modal} onClick={(ev) => ev.stopPropagation()}>
            <div style={modalHeader}>
              <h3 style={h3}>Add New Employee</h3>
              <button type="button" onClick={closeAddModal} style={closeButton} aria-label="Close modal"><IconClose/></button>
            </div>
            <div style={grid}>
              <Field label="Name" value={createForm.name} onChange={(v) => onCreate("name", v)} required />
              <Field label="Email" type="email" value={createForm.email} onChange={(v) => onCreate("email", v)} required />
              <Field label="Phone" value={createForm.phone} onChange={(v) => onCreate("phone", v)} />
              <Field label="Department" value={createForm.department} onChange={(v) => onCreate("department", v)} />
            </div>
            <div style={footerBtns}>
              <div style={{flexGrow: 1}}></div>
              <button type="button" onClick={closeAddModal} style={btnGhost}>Cancel</button>
              <button type="submit" style={btnPrimary}>Create Employee</button>
            </div>
          </form>
        </div>
      )}

      {/* Modal for EDITING Employee */}
      {open && (
        <div style={backdrop} onClick={close}>
          <div style={modal} onClick={(ev) => ev.stopPropagation()}>
            <div style={modalHeader}>
              <h3 id="employee-details-title" style={h3}>Edit Employee Details</h3>
              <button onClick={close} style={closeButton} aria-label="Close modal"><IconClose/></button>
            </div>
            <div style={grid}>
              <Field label="Name" value={form.name} onChange={(v) => onForm("name", v)} required />
              <Field label="Email" type="email" value={form.email} onChange={(v) => onForm("email", v)} required />
              <Field label="Phone" value={form.phone} onChange={(v) => onForm("phone", v)} />
              <Field label="Department" value={form.department} onChange={(v) => onForm("department", v)} />
            </div>
            <div style={footerBtns}>
              <button type="button" onClick={remove} style={btnDanger}>
                <IconTrash /> Delete
              </button>
              <div style={{flexGrow: 1}}></div>
              <button type="button" onClick={close} style={btnGhost}>Cancel</button>
              <button type="button" onClick={update} style={btnPrimary}>Save Changes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Reusable Field component (unchanged)
function Field({ label, value, onChange, type = "text", required = false }) {
  const id = `field-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <label htmlFor={id} style={labelStyle}>
      <span style={labelText}>
        {label} {required && <span style={reqStar}>*</span>}
      </span>
      <input id={id} type={type} value={value || ""} onChange={(e) => onChange(e.target.value)} required={required} placeholder={label} style={input} />
    </label>
  );
}

/* ===== SVG Icons ===== */
const IconBriefcase = () => <svg style={icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>;
const IconLogout = () => <svg style={icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>;
const IconPlus = () => <svg style={icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" /></svg>;
const IconChevronRight = () => <svg style={{...icon, color: '#9ca3af'}} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>;
const IconTrash = () => <svg style={icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>;
const IconClose = () => <svg style={icon} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>;
const IconUsers = () => <svg style={{...icon, width: 48, height: 48, color: '#d1d5db', marginBottom: 8}} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21a6 6 0 00-9-5.197m0 0A5.995 5.995 0 003 16v-1a6 6 0 016-6v1a4 4 0 01-4 4h1a4 4 0 100-8z" /></svg>;


/* ===== Styles ===== */
const page = { padding: "24px 32px", maxWidth: 1200, margin: "0 auto", fontFamily: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial", background: "#f9fafb" };
const header = { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, paddingBottom: 16, borderBottom: "1px solid #e5e7eb" };
const logo = { display: "flex", alignItems: "center", gap: 12 };
const h1 = { margin: 0, fontSize: 22, fontWeight: 600, color: "#111827" };
const h2 = { margin: 0, fontSize: 18, fontWeight: 600, color: "#111827", display: "flex", alignItems: "center", gap: 8 };
const h3 = { margin: 0, fontSize: 18, fontWeight: 600, color: "#111827" };
const mainContent = { display: "flex", gap: 24 };
const leftColumn = { flex: 1 };
const card = { background: "#fff", border: "1px solid #e5e7eb", padding: 24, borderRadius: 12, boxShadow: "0 1px 2px rgba(0,0,0,.04)" };
const cardHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 };

// --- THIS IS THE MODIFIED STYLE ---
const grid = { display: "grid", gridTemplateColumns: "1fr", gap: 12 }; // Changed to 1 column

//const right = { display: "flex", justifyContent: "flex-end", marginTop: 16 };
const employeeList = { display: 'flex', flexDirection: 'column', gap: 8 };
const employeeCard = { display: 'flex', alignItems: 'center', gap: 12, width: '100%', padding: '12px 16px', borderRadius: 10, border: '1px solid transparent', textAlign: 'left', background: 'none', cursor: 'pointer', outline: 'none' };
const avatar = { width: 40, height: 40, borderRadius: '50%', background: '#e5e7eb', color: '#4b5563', display: 'grid', placeItems: 'center', fontWeight: 600, fontSize: 16, textTransform: 'uppercase' };
const employeeInfo = { flexGrow: 1 };
const employeeName = { fontWeight: 600, color: '#111827' };
const employeeEmail = { fontSize: 14, color: '#6b7280' };
const emptyState = { textAlign: 'center', padding: '40px 20px', color: '#6b7280' };

const labelStyle = { display: "block", fontSize: 14 };
const labelText = { display: "inline-block", color: "#374151", marginBottom: 6, fontWeight: 500 };
const reqStar = { color: "#ef4444", marginLeft: 4 };
const input = { width: "100%", padding: "10px 12px", border: "1px solid #d1d5db", borderRadius: 8, display: "block", fontSize: 14, outline: "none", transition: "border-color .15s ease, box-shadow .15s ease", boxShadow: "0 1px 0 rgba(0,0,0,.02)" };

const btnBase = { border: "none", padding: "10px 16px", borderRadius: 8, cursor: "pointer", fontSize: 14, transition: "all .15s ease", boxShadow: "0 1px 2px rgba(0,0,0,.05)", display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600 };
const btnPrimary = { ...btnBase, background: "#3b82f6", color: "#fff" };
const btnDanger = { ...btnBase, background: "#ef4444", color: "#fff" };
const btnGhost = { ...btnBase, background: "transparent", color: "#374151", boxShadow: '0 0 0 1px #d1d5db' };
const icon = { width: 18, height: 18 };

const errorText = { color: "#ef4444", background: '#fee2e2', padding: '12px 16px', borderRadius: 8, marginBottom: 16, fontWeight: 500 };

const backdrop = { position: "fixed", inset: 0, background: "rgba(17, 24, 39, .4)", backdropFilter: 'blur(4px)', display: "grid", placeItems: "center", padding: 16, zIndex: 50 };
const modal = { background: "#fff", padding: 24, borderRadius: 12, width: 480, maxWidth: "95vw", boxShadow: "0 20px 25px -5px rgba(0,0,0,.1), 0 10px 10px -5px rgba(0,0,0,.04)" };
const modalHeader = { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 };
const closeButton = { ...btnBase, background: '#f3f4f6', padding: 8 };
const footerBtns = { display: "flex", gap: 8, marginTop: 24, paddingTop: 16, borderTop: '1px solid #e5e7eb' };

/* ===== Interactive Polish via Style Tag ===== */
(() => {
  if (typeof document !== "undefined" && !document.getElementById("dash-polish-v2")) {
    const style = document.createElement("style");
    style.id = "dash-polish-v2";
    style.innerHTML = `
      input:focus { border-color:#3b82f6 !important; box-shadow: 0 0 0 3px rgba(59, 130, 246, .2) !important; }
      button:active { transform: scale(0.98); }
      .employee-card:hover { background: #f3f4f6; }
      .btn-primary:hover { background: #2563eb; }
      .btn-danger:hover { background: #dc2626; }
      .btn-ghost:hover { background: #f3f4f6; border-color: #d1d5db; }
    `;
    document.head.appendChild(style);
    
    setTimeout(() => {
      document.querySelectorAll('button').forEach(btn => {
        if (btn.style.background.includes('rgb(59, 130, 246)')) btn.classList.add('btn-primary');
        if (btn.style.background.includes('rgb(239, 68, 68)')) btn.classList.add('btn-danger');
        if (btn.style.background.includes('transparent')) btn.classList.add('btn-ghost');
        if (Array.from(btn.classList).length === 0 && btn.style.textAlign === 'left') {
          btn.classList.add('employee-card');
        }
      });
    }, 100);
  }
})();