"use client";

import { useState } from "react";

type IncidentType = "hogar" | "auto";
type ChatEntry = {
  role: "assistant" | "user";
  text: string;
};
type FileStatus = "found" | "pending" | "ok" | "error";
type FileRequirement = {
  id: string;
  title: string;
  hint: string;
  required: boolean;
  goodExample: string;
  badExample: string;
  status: FileStatus;
  note: string;
};
type Customer = {
  dni: string;
  name: string;
  policies: Record<
    IncidentType,
    {
      id: string;
      label: string;
      coverage: string;
      status: string;
      foundFiles: string[];
    }
  >;
};

const mockCustomers: Record<string, Customer> = {
  "45437166": {
    dni: "45437166",
    name: "Valentina Rossi",
    policies: {
      auto: {
        id: "AUT-7781",
        label: "Auto todo riesgo con franquicia",
        coverage: "Cubre granizo, choque, robo, terceros y grua",
        status: "Activa",
        foundFiles: ["poliza", "cedula"],
      },
      hogar: {
        id: "HOG-4458",
        label: "Hogar protegido plus",
        coverage: "Cubre robo, incendio, daños por agua y cristales",
        status: "Activa",
        foundFiles: ["inventario", "factura"],
      },
    },
  },
  "30111222": {
    dni: "30111222",
    name: "Mariano Sosa",
    policies: {
      auto: {
        id: "AUT-1290",
        label: "Responsabilidad civil",
        coverage: "Cubre terceros. No cubre granizo ni daños propios",
        status: "Activa",
        foundFiles: ["poliza"],
      },
      hogar: {
        id: "HOG-9812",
        label: "Hogar base",
        coverage: "Cubre robo con denuncia y comprobantes declarados",
        status: "Activa",
        foundFiles: ["inventario"],
      },
    },
  },
  "40999888": {
    dni: "40999888",
    name: "Brenda Alvarez",
    policies: {
      auto: {
        id: "AUT-5532",
        label: "Auto premium",
        coverage: "Cubre choque, robo, incendio, granizo y asistencia",
        status: "Vencida",
        foundFiles: ["poliza", "cedula"],
      },
      hogar: {
        id: "HOG-3320",
        label: "Hogar premium",
        coverage: "Cubre robo, electrodomesticos, cristales y daños por agua",
        status: "Activa",
        foundFiles: ["inventario", "factura", "fotos"],
      },
    },
  },
};

const flows = {
  hogar: {
    label: "Hogar",
    title: "Reportar algo que paso en casa",
    questions: [
      "Perfecto. Contame tranqui qué pasó en tu casa.",
      "Bien, te sigo. ¿Cuándo pasó o cuándo te diste cuenta?",
      "¿Qué cosas fueron robadas o dañadas? Si te acordás marca, modelo o valor aproximado, sumalo.",
      "Te habilité Archivos a la derecha para sumar fotos, denuncia o comprobantes. También podés decirme por acá si ya cargaste algo.",
      "Genial, con eso ya tengo bastante. ¿Querés agregar algún detalle antes de armar el borrador?",
    ],
    files: [
      {
        id: "fotos",
        title: "Fotos del lugar o del objeto",
        hint: "Subí fotos generales y de cerca.",
        required: true,
        goodExample: "demo_hogar_fotos_robo_ok.jpg",
        badExample: "demo_hogar_fotos_robo_m.jpg",
      },
      {
        id: "denuncia",
        title: "Denuncia policial",
        hint: "Si fue robo, puede quedar pendiente pero ayuda mucho.",
        required: false,
        goodExample: "demo_hogar_denuncia_ok.pdf",
        badExample: "demo_hogar_denuncia_m.pdf",
      },
      {
        id: "factura",
        title: "Factura o comprobante",
        hint: "Si ya estaba en la base, aparece marcado.",
        required: false,
        goodExample: "demo_hogar_factura_notebook_ok.pdf",
        badExample: "demo_hogar_factura_incompleta_m.pdf",
      },
      {
        id: "inventario",
        title: "Inventario declarado",
        hint: "Se busca automaticamente en documentos previos.",
        required: false,
        goodExample: "demo_hogar_inventario_ok.pdf",
        badExample: "demo_hogar_inventario_m.pdf",
      },
    ],
  },
  auto: {
    label: "Auto",
    title: "Reportar un choque o daño del auto",
    questions: [
      "Perfecto. Contame qué pasó con el auto.",
      "Gracias. ¿Cuándo pasó y en qué zona fue?",
      "Pasame la patente de tu auto. Y si hubo otro vehículo involucrado, también la patente o los datos que tengas.",
      "Te habilité Archivos a la derecha para sumar fotos del daño o presupuesto. También podés decirme por acá si ya cargaste algo.",
      "Buenísimo. ¿El auto puede circular o necesitás grúa/asistencia?",
    ],
    files: [
      {
        id: "fotos",
        title: "Fotos del daño",
        hint: "Frente, lateral, patente y detalle del impacto o granizo.",
        required: true,
        goodExample: "demo_auto_fotos_granizo_ok.jpg",
        badExample: "demo_auto_fotos_granizo_m.jpg",
      },
      {
        id: "cedula",
        title: "Cédula verde",
        hint: "Se busca automáticamente si ya está cargada.",
        required: false,
        goodExample: "demo_auto_cedula_ok.pdf",
        badExample: "demo_auto_cedula_m.pdf",
      },
      {
        id: "poliza",
        title: "Póliza vigente",
        hint: "Se consulta en la base de pólizas.",
        required: false,
        goodExample: "demo_auto_poliza_ok.pdf",
        badExample: "demo_auto_poliza_vencida_m.pdf",
      },
      {
        id: "presupuesto",
        title: "Presupuesto o acta",
        hint: "Opcional. Lo podés sumar después.",
        required: false,
        goodExample: "demo_auto_presupuesto_chapa_ok.pdf",
        badExample: "demo_auto_presupuesto_ilegible_m.pdf",
      },
    ],
  },
};

