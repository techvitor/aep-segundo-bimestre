const API = "/api/chamados";
const view = document.getElementById("view");

const SESSAO_KEY = "helpdesk.sessao";

const Sessao = {
  salvar(dados) {
    localStorage.setItem(SESSAO_KEY, JSON.stringify(dados));
  },
  ler() {
    try {
      return JSON.parse(localStorage.getItem(SESSAO_KEY));
    } catch (_) {
      return null;
    }
  },
  limpar() {
    localStorage.removeItem(SESSAO_KEY);
  },
  get token() {
    return this.ler()?.token || null;
  },
  get papel() {
    return this.ler()?.papel || null;
  },
};

const MENU = {
  GESTOR: [
    { route: "home", ico: "☰", label: "Chamados" },
    { route: "dashboard", ico: "☷", label: "Relatorios" },
  ],
  USUARIO: [
    { route: "novo", ico: "+", label: "Abrir chamado" },
    { route: "consulta", ico: "\u{1F50D}", label: "Consultar chamado" },
  ],
};

const ROTAS_PERMITIDAS = {
  GESTOR: ["home", "dashboard", "detalheGestor"],
  USUARIO: ["novo", "consulta"],
};

const STATUS = {
  ABERTO: { cls: "aberto", txt: "Aberto" },
  EM_ANDAMENTO: { cls: "andamento", txt: "Em andamento" },
  FECHADO: { cls: "fechado", txt: "Fechado" },
};
const PRIORIDADE = {
  ALTA: { cls: "alta", txt: "Alta" },
  MEDIA: { cls: "media", txt: "Media" },
  BAIXA: { cls: "baixa", txt: "Baixa" },
};

function esc(s) {
  if (s == null) return "";
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

function fmtData(iso) {
  if (!iso) return "—";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

function badgeStatus(s) {
  const it = STATUS[s] || { cls: "aberto", txt: s };
  return `<span class="badge ${it.cls}">${it.txt}</span>`;
}
function badgePrioridade(p) {
  const it = PRIORIDADE[p] || { cls: "baixa", txt: p };
  return `<span class="badge ${it.cls}">${it.txt}</span>`;
}

let toastTimer;
function toast(msg, isError) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.className = "toast show" + (isError ? " error" : "");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (el.className = "toast"), 3200);
}

async function request(url, options) {
  const headers = { "Content-Type": "application/json", ...(options?.headers || {}) };
  const token = Sessao.token;
  if (token) headers["Authorization"] = "Bearer " + token;

  const res = await fetch(url, { ...options, headers });

  if (res.status === 401) {
    encerrarSessao("Sua sessao expirou. Faca login novamente.");
    throw new Error("Sessao expirada.");
  }
  if (!res.ok) {
    let msg = "Falha na requisicao.";
    try {
      const body = await res.json();
      msg = body.mensagem || msg;
    } catch (_) {}
    if (res.status === 403) msg = "Voce nao tem permissao para esta acao.";
    const err = new Error(msg);
    err.status = res.status;
    throw err;
  }
  if (res.status === 204) return null;
  return res.json();
}

async function api(path, options) {
  return request(API + path, options);
}

const routes = {
  home: renderHome,
  dashboard: renderDashboard,
  novo: renderNovo,
  consulta: renderConsulta,
  detalheGestor: renderDetalheGestor,
};

function rotaInicial() {
  const papel = Sessao.papel;
  return MENU[papel]?.[0]?.route || "home";
}

function navigate(route, param) {
  const papel = Sessao.papel;
  const permitidas = ROTAS_PERMITIDAS[papel] || [];

  if (!permitidas.includes(route)) {
    route = rotaInicial();
    param = undefined;
  }

  document
    .querySelectorAll(".nav-item")
    .forEach((b) => b.classList.toggle("active", b.dataset.route === route));

  const fn = routes[route] || routes[rotaInicial()];
  view.innerHTML = `<div class="loading">Carregando…</div>`;
  fn(param);
}

function montarNavegacao() {
  const dados = Sessao.ler();
  if (!dados) return;

  document.getElementById("user-name").textContent = dados.nome || dados.login;
  document.getElementById("user-role").textContent =
    dados.papel === "GESTOR" ? "Gestor" : "Cliente";

  const nav = document.getElementById("nav");
  const itens = MENU[dados.papel] || [];
  nav.innerHTML = itens
    .map(
      (it) =>
        `<button class="nav-item" data-route="${it.route}"><span class="ico">${it.ico}</span> ${it.label}</button>`
    )
    .join("");

  nav.querySelectorAll(".nav-item").forEach((btn) =>
    btn.addEventListener("click", () => navigate(btn.dataset.route))
  );
}

