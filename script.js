// Agenda Fácil — dados de exemplo (fictícios, para demonstração)
const SERVICOS = [
  { id: "clinica-geral", nome: "Consulta — Clínica Geral", duracao: 30, preco: 150, icone: "🩺", desc: "Check-up, prevenção e acompanhamento de rotina." },
  { id: "cardiologia", nome: "Consulta — Cardiologia", duracao: 40, preco: 200, icone: "❤️", desc: "Avaliação do coração e controle da pressão." },
  { id: "pediatria", nome: "Consulta — Pediatria", duracao: 30, preco: 180, icone: "👶", desc: "Acompanhamento do crescimento e vacinas." },
  { id: "ginecologia", nome: "Consulta — Ginecologia", duracao: 40, preco: 180, icone: "🌸", desc: "Saúde da mulher, prevenção e exames de rotina." },
  { id: "checkup", nome: "Check-up Completo", duracao: 60, preco: 350, icone: "✅", desc: "Avaliação completa com exames de rotina." },
  { id: "retorno", nome: "Retorno", duracao: 20, preco: 100, icone: "↩️", desc: "Retorno de consulta para revisão de exames." },
];

const PROFISSIONAIS = [
  { id: "ana", nome: "Dra. Ana Ribeiro", especialidade: "Clínica Geral", servicos: ["clinica-geral", "checkup", "retorno"] },
  { id: "carlos", nome: "Dr. Carlos Mendes", especialidade: "Cardiologia", servicos: ["cardiologia", "checkup", "retorno"] },
  { id: "beatriz", nome: "Dra. Beatriz Lima", especialidade: "Pediatria", servicos: ["pediatria", "checkup", "retorno"] },
  { id: "camila", nome: "Dra. Camila Souza", especialidade: "Ginecologia", servicos: ["ginecologia", "checkup", "retorno"] },
];

// Horários de funcionamento: 08:00 às 18:00, a cada 30 minutos
const HORARIOS = [];
for (let h = 8; h < 18; h++) {
  HORARIOS.push(`${String(h).padStart(2, "0")}:00`);
  HORARIOS.push(`${String(h).padStart(2, "0")}:30`);
}

const STORAGE_KEY = "agendaFacilAppointments";

// ---------- utilidades ----------
function hojeISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function dataBR(iso) {
  const [ano, mes, dia] = iso.split("-");
  return `${dia}/${mes}/${ano}`;
}

function carregar() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

function salvar(lista) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(lista));
}

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function escapeHtml(texto) {
  return String(texto)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// ---------- elementos ----------
const form = document.getElementById("formAgendamento");
const nomeInput = document.getElementById("nome");
const servicoSelect = document.getElementById("servico");
const profissionalSelect = document.getElementById("profissional");
const dataInput = document.getElementById("data");
const slotsBox = document.getElementById("slots");
const slotsInfo = document.getElementById("slotsInfo");
const servicoInfo = document.getElementById("servicoInfo");
const formNote = document.getElementById("formNote");
const filtroSelect = document.getElementById("filtro");

let horarioSelecionado = null;
let agendamentos = carregar();

// ---------- menu mobile ----------
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const aberto = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(aberto));
  menuBtn.setAttribute("aria-label", aberto ? "Fechar menu" : "Abrir menu");
});
nav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

// ---------- preencher serviços e profissionais ----------
SERVICOS.forEach((s) => {
  const opt = document.createElement("option");
  opt.value = s.id;
  opt.textContent = `${s.nome} — ${formatarPreco(s.preco)} (${s.duracao} min)`;
  servicoSelect.appendChild(opt);
});

function preencherProfissionais() {
  const servicoId = servicoSelect.value;
  profissionalSelect.innerHTML = '<option value="" disabled selected>Escolha o profissional</option>';
  PROFISSIONAIS.filter((p) => !servicoId || p.servicos.includes(servicoId)).forEach((p) => {
    const opt = document.createElement("option");
    opt.value = p.id;
    opt.textContent = `${p.nome} — ${p.especialidade}`;
    profissionalSelect.appendChild(opt);
  });
}
preencherProfissionais();

// Cards de serviços
const cardsBox = document.getElementById("cardsServicos");
SERVICOS.forEach((s) => {
  const article = document.createElement("article");
  article.className = "card";
  article.innerHTML = `
    <span class="card-icon" aria-hidden="true">${s.icone}</span>
    <h3>${escapeHtml(s.nome)}</h3>
    <p>${escapeHtml(s.desc)}</p>
    <p class="price">${formatarPreco(s.preco)}</p>
    <p class="duration">${s.duracao} minutos</p>`;
  cardsBox.appendChild(article);
});

