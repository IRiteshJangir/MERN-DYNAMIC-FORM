import { useEffect, useMemo, useState } from "react";
import { BarChart3, ClipboardList, Copy, Download, Eye, FilePlus2, Pencil, Plus, Save, Trash2 } from "lucide-react";
import { api } from "./services/api";

const emptyForm = {
  title: "Untitled form",
  description: "",
  status: "draft",
  fields: [],
  theme: {
    primaryColor: "#2563eb",
    backgroundColor: "#f8fafc",
    fontFamily: "Inter",
    alignment: "left",
    radius: "soft",
    buttonText: "Submit response"
  }
};

const fieldTypes = [
  ["text", "Text"],
  ["textarea", "Paragraph"],
  ["number", "Number"],
  ["email", "Email"],
  ["date", "Date"],
  ["select", "Dropdown"],
  ["checkbox", "Checkboxes"],
  ["radio", "Radio"],
  ["rating", "Rating"]
];

function App() {
  const [route, setRoute] = useState(() => parseRoute());
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const onPop = () => setRoute(parseRoute());
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  function navigate(path) {
    window.history.pushState({}, "", path);
    setRoute(parseRoute());
  }

  function flash(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2500);
  }

  return (
    <div className="app-shell">
      {notice && <div className="toast">{notice}</div>}
      {route.page !== "public" && (
        <aside className="sidebar">
          <div className="brand">
            <ClipboardList size={30} />
            <div>
              <strong>FormForge</strong>
              <span>No-code forms</span>
            </div>
          </div>
          <button className="nav-button" onClick={() => navigate("/")}>
            <ClipboardList size={18} /> Forms
          </button>
          <button className="nav-button primary" onClick={() => navigate("/builder/new")}>
            <FilePlus2 size={18} /> New form
          </button>
        </aside>
      )}
      <main className={route.page === "public" ? "public-main" : "main-panel"}>
        {route.page === "list" && <FormList navigate={navigate} flash={flash} />}
        {route.page === "builder" && <Builder id={route.id} navigate={navigate} flash={flash} />}
        {route.page === "responses" && <Responses id={route.id} navigate={navigate} />}
        {route.page === "public" && <PublicForm id={route.id} />}
      </main>
    </div>
  );
}

function parseRoute() {
  const [, page, id] = window.location.pathname.split("/");
  if (page === "builder") return { page: "builder", id };
  if (page === "responses") return { page: "responses", id };
  if (page === "f") return { page: "public", id };
  return { page: "list" };
}