async function renderHome() {
  let resumo, lista;
  try {
    [resumo, lista] = await Promise.all([
      api("/resumo"),
      api(""),
    ]);
  } catch (e) {
    view.innerHTML = errorBox(e.message);
    return;
  }

  view.innerHTML = `
    <div class="page-head">
      <h1>Chamados</h1>
      <p>Visao geral dos chamados abertos, em andamento e fechados.</p>
    </div>

    <div class="grid grid-3" style="margin-bottom:22px">
      <div class="card stat aberto"><span class="label">Abertos</span><span class="value">${resumo.abertos}</span></div>
      <div class="card stat andamento"><span class="label">Em andamento</span><span class="value">${resumo.emAndamento}</span></div>
      <div class="card stat fechado"><span class="label">Fechados</span><span class="value">${resumo.fechados}</span></div>
    </div>

    <div class="card card-pad">
      <div class="search-bar">
        <input type="text" id="busca" placeholder="Buscar por numero, titulo ou descricao…" />
        <button class="btn btn-primary" id="btnBuscar">Buscar</button>
      </div>
      <div id="tabela"></div>
    </div>
  `;

  const tabela = document.getElementById("tabela");
  const input = document.getElementById("busca");

  function pintar(rows) {
    if (!rows.length) {
      tabela.innerHTML = `<div class="empty"><div class="big">&#128203;</div>Nenhum chamado encontrado.</div>`;
      return;
    }
    tabela.innerHTML = `
      <table>
        <thead><tr>
          <th>N&ordm;</th><th>Titulo</th><th>Descricao</th><th>Prioridade</th><th>Status</th>
        </tr></thead>
        <tbody>
          ${rows
            .map(
              (c) => `
            <tr data-id="${c.id}">
              <td class="cell-id">#${String(c.id).padStart(4, "0")}</td>
              <td>${esc(c.titulo)}</td>
              <td class="cell-desc">${esc(c.descricao)}</td>
              <td>${badgePrioridade(c.prioridade)}</td>
              <td>${badgeStatus(c.status)}</td>
            </tr>`
            )
            .join("")}
        </tbody>
      </table>`;
    tabela.querySelectorAll("tr[data-id]").forEach((tr) =>
      tr.addEventListener("click", () =>
        navigate("detalheGestor", tr.dataset.id)
      )
    );
  }

  pintar(lista);

  async function buscar() {
    const termo = input.value.trim();
    try {
      const rows = await api("?busca=" + encodeURIComponent(termo));
      pintar(rows);
    } catch (e) {
      toast(e.message, true);
    }
  }
  document.getElementById("btnBuscar").addEventListener("click", buscar);
  input.addEventListener("keydown", (e) => e.key === "Enter" && buscar());
}

