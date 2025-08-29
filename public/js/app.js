// Se estiver servindo tudo do mesmo servidor (http://localhost:3000)
const API_URL = window.location.origin; // ex.: http://localhost:3000

// ===== Concursos =====
async function carregarConcursos() {
  const res = await fetch(`${API_URL}/concursos`);
  const concursos = await res.json();
  const ativosDiv = document.getElementById("ativos");
  const finalizadosDiv = document.getElementById("finalizados");
  const selectConcurso = document.getElementById("selectConcurso");

  ativosDiv.innerHTML = "";
  finalizadosDiv.innerHTML = "";
  selectConcurso.innerHTML = "";

  concursos.forEach(c => {
    // Dropdown de concursos
    const opt = document.createElement("option");
    opt.value = c.concurso;
    opt.textContent = `Concurso ${c.concurso}`;
    selectConcurso.appendChild(opt);

    const div = document.createElement("div");
    div.className = "concurso";
    div.innerHTML = `
      <strong>Concurso ${c.concurso}</strong><br>
      Data: ${c.data} - Hora: ${c.hora}<br>
      Apostadores: ${c.quantidade_apostadores}<br>
      ${c.dezenas_sorteadas.length === 0 ? 
        `<em>Sem dezenas sorteadas ainda</em>` : 
        `Dezenas: ${c.dezenas_sorteadas.join(", ")} | Milhar: ${c.milhar_sorteada}`
      }
    `;

    if(c.dezenas_sorteadas.length === 0){
      const btn = document.createElement("button");
      btn.className = "finalizar-btn";
      btn.textContent = "Informar Resultado";
      btn.onclick = () => informarResultado(c.concurso);
      div.appendChild(btn);
      ativosDiv.appendChild(div);
    } else {
      const btnRel = document.createElement("button");
      btnRel.className = "finalizar-btn";
      btnRel.textContent = "Ver ganhadores";
      btnRel.onclick = () => abrirRelatorio(c.concurso);
      div.appendChild(btnRel);

      finalizadosDiv.appendChild(div);
    }
  });
}

document.getElementById("formConcurso").addEventListener("submit", async (e) => {
  e.preventDefault();
  const numero = document.getElementById("numero").value;
  const apostadores = document.getElementById("apostadores").value;
  const data = document.getElementById("data").value;
  const hora = document.getElementById("hora").value;

  const res = await fetch(`${API_URL}/concursos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ concurso: numero, quantidade_apostadores: apostadores, data, hora })
  });

  if(res.ok){ e.target.reset(); carregarConcursos(); }
  else { alert((await res.json()).error); }
});

async function informarResultado(numero){
  const dezenas = prompt("Informe as dezenas sorteadas (separadas por vírgula):");
  const milhar = prompt("Informe a milhar sorteada:");
  await fetch(`${API_URL}/concursos/${numero}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      dezenas_sorteadas: dezenas.split(",").map(d => d.trim()),
      milhar_sorteada: milhar.trim()
    })
  });
  carregarConcursos();
}

// ===== Jogadores =====
async function carregarJogadores(){
  const res = await fetch(`${API_URL}/jogadores`);
  const jogadores = await res.json();
  const listaJogadoresDiv = document.getElementById("listaJogadores");
  const selectJogador = document.getElementById("selectJogador");
  listaJogadoresDiv.innerHTML = "";
  selectJogador.innerHTML = "";

  jogadores.forEach(j => {
    const div = document.createElement("div");
    div.className = "concurso";
    div.style.display = "flex";
    div.style.alignItems = "center";
    div.style.justifyContent = "space-between";

    div.innerHTML = `
      <span><strong>${j.nome}</strong> — ${j.telefone}</span>
      <span>
        <button type="button" class="btn-secondary" onclick="editarJogador('${j.telefone}','${j.nome.replace(/'/g, "\\'")}')">Editar</button>
        <button type="button" class="btn-danger" onclick="excluirJogador('${j.telefone}')">Excluir</button>
      </span>
    `;

    listaJogadoresDiv.appendChild(div);

    // adiciona no select de apostas
    const opt = document.createElement("option");
    opt.value = j.nome;
    opt.textContent = j.nome;
    selectJogador.appendChild(opt);
  });
}

document.getElementById("formJogador").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = document.getElementById("nomeJogador").value;
  const telefone = document.getElementById("telefoneJogador").value;

  const res = await fetch(`${API_URL}/jogadores`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, telefone })
  });

  if(res.ok){ e.target.reset(); carregarJogadores(); }
  else { alert((await res.json()).error); }
});