// Data mínima = hoje
dataInput.min = hojeISO();

// ---------- horários ----------
function horarioPassou(dataISO, horario) {
  if (dataISO !== hojeISO()) return false;
  const agora = new Date();
  const [h, m] = horario.split(":").map(Number);
  const slot = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate(), h, m);
  return slot <= agora;
}

function horarioOcupado(profissionalId, dataISO, horario) {
  return agendamentos.some(
    (a) => a.profissionalId === profissionalId && a.data === dataISO && a.horario === horario && a.status === "ativo"
  );
}

function renderizarHorarios() {
  const servicoId = servicoSelect.value;
  const profissionalId = profissionalSelect.value;
  const dataISO = dataInput.value;
  slotsBox.innerHTML = "";
  horarioSelecionado = null;
  atualizarResumo();

  if (!servicoId || !profissionalId || !dataISO) {
    slotsInfo.textContent = "Escolha o serviço, o profissional e a data para ver os horários.";
    return;
  }
  if (dataISO < hojeISO()) {
    slotsInfo.textContent = "Não é possível agendar em data passada. Escolha hoje ou uma data futura.";
    return;
  }

  let livres = 0;
  HORARIOS.forEach((horario) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "slot";
    btn.textContent = horario;
    const bloqueado = horarioPassou(dataISO, horario) || horarioOcupado(profissionalId, dataISO, horario);
    btn.disabled = bloqueado;
    if (!bloqueado) livres += 1;
    btn.addEventListener("click", () => {
      slotsBox.querySelectorAll(".slot").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      horarioSelecionado = horario;
      atualizarResumo();
      formNote.textContent = "";
      formNote.classList.remove("error");
    });
    slotsBox.appendChild(btn);
  });

  slotsInfo.textContent = livres === 0
    ? "Nenhum horário livre neste dia para este profissional. Tente outra data ou outro profissional."
    : `${livres} horário(s) livre(s) neste dia.`;
}

function atualizarResumo() {
  const servico = SERVICOS.find((s) => s.id === servicoSelect.value);
  const profissional = PROFISSIONAIS.find((p) => p.id === profissionalSelect.value);
  document.getElementById("resumoServico").textContent = servico ? servico.nome : "—";
  document.getElementById("resumoProfissional").textContent = profissional ? profissional.nome : "—";
  document.getElementById("resumoData").textContent = dataInput.value ? dataBR(dataInput.value) : "—";
  document.getElementById("resumoHorario").textContent = horarioSelecionado || "—";
  document.getElementById("resumoDuracao").textContent = servico ? `${servico.duracao} minutos` : "—";
  document.getElementById("resumoValor").textContent = servico ? formatarPreco(servico.preco) : "—";
  if (servico) {
    servicoInfo.textContent = `${servico.desc} Duração: ${servico.duracao} minutos. Valor: ${formatarPreco(servico.preco)}.`;
  } else {
    servicoInfo.textContent = "";
  }
}

servicoSelect.addEventListener("change", () => {
  preencherProfissionais();
  renderizarHorarios();
});
profissionalSelect.addEventListener("change", renderizarHorarios);
dataInput.addEventListener("change", renderizarHorarios);

// ---------- enviar agendamento ----------
form.addEventListener("submit", (event) => {
  event.preventDefault();
  formNote.classList.remove("error");

  const nome = nomeInput.value.trim();
  const telefone = document.getElementById("telefone").value.trim();
  const servico = SERVICOS.find((s) => s.id === servicoSelect.value);
  const profissional = PROFISSIONAIS.find((p) => p.id === profissionalSelect.value);
  const dataISO = dataInput.value;

  if (!nome || !servico || !profissional || !dataISO || !horarioSelecionado) {
    formNote.textContent = "Preencha nome, serviço, profissional, data e escolha um horário livre.";
    formNote.classList.add("error");
    return;
  }
  if (dataISO < hojeISO()) {
    formNote.textContent = "Não é possível agendar em data passada.";
    formNote.classList.add("error");
    return;
  }
  if (horarioOcupado(profissional.id, dataISO, horarioSelecionado)) {
    formNote.textContent = "Este horário acabou de ser ocupado. Escolha outro horário.";
    formNote.classList.add("error");
    renderizarHorarios();
    return;
  }

  const novo = {
    id: Date.now().toString(36),
    nome,
    telefone,
    servicoId: servico.id,
    servico: servico.nome,
    profissionalId: profissional.id,
    profissional: profissional.nome,
    data: dataISO,
    horario: horarioSelecionado,
    duracao: servico.duracao,
    preco: servico.preco,
    status: "ativo",
    criadoEm: new Date().toISOString(),
  };
  agendamentos.push(novo);
  salvar(agendamentos);

  formNote.textContent = `Agendamento confirmado: ${servico.nome} com ${profissional.nome}, em ${dataBR(dataISO)} às ${horarioSelecionado}.`;
  form.reset();
  preencherProfissionais();
  renderizarHorarios();
  renderizarListas();
});