async function renderDashboard() {
  let resumo;
  try {
    resumo = await api("/resumo");
  } catch (e) {
    view.innerHTML = errorBox(e.message);
    return;
  }

  const statusData = [
    { nome: "Abertos", cls: "aberto", valor: resumo.abertos },
    { nome: "Em andamento", cls: "andamento", valor: resumo.emAndamento },
    { nome: "Fechados", cls: "fechado", valor: resumo.fechados },
  ];
  const max = Math.max(1, ...statusData.map((d) => d.valor));

  const prio = resumo.porPrioridade || {};
  const prioData = [
    { nome: "Alta", cor: "#dc2626", valor: prio.ALTA || 0 },
    { nome: "Media", cor: "#d97706", valor: prio.MEDIA || 0 },
    { nome: "Baixa", cor: "#16a34a", valor: prio.BAIXA || 0 },
  ];
  const totalPrio = prioData.reduce((s, d) => s + d.valor, 0) || 1;

  let acc = 0;
  const segs = prioData.map((d) => {
    const start = (acc / totalPrio) * 360;
    acc += d.valor;
    const end = (acc / totalPrio) * 360;
    return `${d.cor} ${start}deg ${end}deg`;
  });

  view.innerHTML = `
    <div class="page-head">
      <h1>Relatorios</h1>
      <p>Distribuicao dos chamados do periodo por status e prioridade.</p>
    </div>

    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="chart-title">Chamados por status</div>
        <div class="bars">
          ${statusData
            .map(
              (d) => `
            <div class="bar-col">
              <span class="cnt">${d.valor}</span>
              <div class="bar ${d.cls}" style="height:${(d.valor / max) * 100}%"></div>
              <span class="nm">${d.nome}</span>
            </div>`
            )
            .join("")}
        </div>
      </div>

      <div class="card card-pad">
        <div class="chart-title">Chamados por prioridade</div>
        <div class="donut-wrap">
          <div class="donut" style="background: conic-gradient(${segs.join(",")}); -webkit-mask: radial-gradient(circle 46px at center, transparent 98%, #000 100%); mask: radial-gradient(circle 46px at center, transparent 98%, #000 100%);"></div>
          <div class="legend">
            ${prioData
              .map(
                (d) => `
              <div class="legend-item">
                <span class="sw" style="background:${d.cor}"></span>
                <span>${d.nome}</span>
                <span class="ct">${d.valor}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad" style="margin-top:18px">
      <div class="chart-title">Resumo do periodo</div>
      <div class="detail-grid">
        <div class="detail-item"><div class="k">Total</div><div class="v">${resumo.total} chamados</div></div>
        <div class="detail-item"><div class="k">Em aberto</div><div class="v">${resumo.abertos + resumo.emAndamento} pendentes</div></div>
        <div class="detail-item"><div class="k">Concluidos</div><div class="v">${resumo.fechados} fechados</div></div>
      </div>
    </div>
  `;
}

function renderNovo() {
  view.innerHTML = `
    <div class="page-head">
      <h1>Abrir chamado</h1>
      <p>Descreva o problema para que a equipe de suporte possa atender.</p>
    </div>

    <div class="card card-pad" style="max-width:680px">
      <div class="row-2">
        <div class="field">
          <label>Deseja registrar como anonimo?</label>
          <div class="radio-row">
            <label class="radio-opt"><input type="radio" name="anon" value="sim" /> Sim</label>
            <label class="radio-opt"><input type="radio" name="anon" value="nao" checked /> Nao</label>
          </div>
        </div>
        <div class="field">
          <label>Prioridade</label>
          <select id="prioridade">
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Media</option>
            <option value="ALTA">Alta</option>
          </select>
        </div>
      </div>

      <div class="field" id="wrapCpf">
        <label>CPF do solicitante</label>
        <input type="text" id="cpf" placeholder="000.000.000-00" />
      </div>

      <div class="field" id="fTitulo">
        <label>Titulo do chamado</label>
        <input type="text" id="titulo" placeholder="Resuma o problema em poucas palavras" />
        <div class="err-msg">Informe um titulo.</div>
      </div>

      <div class="field" id="fDescricao">
        <label>Descricao do chamado</label>
        <textarea id="descricao" placeholder="Relate o que aconteceu, com o maximo de detalhes."></textarea>
        <div class="err-msg">Descreva o chamado.</div>
      </div>

      <div class="btn-row">
        <button class="btn btn-ghost" id="btnCancelar">Limpar</button>
        <button class="btn btn-primary" id="btnConcluir">Concluir</button>
      </div>
    </div>
  `;

  const wrapCpf = document.getElementById("wrapCpf");
  function syncAnon() {
    const anon = document.querySelector('input[name="anon"]:checked').value === "sim";
    wrapCpf.style.display = anon ? "none" : "block";
  }
  document.querySelectorAll('input[name="anon"]').forEach((r) =>
    r.addEventListener("change", syncAnon)
  );
  syncAnon();

  document.getElementById("btnCancelar").addEventListener("click", () =>
    navigate("novo")
  );

  document.getElementById("btnConcluir").addEventListener("click", async () => {
    const titulo = document.getElementById("titulo").value.trim();
    const descricao = document.getElementById("descricao").value.trim();
    const prioridade = document.getElementById("prioridade").value;
    const anonimo =
      document.querySelector('input[name="anon"]:checked').value === "sim";
    const cpf = document.getElementById("cpf").value.trim();

    document.getElementById("fTitulo").classList.toggle("field-error", !titulo);
    document.getElementById("fDescricao").classList.toggle("field-error", !descricao);
    if (!titulo || !descricao) {
      toast("Preencha os campos obrigatorios.", true);
      return;
    }

    try {
      const novo = await api("", {
        method: "POST",
        body: JSON.stringify({
          titulo,
          descricao,
          prioridade,
          anonimo,
          cpfSolicitante: anonimo ? null : cpf,
        }),
      });
      abrirModalSucesso(novo.id);
    } catch (e) {
      toast(e.message, true);
    }
  });
}

function renderConsulta(idPreenchido) {
  view.innerHTML = `
    <div class="page-head">
      <h1>Consultar chamado</h1>
      <p>Informe o numero do chamado para acompanhar o andamento.</p>
    </div>

    <div class="card card-pad" style="max-width:760px">
      <div class="search-bar">
        <input type="text" id="numero" placeholder="Numero do chamado (ex.: 1)" value="${idPreenchido || ""}" />
        <button class="btn btn-primary" id="btnConsultar">Buscar</button>
      </div>
      <div id="resultado"></div>
    </div>
  `;

  const out = document.getElementById("resultado");
  const input = document.getElementById("numero");

  async function consultar() {
    const id = input.value.trim().replace(/\D/g, "");
    if (!id) {
      toast("Informe o numero do chamado.", true);
      return;
    }
    out.innerHTML = `<div class="loading">Buscando…</div>`;
    try {
      const c = await api("/" + id);
      out.innerHTML = `
        <div class="ticket-number">Chamado #${String(c.id).padStart(4, "0")}</div>
        <div class="detail-grid">
          <div class="detail-item"><div class="k">Status</div><div class="v">${badgeStatus(c.status)}</div></div>
          <div class="detail-item"><div class="k">Data de abertura</div><div class="v">${fmtData(c.dataAbertura)}</div></div>
          <div class="detail-item"><div class="k">Data de fechamento</div><div class="v">${fmtData(c.dataFechamento)}</div></div>
        </div>
        <div class="detail-block">
          <div class="k">Descricao do chamado</div>
          <div class="box">${esc(c.descricao) || "—"}</div>
        </div>
        <div class="detail-block">
          <div class="k">Nota do responsavel</div>
          <div class="box">${esc(c.notaResponsavel) || "Ainda nao ha resposta do responsavel."}</div>
        </div>
      `;
    } catch (e) {
      out.innerHTML = `<div class="empty"><div class="big">&#128269;</div>${esc(e.message)}</div>`;
    }
  }

  document.getElementById("btnConsultar").addEventListener("click", consultar);
  input.addEventListener("keydown", (e) => e.key === "Enter" && consultar());
  if (idPreenchido) consultar();
}