const initialMessage = "Hola, ¿con qué necesitás ayuda: auto u hogar?";

function detectIncidentType(text: string): IncidentType | null {
  const lower = text.toLowerCase();
  if (lower.includes("hogar") || lower.includes("casa") || lower.includes("robo")) {
    return "hogar";
  }
  if (
    lower.includes("auto") ||
    lower.includes("vehiculo") ||
    lower.includes("vehículo") ||
    lower.includes("choque") ||
    lower.includes("granizo")
  ) {
    return "auto";
  }
  return null;
}

function normalizeDni(text: string) {
  return text.replace(/\D/g, "");
}

function buildFiles(type: IncidentType, customer: Customer): FileRequirement[] {
  const foundFiles = customer.policies[type].foundFiles;
  return flows[type].files.map((file) => {
    const found = foundFiles.includes(file.id);
    return {
      ...file,
      status: found ? "found" : "pending",
      note: found ? "Ya estaba guardado" : file.required ? "Pendiente" : "Opcional",
    };
  });
}

function isBadDemoFile(fileName?: string) {
  if (!fileName) return false;
  const baseName = fileName.toLowerCase().replace(/\.[^.]+$/, "");
  return baseName.endsWith("_m");
}

function fileStatusLabel(status: FileStatus) {
  if (status === "found") return "Encontrado";
  if (status === "ok") return "Cargado";
  if (status === "error") return "Revisar";
  return "Pendiente";
}

function statusSymbol(status: FileStatus) {
  if (status === "found" || status === "ok") return "✓";
  if (status === "error") return "×";
  return "•";
}

function detectUploadId(text: string, files: FileRequirement[]) {
  const lower = text.toLowerCase();
  if (lower.includes("foto")) return "fotos";
  if (lower.includes("denuncia")) return "denuncia";
  if (lower.includes("factura") || lower.includes("comprobante")) return "factura";
  if (lower.includes("presupuesto") || lower.includes("acta")) return "presupuesto";
  return files.find((file) => file.status === "pending")?.id ?? files[0]?.id;
}