// ---------- listas e painel ----------
function itemAgendamento(a) {
  const li = document.createElement("li");
  li.className = `appointment${a.status === "cancelado" ? " cancelled" : ""}`;
  li.innerHTML = `
    <div>
      <strong>${escapeHtml(a.servico)}</strong>
      <span class="badge${a.status === "cancelado" ? " cancelled" : ""}">${a.status === "cancelado" ? "Cancelado" : "Confirmado"}</span>
      <p>${escapeHtml(a.nome)} • ${escapeHtml(a.profissional)} • ${dataBR(a.data)} às ${a.horario} • ${a.duracao} min • ${formatarPreco(a.preco)}</p>
    </div>`;
  if (a.status === "ativo") {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-danger";
    btn.textContent = "Cancelar";
    btn.addEventListener("click", () => {
      agendamentos = agendamentos.map((x) => (x.id === a.id ? { ...x, status: "cancelado" } : x));
      salvar(agendamentos);
      renderizarHorarios();
      renderizarListas();
    });
    li.appendChild(btn);
  }
  return li;
}

function ordenar(a, b) {
  return `${a.data} ${a.horario}`.localeCompare(`${b.data} ${b.horario}`);
}

function renderizarListas() {
  const filtro = filtroSelect.value;
  const lista = document.getElementById("listaAgendamentos");
  lista.innerHTML = "";

  let filtrados = [...agendamentos].sort(ordenar);
  if (filtro === "proximos") filtrados = filtrados.filter((a) => a.status === "ativo" && `${a.data} ${a.horario}` >= `${hojeISO()} 00:00`);
  if (filtro === "hoje") filtrados = filtrados.filter((a) => a.data === hojeISO());
  if (filtro === "cancelados") filtrados = filtrados.filter((a) => a.status === "cancelado");

  filtrados.forEach((a) => lista.appendChild(itemAgendamento(a)));
  document.getElementById("listaVazia").style.display = filtrados.length ? "none" : "block";

  // Painel: hoje
  const hoje = agendamentos.filter((a) => a.data === hojeISO() && a.status === "ativo").sort(ordenar);
  const listaHoje = document.getElementById("listaHoje");
  listaHoje.innerHTML = "";
  hoje.forEach((a) => listaHoje.appendChild(itemAgendamento(a)));
  document.getElementById("hojeVazio").style.display = hoje.length ? "none" : "block";

  // Estatísticas
  const ativos = agendamentos.filter((a) => a.status === "ativo");
  document.getElementById("statTotal").textContent = String(ativos.length);
  document.getElementById("statHoje").textContent = String(hoje.length);
  const proximo = ativos.filter((a) => `${a.data} ${a.horario}` >= `${hojeISO()} 00:00`).sort(ordenar)[0];
  document.getElementById("statProximo").textContent = proximo ? `${dataBR(proximo.data)} ${proximo.horario}` : "—";
  const contagem = {};
  ativos.forEach((a) => { contagem[a.servico] = (contagem[a.servico] || 0) + 1; });
  const mais = Object.entries(contagem).sort((x, y) => y[1] - x[1])[0];
  document.getElementById("statServico").textContent = mais ? mais[0].replace("Consulta — ", "") : "—";
}

filtroSelect.addEventListener("change", renderizarListas);

document.getElementById("btnLimpar").addEventListener("click", () => {
  if (window.confirm("Apagar todos os agendamentos de demonstração salvos neste navegador?")) {
    agendamentos = [];
    salvar(agendamentos);
    renderizarHorarios();
    renderizarListas();
  }
});

renderizarListas();