async function renderDetalheGestor(id) {
  let c;
  try {
    c = await api("/" + id);
  } catch (e) {
    view.innerHTML = errorBox(e.message);
    return;
  }

  view.innerHTML = `
    <div class="page-head">
      <h1>Chamado #${String(c.id).padStart(4, "0")}</h1>
      <p>Atualize o status, registre o responsavel e responda ao solicitante.</p>
    </div>

    <div class="card card-pad" style="max-width:880px">
      <div class="detail-grid">
        <div class="detail-item"><div class="k">N&ordm; do chamado</div><div class="v">#${String(c.id).padStart(4, "0")}</div></div>
        <div class="detail-item"><div class="k">CPF de quem abriu</div><div class="v">${c.anonimo ? "Anonimo" : esc(c.cpfSolicitante) || "—"}</div></div>
        <div class="detail-item"><div class="k">Prioridade</div><div class="v">${badgePrioridade(c.prioridade)}</div></div>
        <div class="detail-item"><div class="k">Data de abertura</div><div class="v">${fmtData(c.dataAbertura)}</div></div>
        <div class="detail-item"><div class="k">Titulo</div><div class="v">${esc(c.titulo)}</div></div>
      </div>

      <div class="detail-block">
        <div class="k">Relato do chamado</div>
        <div class="box">${esc(c.descricao) || "—"}</div>
      </div>

      <hr style="border:none;border-top:1px solid var(--border);margin:22px 0" />

      <div class="row-3">
        <div class="field">
          <label>Status do chamado</label>
          <select id="status">
            <option value="ABERTO">Aberto</option>
            <option value="EM_ANDAMENTO">Em andamento</option>
            <option value="FECHADO">Fechado</option>
          </select>
        </div>
        <div class="field">
          <label>Responsavel</label>
          <input type="text" id="responsavel" value="${esc(c.responsavel) || ""}" placeholder="Nome do atendente" />
        </div>
        <div class="field">
          <label>Previsao de fechamento</label>
          <input type="date" id="previsao" value="${c.previsaoFechamento || ""}" />
        </div>
      </div>

      <div class="field">
        <label>Comentario do responsavel <span class="hint">(visivel ao solicitante)</span></label>
        <textarea id="nota" placeholder="Descreva o andamento ou a solucao do chamado.">${esc(c.notaResponsavel) || ""}</textarea>
      </div>

      <div class="btn-row">
        <button class="btn btn-ghost" id="btnVoltar">Voltar</button>
        <button class="btn btn-primary" id="btnSalvar">Salvar alteracoes</button>
      </div>
    </div>
  `;

  document.getElementById("status").value = c.status;
  document.getElementById("btnVoltar").addEventListener("click", () =>
    navigate("home")
  );

  document.getElementById("btnSalvar").addEventListener("click", async () => {
    try {
      await api("/" + id, {
        method: "PUT",
        body: JSON.stringify({
          status: document.getElementById("status").value,
          responsavel: document.getElementById("responsavel").value.trim(),
          notaResponsavel: document.getElementById("nota").value.trim(),
          previsaoFechamento:
            document.getElementById("previsao").value || null,
        }),
      });
      toast("Chamado atualizado.");
      navigate("home");
    } catch (e) {
      toast(e.message, true);
    }
  });
}