// >>> editar / excluir jogador
async function editarJogador(telefoneAntigo, nomeAtual){
  const novoNome = prompt("Novo nome:", nomeAtual);
  if (novoNome === null) return;

  const novoTelefone = prompt("Novo telefone:", telefoneAntigo);
  if (novoTelefone === null) return;

  try {
    const res = await fetch(`${API_URL}/jogadores/${encodeURIComponent(telefoneAntigo)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nome: novoNome.trim(), telefone: novoTelefone.trim() })
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Falha ao atualizar jogador.");
      return;
    }
    carregarJogadores();
    alert("Jogador atualizado com sucesso!");
  } catch (e) {
    console.error(e);
    alert("Erro ao atualizar jogador.");
  }
}

async function excluirJogador(telefone){
  if (!confirm("Tem certeza que deseja excluir este jogador?")) return;

  try {
    const res = await fetch(`${API_URL}/jogadores/${encodeURIComponent(telefone)}`, {
      method: "DELETE"
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Falha ao excluir jogador.");
      return;
    }
    carregarJogadores();
    alert("Jogador excluído com sucesso!");
  } catch (e) {
    console.error(e);
    alert("Erro ao excluir jogador.");
  }
}
// <<< fim jogador

// ===== Apostas =====
async function carregarApostas(){
  const res = await fetch(`${API_URL}/apostas`);
  const apostas = await res.json();
  const listaApostasDiv = document.getElementById("listaApostas");
  listaApostasDiv.innerHTML = "";

  apostas.forEach(a => {
    const div = document.createElement("div");
    div.className = "concurso";
    div.innerHTML = `<strong>Concurso ${a.concurso}</strong>`;

    a.apostadores.forEach(ap => {
      const linha = document.createElement("div");
      linha.style.display = "flex";
      linha.style.alignItems = "center";
      linha.style.justifyContent = "space-between";
      linha.style.padding = "6px 0";

      const left = document.createElement("span");
      left.textContent = `${ap.jogador} | Dezenas: ${ap.dezenas.join(", ")} | Milhar: ${ap.milhar}`;

      const right = document.createElement("span");
      right.innerHTML = `
        <button type="button" class="btn-secondary"
          onclick="editarAposta('${a.concurso}','${ap.jogador.replace(/'/g, "\\'")}','${ap.dezenas.join(", ")}','${String(ap.milhar).replace(/'/g, "\\'")}')">
          Editar
        </button>
        <button type="button" class="btn-danger"
          onclick="excluirAposta('${a.concurso}','${ap.jogador.replace(/'/g, "\\'")}')">
          Excluir
        </button>
      `;

      linha.appendChild(left);
      linha.appendChild(right);
      div.appendChild(linha);
    });

    listaApostasDiv.appendChild(div);
  });
}

document.getElementById("formAposta").addEventListener("submit", async (e) => {
  e.preventDefault();
  const concurso = document.getElementById("selectConcurso").value;
  const jogador = document.getElementById("selectJogador").value;
  const dezenas = document.getElementById("dezenas").value.split(",").map(d => d.trim());
  const milhar = document.getElementById("milhar").value;

  const res = await fetch(`${API_URL}/apostas`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ concurso, jogador, dezenas, milhar })
  });

  if(res.ok){ 
    e.target.reset(); 
    carregarApostas(); 
  } else { 
    alert((await res.json()).error); 
  }
});

// >>> editar / excluir aposta
async function editarAposta(concurso, jogador, dezenasAtuaisCSV, milharAtual){
  const novasDezenasCSV = prompt(`Edite as dezenas (separadas por vírgula):`, dezenasAtuaisCSV);
  if (novasDezenasCSV === null) return;

  const novaMilhar = prompt(`Edite a milhar:`, milharAtual);
  if (novaMilhar === null) return;

  try {
    const body = {
      dezenas: novasDezenasCSV.split(",").map(d => d.trim()).filter(Boolean),
      milhar: String(novaMilhar).trim()
    };

    const res = await fetch(`${API_URL}/apostas/${encodeURIComponent(concurso)}/${encodeURIComponent(jogador)}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Falha ao atualizar aposta.");
      return;
    }
    carregarApostas();
    alert("Aposta atualizada com sucesso!");
  } catch (e) {
    console.error(e);
    alert("Erro ao atualizar aposta.");
  }
}

async function excluirAposta(concurso, jogador){
  if (!confirm(`Excluir a aposta de "${jogador}" no concurso ${concurso}?`)) return;

  try {
    const res = await fetch(`${API_URL}/apostas/${encodeURIComponent(concurso)}/${encodeURIComponent(jogador)}`, {
      method: "DELETE"
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error || "Falha ao excluir aposta.");
      return;
    }
    carregarApostas();
    alert("Aposta excluída com sucesso!");
  } catch (e) {
    console.error(e);
    alert("Erro ao excluir aposta.");
  }
}
// <<< fim aposta

// ===== Relatório =====
function fecharRelatorio(){
  document.getElementById("modalRelatorio").classList.remove("show");
}