function FormList({ navigate, flash }) {
  const [forms, setForms] = useState([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    setForms(await api.listForms());
    setLoading(false);
  }

  useEffect(() => {
    load().catch((error) => flash(error.message));
  }, []);

  async function duplicate(id) {
    await api.duplicateForm(id);
    flash("Form duplicated");
    load();
  }

  async function remove(id) {
    if (!confirm("Delete this form and its responses?")) return;
    await api.deleteForm(id);
    flash("Form deleted");
    load();
  }

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Admin workspace</p>
          <h1>Manage dynamic forms</h1>
        </div>
        <button className="button primary" onClick={() => navigate("/builder/new")}>
          <Plus size={18} /> Create form
        </button>
      </div>
      {loading ? <p>Loading forms...</p> : null}
      <div className="form-grid">
        {forms.map((form) => (
          <article className="form-card" key={form._id}>
            <div className="status-row">
              <span className={`pill ${form.status}`}>{form.status}</span>
              <span>{form.responseCount || 0} responses</span>
            </div>
            <h2>{form.title}</h2>
            <p>{form.description || "No description added yet."}</p>
            <div className="meta">{form.fields.length} fields</div>
            <div className="card-actions">
              <button className="icon-button" title="Edit" onClick={() => navigate(`/builder/${form._id}`)}>
                <Pencil size={18} />
              </button>
              <button className="icon-button" title="Open public form" onClick={() => navigate(`/f/${form._id}`)}>
                <Eye size={18} />
              </button>
              <button className="icon-button" title="Responses" onClick={() => navigate(`/responses/${form._id}`)}>
                <BarChart3 size={18} />
              </button>
              <button className="icon-button" title="Duplicate" onClick={() => duplicate(form._id)}>
                <Copy size={18} />
              </button>
              <button className="icon-button danger" title="Delete" onClick={() => remove(form._id)}>
                <Trash2 size={18} />
              </button>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function Builder({ id, navigate, flash }) {
  const [form, setForm] = useState(emptyForm);
  const isNew = id === "new";

  useEffect(() => {
    if (!isNew) api.getForm(id).then(setForm).catch((error) => flash(error.message));
  }, [id]);

  function updateField(index, patch) {
    setForm((current) => ({
      ...current,
      fields: current.fields.map((field, i) => (i === index ? { ...field, ...patch } : field))
    }));
  }

  function addField(type = "text") {
    const count = form.fields.length + 1;
    setForm((current) => ({
      ...current,
      fields: [
        ...current.fields,
        {
          label: `Question ${count}`,
          name: `question_${count}`,
          type,
          placeholder: "",
          helpText: "",
          required: false,
          options: typeNeedsOptions(type) ? [{ label: "Option 1", value: "Option 1" }] : [],
          width: "full"
        }
      ]
    }));
  }

  function removeField(index) {
    setForm((current) => ({ ...current, fields: current.fields.filter((_, i) => i !== index) }));
  }

  async function save(status = form.status) {
    const payload = { ...form, status };
    const saved = isNew ? await api.createForm(payload) : await api.updateForm(id, payload);
    flash(status === "published" ? "Form published" : "Form saved");
    navigate(`/builder/${saved._id}`);
  }

  return (
    <section className="builder-layout">
      <div className="builder-main">
        <div className="page-header compact">
          <div>
            <p className="eyebrow">Builder</p>
            <h1>{isNew ? "Create form" : "Edit form"}</h1>
          </div>
          <div className="button-row">
            {!isNew && (
              <button className="button ghost" onClick={() => navigate(`/f/${id}`)}>
                <Eye size={18} /> Preview
              </button>
            )}
            <button className="button" onClick={() => save("draft")}>
              <Save size={18} /> Save draft
            </button>
            <button className="button primary" onClick={() => save("published")}>
              Publish
            </button>
          </div>
        </div>

        <div className="editor-card">
          <label>Form title</label>
          <input value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          <label>Description</label>
          <textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </div>

        <div className="field-toolbar">
          {fieldTypes.map(([type, label]) => (
            <button key={type} onClick={() => addField(type)}>
              <Plus size={16} /> {label}
            </button>
          ))}
        </div>

        {form.fields.map((field, index) => (
          <FieldEditor key={`${field.name}-${index}`} field={field} index={index} updateField={updateField} removeField={removeField} />
        ))}
      </div>
      <aside className="settings-panel">
        <h2>Design</h2>
        <label>Primary color</label>
        <input type="color" value={form.theme.primaryColor} onChange={(e) => setTheme(setForm, "primaryColor", e.target.value)} />
        <label>Background</label>
        <input type="color" value={form.theme.backgroundColor} onChange={(e) => setTheme(setForm, "backgroundColor", e.target.value)} />
        <label>Font</label>
        <select value={form.theme.fontFamily} onChange={(e) => setTheme(setForm, "fontFamily", e.target.value)}>
          <option>Inter</option>
          <option>Arial</option>
          <option>Georgia</option>
          <option>Verdana</option>
        </select>
        <label>Alignment</label>
        <select value={form.theme.alignment} onChange={(e) => setTheme(setForm, "alignment", e.target.value)}>
          <option value="left">Left</option>
          <option value="center">Center</option>
        </select>
        <label>Shape</label>
        <select value={form.theme.radius} onChange={(e) => setTheme(setForm, "radius", e.target.value)}>
          <option value="soft">Rounded</option>
          <option value="square">Square</option>
        </select>
        <label>Button text</label>
        <input value={form.theme.buttonText} onChange={(e) => setTheme(setForm, "buttonText", e.target.value)} />
      </aside>
    </section>
  );
}

function FieldEditor({ field, index, updateField, removeField }) {
  function updateOptions(value) {
    const options = value
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({ label: line, value: line }));
    updateField(index, { options });
  }

  return (
    <div className="editor-card field-editor">
      <div className="field-editor-head">
        <strong>Field {index + 1}</strong>
        <button className="icon-button danger" title="Remove field" onClick={() => removeField(index)}>
          <Trash2 size={18} />
        </button>
      </div>
      <div className="two-col">
        <label>
          Label
          <input value={field.label} onChange={(e) => updateField(index, { label: e.target.value })} />
        </label>
        <label>
          Type
          <select value={field.type} onChange={(e) => updateField(index, { type: e.target.value, options: typeNeedsOptions(e.target.value) ? field.options : [] })}>
            {fieldTypes.map(([type, label]) => (
              <option key={type} value={type}>{label}</option>
            ))}
          </select>
        </label>
        <label>
          Field key
          <input value={field.name} onChange={(e) => updateField(index, { name: e.target.value.replace(/[^a-zA-Z0-9_]/g, "_") })} />
        </label>
        <label>
          Width
          <select value={field.width} onChange={(e) => updateField(index, { width: e.target.value })}>
            <option value="full">Full row</option>
            <option value="half">Half row</option>
          </select>
        </label>
      </div>
      <label>Placeholder</label>
      <input value={field.placeholder} onChange={(e) => updateField(index, { placeholder: e.target.value })} />
      <label>Help text</label>
      <input value={field.helpText} onChange={(e) => updateField(index, { helpText: e.target.value })} />
      {typeNeedsOptions(field.type) && (
        <label>
          Options, one per line
          <textarea value={(field.options || []).map((option) => option.label).join("\n")} onChange={(e) => updateOptions(e.target.value)} />
        </label>
      )}
      <label className="check-line">
        <input type="checkbox" checked={field.required} onChange={(e) => updateField(index, { required: e.target.checked })} />
        Required field
      </label>
    </div>
  );
}

function PublicForm({ id }) {
  const [form, setForm] = useState(null);
  const [answers, setAnswers] = useState({});
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getPublicForm(id).then(setForm).catch((err) => setError(err.message));
  }, [id]);

  async function submit(event) {
    event.preventDefault();
    try {
      await api.submitResponse(id, answers);
      setDone(true);
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !form) return <div className="public-card"><h1>{error}</h1></div>;
  if (!form) return <div className="public-card"><p>Loading form...</p></div>;
  if (done) return <div className="public-card success"><h1>Thank you</h1><p>Your response has been submitted.</p></div>;

  const style = {
    "--primary": form.theme.primaryColor,
    "--surface": form.theme.backgroundColor,
    fontFamily: form.theme.fontFamily,
    textAlign: form.theme.alignment
  };

  return (
    <div className={`public-page ${form.theme.radius}`} style={style}>
      <form className="public-card" onSubmit={submit}>
        <h1>{form.title}</h1>
        <p>{form.description}</p>
        <div className="public-fields">
          {form.fields.map((field) => (
            <RenderField key={field.name} field={field} value={answers[field.name]} setValue={(value) => setAnswers({ ...answers, [field.name]: value })} />
          ))}
        </div>
        {error && <p className="error-text">{error}</p>}
        <button className="submit-button">{form.theme.buttonText}</button>
      </form>
    </div>
  );
}

function RenderField({ field, value, setValue }) {
  const shared = { required: field.required, value: value || "", placeholder: field.placeholder, onChange: (e) => setValue(e.target.value) };
  return (
    <label className={`render-field ${field.width}`}>
      <span>{field.label}{field.required ? " *" : ""}</span>
      {field.type === "textarea" && <textarea {...shared} />}
      {["text", "number", "email", "date"].includes(field.type) && <input type={field.type} {...shared} />}
      {field.type === "select" && (
        <select required={field.required} value={value || ""} onChange={(e) => setValue(e.target.value)}>
          <option value="">Select an option</option>
          {field.options.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      )}
      {field.type === "radio" && <ChoiceList field={field} value={value} setValue={setValue} />}
      {field.type === "checkbox" && <ChoiceList field={field} value={value || []} setValue={setValue} multiple />}
      {field.type === "rating" && <Rating value={value} setValue={setValue} />}
      {field.helpText && <small>{field.helpText}</small>}
    </label>
  );
}

function ChoiceList({ field, value, setValue, multiple = false }) {
  return (
    <div className="choice-list">
      {field.options.map((option) => (
        <label key={option.value}>
          <input
            type={multiple ? "checkbox" : "radio"}
            name={field.name}
            checked={multiple ? value.includes(option.value) : value === option.value}
            onChange={(e) => {
              if (!multiple) return setValue(option.value);
              setValue(e.target.checked ? [...value, option.value] : value.filter((item) => item !== option.value));
            }}
          />
          {option.label}
        </label>
      ))}
    </div>
  );
}

function Rating({ value, setValue }) {
  return (
    <div className="rating">
      {[1, 2, 3, 4, 5].map((score) => (
        <button type="button" className={Number(value) >= score ? "active" : ""} key={score} onClick={() => setValue(score)}>
          {score}
        </button>
      ))}
    </div>
  );
}

function Responses({ id, navigate }) {
  const [form, setForm] = useState(null);
  const [responses, setResponses] = useState([]);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    Promise.all([api.getForm(id), api.getResponses(id), api.getSummary(id)]).then(([formData, responseData, summaryData]) => {
      setForm(formData);
      setResponses(responseData);
      setSummary(summaryData);
    });
  }, [id]);

  const fields = form?.fields || [];
  const latest = useMemo(() => responses.slice(0, 8), [responses]);

  if (!form) return <p>Loading responses...</p>;

  return (
    <section>
      <div className="page-header">
        <div>
          <p className="eyebrow">Responses</p>
          <h1>{form.title}</h1>
        </div>
        <div className="button-row">
          <button className="button ghost" onClick={() => navigate(`/builder/${id}`)}>Edit form</button>
          <a className="button primary" href={api.downloadUrl(id)}>
            <Download size={18} /> CSV
          </a>
        </div>
      </div>
      <div className="stats-grid">
        <div><strong>{summary?.totalResponses || 0}</strong><span>Total responses</span></div>
        <div><strong>{fields.length}</strong><span>Questions</span></div>
        <div><strong>{form.status}</strong><span>Status</span></div>
      </div>
      <div className="analytics-grid">
        {summary?.summary.map((item) => (
          <article className="analysis-card" key={item.name}>
            <h3>{item.label}</h3>
            <p>{item.answered} answered</p>
            {Object.entries(item.optionCounts).slice(0, 5).map(([label, count]) => (
              <div className="bar-row" key={label}>
                <span>{label}</span>
                <meter min="0" max={summary.totalResponses || 1} value={count} />
                <b>{count}</b>
              </div>
            ))}
          </article>
        ))}
      </div>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Submitted</th>
              {fields.map((field) => <th key={field.name}>{field.label}</th>)}
            </tr>
          </thead>
          <tbody>
            {latest.map((response) => (
              <tr key={response._id}>
                <td>{new Date(response.submittedAt).toLocaleString()}</td>
                {fields.map((field) => <td key={field.name}>{formatAnswer(response.answers[field.name])}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function typeNeedsOptions(type) {
  return ["select", "checkbox", "radio"].includes(type);
}

function setTheme(setForm, key, value) {
  setForm((current) => ({ ...current, theme: { ...current.theme, [key]: value } }));
}

function formatAnswer(value) {
  if (Array.isArray(value)) return value.join(", ");
  return value ?? "";
}

export default App;