function errorBox(msg) {
  return `<div class="card card-pad"><div class="empty"><div class="big">&#9888;</div>${esc(
    msg
  )}</div></div>`;
}

const telaAuth = document.getElementById("auth-screen");
const telaApp = document.getElementById("app-screen");

function mostrarApp() {
  telaAuth.hidden = true;
  telaApp.hidden = false;
  montarNavegacao();
  navigate(rotaInicial());
}

function mostrarLogin() {
  telaApp.hidden = true;
  telaAuth.hidden = false;
  document.getElementById("form-cadastro").hidden = true;
  document.getElementById("form-login").hidden = false;
}

function encerrarSessao(mensagem) {
  Sessao.limpar();
  mostrarLogin();
  if (mensagem) toast(mensagem, true);
}

function mostrarErroAuth(idEl, msg) {
  const el = document.getElementById(idEl);
  el.textContent = msg;
  el.className = "auth-error show";
}
function limparErroAuth(idEl) {
  const el = document.getElementById(idEl);
  el.className = "auth-error";
}

document.getElementById("form-login").addEventListener("submit", async (e) => {
  e.preventDefault();
  limparErroAuth("login-erro");

  const login = document.getElementById("login-usuario").value.trim();
  const senha = document.getElementById("login-senha").value;
  if (!login || !senha) {
    mostrarErroAuth("login-erro", "Informe login e senha.");
    return;
  }

  try {
    const dados = await request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ login, senha }),
    });
    Sessao.salvar(dados);
    document.getElementById("form-login").reset();
    mostrarApp();
  } catch (err) {
    mostrarErroAuth("login-erro", err.message);
  }
});

document.getElementById("form-cadastro").addEventListener("submit", async (e) => {
  e.preventDefault();
  limparErroAuth("cad-erro");

  const nome = document.getElementById("cad-nome").value.trim();
  const login = document.getElementById("cad-login").value.trim();
  const senha = document.getElementById("cad-senha").value;
  if (!nome || !login || !senha) {
    mostrarErroAuth("cad-erro", "Preencha todos os campos.");
    return;
  }

  try {
    const dados = await request("/api/auth/registro", {
      method: "POST",
      body: JSON.stringify({ nome, login, senha }),
    });
    Sessao.salvar(dados);
    document.getElementById("form-cadastro").reset();
    toast("Conta criada com sucesso. Bem-vindo(a)!");
    mostrarApp();
  } catch (err) {
    mostrarErroAuth("cad-erro", err.message);
  }
});

document.getElementById("ir-cadastro").addEventListener("click", (e) => {
  e.preventDefault();
  limparErroAuth("login-erro");
  document.getElementById("form-login").hidden = true;
  document.getElementById("form-cadastro").hidden = false;
});
document.getElementById("ir-login").addEventListener("click", (e) => {
  e.preventDefault();
  limparErroAuth("cad-erro");
  document.getElementById("form-cadastro").hidden = true;
  document.getElementById("form-login").hidden = false;
});

document.getElementById("btn-logout").addEventListener("click", () => {
  encerrarSessao();
});

const modalSucesso = document.getElementById("modal-sucesso");
let ultimoChamadoId = null;

function abrirModalSucesso(id) {
  ultimoChamadoId = id;
  document.getElementById("modal-numero").textContent =
    "#" + String(id).padStart(4, "0");
  modalSucesso.hidden = false;
}

function fecharModalSucesso() {
  modalSucesso.hidden = true;
}

document.getElementById("modal-fechar").addEventListener("click", () => {
  fecharModalSucesso();
  navigate("novo");
});

document.getElementById("modal-consultar").addEventListener("click", () => {
  fecharModalSucesso();
  navigate("consulta", String(ultimoChamadoId));
});

modalSucesso.addEventListener("click", (e) => {
  if (e.target === modalSucesso) fecharModalSucesso();
});

if (Sessao.token) {
  mostrarApp();
} else {
  mostrarLogin();
}