async function abrirRelatorio(numero){
  try{
    const res = await fetch(`${API_URL}/concursos/${numero}/relatorio`);
    const data = await res.json();

    if(!res.ok){
      alert(data.error || "Falha ao gerar relatório");
      return;
    }

    const sorteadas = data.dezenas_sorteadas.map(String);

    let html = `
      <h2>Relatório — Concurso ${data.concurso}</h2>
      <p><strong>Data:</strong> ${data.data} ${data.hora}</p>
      <p><strong>Dezenas sorteadas:</strong> ${data.dezenas_sorteadas.join(", ")} &nbsp; | &nbsp; <strong>Milhar:</strong> ${data.milhar_sorteada}</p>
      <hr>
      <table class="table">
        <thead>
          <tr>
            <th>Jogador</th>
            <th>Dezenas apostadas</th>
            <th style="text-align:center;">Acertos</th>
            <th style="text-align:center;">Milhar</th>
          </tr>
        </thead>
        <tbody>
    `;

    if ((data.resultados || []).length === 0) {
      html += `<tr><td colspan="4" style="padding:12px; text-align:center;">Nenhuma aposta para este concurso.</td></tr>`;
    } else {
      data.resultados.forEach(r => {
        const dezenasHTML = r.dezenas_apostadas
          .map(n => {
            const hit = sorteadas.includes(String(n));
            return `<span class="${hit ? 'hit' : 'miss'}">${n}</span>`;
          })
          .join(", ");

        html += `
          <tr>
            <td>${r.jogador}</td>
            <td>${dezenasHTML}</td>
            <td style="text-align:center;">${r.quantidade_acertos}</td>
            <td style="text-align:center;">${r.milhar_apostada} ${r.acertou_milhar ? '✅' : '❌'}</td>
          </tr>
        `;
      });
    }

    html += `</tbody></table>`;

    document.getElementById("relatorioConteudo").innerHTML = html;
    document.getElementById("modalRelatorio").classList.add("show");
  } catch (err) {
    console.error(err);
    alert("Erro ao gerar relatório.");
  }
}

function gerarPDFRelatorio() {
  const conteudo = document.getElementById("relatorioConteudo");
  if (!conteudo || !conteudo.innerHTML.trim()) {
    alert("Abra um relatório antes de gerar o PDF.");
    return;
  }

  // --- 1) Converte <span class="hit/miss">N</span> em SVG colorido (imprime sempre)
  const toBadgeSVG = (text, fill, stroke) => {
    text = String(text).trim();
    // largura depende da quantidade de dígitos (baseline simples)
    const charW = 8; // px por caractere
    const padX = 10;
    const radius = 12;
    const w = Math.max(2 * radius, text.length * charW + padX * 2);
    const h = 24;
    const cx = radius;
    const rx = Math.min(radius, h / 2);
    return `
<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="vertical-align:middle">
  <rect x="0.5" y="0.5" width="${w-1}" height="${h-1}" rx="${rx}" ry="${rx}" fill="${fill}" stroke="${stroke}" />
  <text x="${w/2}" y="${h/2 + 4}" font-family="Arial, sans-serif" font-size="12" text-anchor="middle" fill="#ffffff">${text}</text>
</svg>`.trim();
  };

  const transformBadgesToSVG = (html) => {
    // hit => verde
    html = html.replace(/<span\s+class="hit">\s*([^<]+?)\s*<\/span>/g, (_, num) => {
      return toBadgeSVG(num, "#198754", "#146c43"); // verde bootstrap-like
    });
    // miss => vermelho
    html = html.replace(/<span\s+class="miss">\s*([^<]+?)\s*<\/span>/g, (_, num) => {
      return toBadgeSVG(num, "#dc3545", "#b02a37"); // vermelho bootstrap-like
    });
    return html;
  };

  const inner = transformBadgesToSVG(conteudo.innerHTML);

  const titulo = "Relatório do Concurso";
  const agora = new Date();
  const stamp = agora.toLocaleString();

  // --- 2) CSS para melhorar impressão de cores e tabela
  const htmlPrint = `
  <!DOCTYPE html>
  <html lang="pt-BR">
  <head>
    <meta charset="utf-8">
    <title>${titulo}</title>
    <style>
      @page { size: A4; margin: 16mm; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
      body { font-family: Arial, sans-serif; color: #222; }
      h1, h2, h3 { margin: 0 0 10px 0; }
      .header { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
      .muted { color:#666; font-size: 12px; }
      hr { border: 0; border-top: 1px solid #ddd; margin: 12px 0 18px 0; }
      .table { width: 100%; border-collapse: collapse; }
      .table th, .table td { border-bottom: 1px solid #eee; padding: 8px; text-align: left; vertical-align: top; }
      .table th { border-bottom: 1px solid #ccc; background: #fafafa; }
      .footer { margin-top: 18px; font-size: 12px; color:#666; text-align: right; }
      table, tr, td, th { page-break-inside: avoid; }
      /* Pequeno ajuste: SVG inline fica alinhado no meio da linha */
      svg { vertical-align: middle; margin: 0 2px; }
    </style>
  </head>
  <body>
    <div class="header">
      <h2>${titulo}</h2>
      <div class="muted">Gerado em: ${stamp}</div>
    </div>
    <hr>
    ${inner}
    <div class="footer">Sistema de Bolão</div>
    <script>
      setTimeout(function(){ window.print(); window.close(); }, 120);
    </script>
  </body>
  </html>`;

  const win = window.open("", "_blank", "width=1024,height=768");
  win.document.open();
  win.document.write(htmlPrint);
  win.document.close();
}

// ===== Inicialização =====
carregarConcursos();
carregarJogadores();
carregarApostas();