export default function Home() {
  const [incidentType, setIncidentType] = useState<IncidentType | null>(null);
  const [dni, setDni] = useState("");
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [message, setMessage] = useState("");
  const [step, setStep] = useState(0);
  const [files, setFiles] = useState<FileRequirement[]>([]);
  const [chatLog, setChatLog] = useState<ChatEntry[]>([
    { role: "assistant", text: initialMessage },
  ]);

  const flow = incidentType ? flows[incidentType] : null;
  const policy = incidentType && customer ? customer.policies[incidentType] : null;
  const filesOpen = Boolean(customer && step >= 3);

  function resetForType(type: IncidentType, userText: string) {
    setIncidentType(type);
    setCustomer(null);
    setDni("");
    setFiles([]);
    setStep(0);
    setChatLog([
      { role: "assistant", text: initialMessage },
      { role: "user", text: userText },
      {
        role: "assistant",
        text: `Perfecto, vamos con ${flows[type].label.toLowerCase()}. Pasame tu DNI así busco tu póliza.`,
      },
    ]);
  }

  function startFlow(type: IncidentType) {
    resetForType(type, flows[type].label);
  }

  function markFile(fileId: string, status: FileStatus, note: string) {
    setFiles((current) =>
      current.map((file) => (file.id === fileId ? { ...file, status, note } : file)),
    );
  }

  function handleFileInput(fileId: string, fileName?: string) {
    const badFile = isBadDemoFile(fileName);
    markFile(
      fileId,
      badFile ? "error" : "ok",
      badFile ? "No se pudo validar. Volvé a cargarlo." : "Archivo recibido",
    );
  }

  function sendMessage() {
    const cleanText = message.trim();
    if (!cleanText) return;

    if (!incidentType) {
      const detected = detectIncidentType(cleanText);
      if (!detected) {
        setChatLog((current) => [
          ...current,
          { role: "user", text: cleanText },
          {
            role: "assistant",
            text: "Te ayudo. ¿Es algo del auto o de tu casa?",
          },
        ]);
        setMessage("");
        return;
      }

      resetForType(detected, cleanText);
      setMessage("");
      return;
    }

    if (!customer) {
      const parsedDni = normalizeDni(cleanText);
      if (parsedDni.length < 7) {
        setChatLog((current) => [
          ...current,
          { role: "user", text: cleanText },
          {
            role: "assistant",
            text: "Ese DNI me quedó incompleto. Pasámelo solo con números.",
          },
        ]);
        setMessage("");
        return;
      }

      const foundCustomer = mockCustomers[parsedDni] ?? mockCustomers["45437166"];
      const foundPolicy = foundCustomer.policies[incidentType];
      setDni(parsedDni);
      setCustomer(foundCustomer);
      setFiles(buildFiles(incidentType, foundCustomer));
      setStep(0);
      setChatLog((current) => [
        ...current,
        { role: "user", text: cleanText },
        {
          role: "assistant",
          text: `Gracias, ${foundCustomer.name}. Encontré tu póliza ${foundPolicy.id}, está ${foundPolicy.status.toLowerCase()} y ${foundPolicy.coverage.toLowerCase()}. ${flows[incidentType].questions[0]}`,
        },
      ]);
      setMessage("");
      return;
    }

    const lower = cleanText.toLowerCase();
    const uploadMention =
      lower.includes("carg") || lower.includes("subi") || lower.includes("subí");

    if (filesOpen && uploadMention) {
      const fileId = detectUploadId(cleanText, files);
      const badUpload = lower.includes("_m") || lower.includes("mal");
      markFile(fileId, badUpload ? "error" : "ok", badUpload ? "No se pudo validar. Volvé a cargarlo." : "Archivo recibido");
      setChatLog((current) => [
        ...current,
        { role: "user", text: cleanText },
        {
          role: "assistant",
          text: badUpload
            ? "Ese archivo no pasó la validación. Te lo marqué en rojo para que lo recargues."
            : "Genial, lo dejé marcado como recibido. Si tenés otro archivo, podés cargarlo ahí mismo.",
        },
      ]);
      setMessage("");
      return;
    }

    const nextStep = Math.min(step + 1, flows[incidentType].questions.length);
    const finished = step >= flows[incidentType].questions.length - 1;
    setChatLog((current) => [
      ...current,
      { role: "user", text: cleanText },
      {
        role: "assistant",
        text: finished
          ? "Listo, con esto ya puedo armar el borrador del reclamo. Si querés, revisá los archivos y después lo dejamos listo para enviar."
          : flows[incidentType].questions[nextStep],
      },
    ]);
    setStep(nextStep);
    setMessage("");
  }

  return (
    <main className="claim-shell">
      <header className="welcome">
        <nav className="topbar" aria-label="Navegacion principal">
          <div className="brand-lockup">
            <span className="brand-mark">SH</span>
            <strong>SeguroHub</strong>
          </div>
          <span className="draft-pill">Reporte asistido</span>
        </nav>

        <div className="welcome-copy">
          <p className="eyebrow">Reportar siniestro</p>
          <h1>Contanos que pasó.</h1>
          <p>
            Podés escribir como si estuvieras hablando con una persona. Si hay
            que adjuntar algo, te lo mostramos al costado.
          </p>
        </div>

        <div className="start-options" aria-label="Elegir tipo de siniestro">
          <button
            className={incidentType === "hogar" ? "selected" : ""}
            onClick={() => startFlow("hogar")}
            type="button"
          >
            <span>Hogar</span>
            <strong>Robo, rotura o daño en casa</strong>
          </button>
          <button
            className={incidentType === "auto" ? "selected" : ""}
            onClick={() => startFlow("auto")}
            type="button"
          >
            <span>Auto</span>
            <strong>Choque, robo o daño del vehículo</strong>
          </button>
        </div>
      </header>

      <section className="claim-workspace" aria-label="Reporte guiado">
        <section className="conversation-card" aria-label="Conversacion del reporte">
          <div className="card-heading">
            <div>
              <p className="eyebrow">Asistente</p>
              <h2>{flow ? flow.title : "Podés escribir hogar o auto para empezar"}</h2>
            </div>
          </div>

          <div className="chat-log">
            {chatLog.map((entry, index) => (
              <div className={`message ${entry.role}`} key={`${entry.role}-${index}`}>
                {entry.text}
              </div>
            ))}
          </div>

          <form
            className="chat-input"
            onSubmit={(event) => {
              event.preventDefault();
              sendMessage();
            }}
          >
            <input
              aria-label="Escribir respuesta"
              onChange={(event) => setMessage(event.target.value)}
              placeholder={
                !incidentType
                  ? "Escribí hogar, casa, auto o choque..."
                  : !customer
                    ? "Escribí tu DNI..."
                    : "Escribí tu respuesta..."
              }
              value={message}
            />
            <button type="submit">Enviar</button>
          </form>
        </section>

        <aside className="side-panel" aria-label="Carga de datos y archivos">
          <section className="panel identity-panel">
            <div className="card-heading compact">
              <div>
                <p className="eyebrow">Consulta asegurado</p>
                <h2>{customer ? "Cliente y póliza encontrados" : "Datos del asegurado"}</h2>
              </div>
            </div>
            <div className="draft-list">
              <div>
                <span>DNI</span>
                <strong>{dni || "Pendiente"}</strong>
              </div>
              <div>
                <span>Cliente</span>
                <strong>{customer ? customer.name : "Sin consultar"}</strong>
              </div>
              <div>
                <span>Póliza</span>
                <strong>{policy ? policy.id : "Pendiente"}</strong>
              </div>
              <div>
                <span>Estado</span>
                <strong>{policy ? policy.status : "Pendiente"}</strong>
              </div>
            </div>
          </section>

          <section className="panel">
            <div className="card-heading compact">
              <div>
                <p className="eyebrow">Archivos</p>
                <h2>
                  {filesOpen ? "Adjuntá o revisá archivos" : "Todavía no hace falta subir nada"}
                </h2>
              </div>
            </div>

            {filesOpen ? (
              <div className="upload-stack">
                {files.map((file) => (
                  <article className={`upload-box ${file.status}`} key={file.id}>
                    <label>
                      <input
                        aria-label={file.title}
                        onChange={(event) =>
                          handleFileInput(file.id, event.target.files?.[0]?.name)
                        }
                        type="file"
                      />
                      <span>
                        {statusSymbol(file.status)} {fileStatusLabel(file.status)}
                      </span>
                      <strong>{file.title}</strong>
                      <small>{file.note || file.hint}</small>
                    </label>
                    <small className="demo-file-name">
                      Ejemplos: {file.goodExample} / {file.badExample}
                    </small>
                  </article>
                ))}
              </div>
            ) : (
              <div className="empty-upload">
                <strong>Primero seguimos por chat.</strong>
                <span>
                  Cuando necesitemos evidencia, se activan acá los archivos concretos.
                </span>
              </div>
            )}
          </section>
        </aside>
      </section>
    </main>
  );
}
