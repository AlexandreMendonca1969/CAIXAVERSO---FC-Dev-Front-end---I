const containerLogin = document.querySelector("#container-login");
const inputLogin = document.querySelector("#usuario-input");
const botaoLogin = document.querySelector("#botao-login");
const headerContainer = document.querySelector("#header-container");
const usuarioLogadoDiv = document.querySelector("#usuario-logado");
const usuarioLogadoParagrafo = document.querySelector("#usuario-logado p");
const botaoSair = document.querySelector("#sair");
const clientes = document.querySelector("#clientes");
const cabecalhoClientesContainer = document.querySelector(
  "#cabecalho-clientes-container",
);
const displayClientes = document.querySelector("#display-clientes");
const formularioCadastrarCliente = document.querySelector(
  "#formulario-cliente",
);
const formCliente = document.querySelector("#cadastro-cliente");
const cardsClientes = document.querySelector("div#cards-clientes");
const sectionCardsClientes = document.querySelector(
  "section#section-cards-clientes",
);
const cardCliente = document.querySelector("div#card-dos-clientes");
const botaoCadastrarClientes = document.querySelector(
  "#botao-cadastrar-cliente",
);
const buscarClientesPorNome = document.querySelector(
  "input#input-buscar-cliente",
);
const buscarClientesPorVendedor = document.querySelector(
  "input#input-buscar-cliente-usuario",
);
const botaoLimparBusca = document.querySelector("button#botao-limpar-busca");
const footerContainer = document.querySelector("#footer-container");
const inputID = document.querySelector("#id-cliente");
const inputNomeCliente = document.querySelector("#nome-do-cliente");
const inputEmailCliente = document.querySelector("#email-do-cliente");
const selecionarPlanoCliente = document.querySelector("#plano");
const botaoSalvarCliente = document.querySelector("#salvar-cadastro-cliente");
const botaoFecharCliente = document.querySelector("#fechar-cadastro-cliente");
const botaoLimparCliente = document.querySelector("#limpar-cadastro-cliente");
const inputCEP = document.querySelector("#cep-do-cliente");
const inputRuaCliente = document.querySelector("#rua-do-cliente");
const inputBairroCliente = document.querySelector("#bairro-do-cliente");
const inputCidadeCliente = document.querySelector("#cidade-do-cliente");
const inputEstadoCliente = document.querySelector("#uf-do-cliente");
const spinner = document.querySelector("#spinner");
const loader = spinner.querySelector(".loader-icon");
const spinnerText = document.querySelector("#spinner-text");

let cadastroClientesCompleto =
  JSON.parse(localStorage.getItem("clientes_db")) || [];

const tempoLimite = 5000;

function validarEmail() {
  const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
    inputEmailCliente.value,
  );

  if (!emailValido) {
    inputEmailCliente.classList.add("invalido");
    Swal.fire({
      title: "Atenção!",
      text: "E-mail inválido! Informe um e-mail válido!",
      icon: "warning",
    });
    return false;
  } else {
    inputEmailCliente.classList.remove("invalido");
    return true;
  }
}

inputEmailCliente.addEventListener("blur", validarEmail);

const logar = (e) => {
  e.preventDefault();
  if (!inputLogin.value) {
    Swal.fire({
      title: "Atenção!",
      text: "Informe o usuário!",
      icon: "warning",
    });
  } else {
    sessionStorage.setItem("usuario", inputLogin.value);
    mostrarPrograma();
  }
};

botaoLogin.addEventListener("click", logar);

async function consultarCEP(cepInformado) {
  try {
    const resposta = await fetch(
      `https://viacep.com.br/ws/${cepInformado}/json/`,
    );
    const dados = await resposta.json();

    if (dados.erro) {
      throw new Error("CEP não encontrado!");
    }

    inputRuaCliente.value = dados.logradouro || "";
    inputBairroCliente.value = dados.bairro || "";
    inputCidadeCliente.value = dados.localidade || "";
    inputEstadoCliente.value = dados.uf || "";

    return dados;
  } catch (erro) {
    throw new Error(
      "Não foi possível consultar o CEP. Preencha os dados manualmente.",
    );
  }
}

botaoCadastrarClientes.addEventListener("click", () => {
  displayClientes.style.display = "flex";
});

function fecharFormularioCliente() {
  formCliente.reset();
  displayClientes.style.display = "none";
}

botaoFecharCliente.addEventListener("click", fecharFormularioCliente);
botaoLimparCliente.addEventListener("click", () => {
  formCliente.reset();
});

function simularAnaliseCredito(nome, plano) {
  return new Promise((resolve, reject) => {
    if (plano !== "Gold") {
      resolve(`${nome} aprovado`);
    } else {
      setTimeout(() => {
        if (Math.random() < 0.2) {
          reject(`${nome} não aprovado`);
        } else {
          resolve(`${nome} aprovado`);
        }
      }, tempoLimite);
    }
  });
}

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function desativarBotoesCadastro() {
  botaoSalvarCliente.disabled = true;
  botaoFecharCliente.disabled = true;
  botaoLimparCliente.disabled = true;
}

function ativarBotoesCadastro() {
  botaoSalvarCliente.disabled = false;
  botaoFecharCliente.disabled = false;
  botaoLimparCliente.disabled = false;
}

const salvarCadastroCliente = async (e) => {
  e.preventDefault();
  desativarBotoesCadastro();
  mostrarSpinner("1. Validando dados do cliente...");
  await esperar(tempoLimite);
  try {
    if (
      !inputNomeCliente.value.trim() ||
      inputNomeCliente.value.trim().split(" ").length < 2
    ) {
      esconderSpinner();
      await Swal.fire({
        title: "Atenção!",
        text: "Informe nome e sobrenome do cliente!",
        icon: "warning",
      });
      ativarBotoesCadastro();
      return;
    }

    if (!validarEmail()) {
      esconderSpinner();
      return;
    }

    const emailJaExiste = cadastroClientesCompleto.some(
      (c) => c.email.toLowerCase() === inputEmailCliente.value.toLowerCase(),
    );

    if (!inputID.value && emailJaExiste) {
      esconderSpinner();
      await Swal.fire({
        title: "Atenção!",
        text: "Este e-mail já está cadastrado!",
        icon: "warning",
      });
      return;
    }

    if (selecionarPlanoCliente.value === "Plano") {
      esconderSpinner();
      await Swal.fire({
        title: "Atenção!",
        text: "Selecione um plano para o cliente!",
        icon: "warning",
      });
      return;
    }

    mostrarSpinner("2. Consultando CEP...");
    await esperar(tempoLimite);

    const cepInformado = inputCEP.value.replace(/\D/g, "");
    if (cepInformado.length !== 8) {
      esconderSpinner();
      await Swal.fire({
        title: "CEP Inválido",
        text: "Informe um CEP válido com 8 dígitos antes de continuar.",
        icon: "warning",
      });
      inputCEP.focus();
      return;
    }
    if (!inputRuaCliente.value.trim() || !inputBairroCliente.value.trim()) {
      try {
        await consultarCEP(cepInformado);
      } catch (erro) {
        esconderSpinner();
        await Swal.fire({
          title: "Aviso",
          text: "CEP não encontrado ou sistema indisponível. Por favor, preencha o endereço manualmente.",
          icon: "info",
        });
        inputRuaCliente.focus();
      }
    }
    if (
      !inputRuaCliente.value.trim() ||
      !inputBairroCliente.value.trim() ||
      !inputCidadeCliente.value.trim() ||
      !inputEstadoCliente.value.trim()
    ) {
      esconderSpinner();
      await Swal.fire({
        title: "Endereço Incompleto",
        text: "Por favor, informe a Rua, Bairro, Cidade e Estado do cliente.",
        icon: "warning",
      });
      inputRuaCliente.focus();
      return;
    }

    mostrarSpinner("3. Analisando crédito...");
    await esperar(tempoLimite);

    let resultado;
    try {
      resultado = await simularAnaliseCredito(
        inputNomeCliente.value,
        selecionarPlanoCliente.value,
      );
      mostrarSpinner(`${resultado}`);
      await esperar(tempoLimite);
    } catch (err) {
      mostrarSpinner(`${err}`);
      await esperar(tempoLimite);
      esconderSpinner();
      return;
    }

    // Etapa 4: gerando avatar
    mostrarSpinner("4. Gerando avatar...");
    await esperar(tempoLimite);

    function gerarAvatar(nome) {
      return `https://ui-avatars.com/api/?name=${encodeURIComponent(nome)}`;
    }

    const usuarioDaSessao = sessionStorage.getItem("usuario");
    const clienteNovo = {
      id: inputID.value || Date.now().toString(),
      nome: inputNomeCliente.value,
      email: inputEmailCliente.value,
      plano: selecionarPlanoCliente.value,
      usuario: usuarioDaSessao,
      CEP: inputCEP.value,
      rua: inputRuaCliente.value,
      bairro: inputBairroCliente.value,
      cidade: inputCidadeCliente.value,
      UF: inputEstadoCliente.value,
      avatar: gerarAvatar(inputNomeCliente.value),
    };

    if (inputID.value) {
      cadastroClientesCompleto = cadastroClientesCompleto.map((cliente) =>
        cliente.id === inputID.value ? clienteNovo : cliente,
      );
      await mostrarSpinner("Cliente alterado com sucesso!");
    } else {
      cadastroClientesCompleto = [
        ...cadastroClientesCompleto,
        clienteNovo,
      ].sort((a, b) => a.nome.localeCompare(b.nome));
      await mostrarSpinner("Cliente cadastrado com sucesso!");
    }

    localStorage.setItem(
      "clientes_db",
      JSON.stringify(cadastroClientesCompleto),
    );
    fecharFormularioCliente();
    listarCards();
  } catch (err) {
    esconderSpinner();
    alert(err);
  } finally {
    esconderSpinner();
    ativarBotoesCadastro();
  }
};

botaoSalvarCliente.addEventListener("click", salvarCadastroCliente);

function preencherFormularioParaEdicao(cliente) {
  inputID.value = cliente.id;
  inputNomeCliente.value = cliente.nome;
  inputEmailCliente.value = cliente.email;
  selecionarPlanoCliente.value = cliente.plano;
  inputCEP.value = cliente.CEP;
  inputRuaCliente.value = cliente.rua;
  inputBairroCliente.value = cliente.bairro;
  inputCidadeCliente.value = cliente.cidade;
  inputEstadoCliente.value = cliente.UF;

  displayClientes.style.display = "flex";
  botaoFecharCliente.focus();
}

function listarCards(lista = cadastroClientesCompleto) {
  cardCliente.innerHTML = "";
  lista.forEach((cliente) => {
    const card = document.createElement("div");
    card.id = cliente.id;
    card.classList.add("card-cliente");
    switch (cliente.plano) {
      case "Gold":
        card.classList.add("plano-gold");
        break;
      case "Silver":
        card.classList.add("plano-silver");
        break;
      case "Bronze":
        card.classList.add("plano-bronze");
        break;
    }

    card.innerHTML = `
      <img src="${cliente.avatar}" alt="Avatar" 
           onerror="this.src='/placeholder.jpg'">
      <h3>Nome: ${cliente.nome}</h3>
      <h3>Email: ${cliente.email}</h3>
      <h3>${cliente.plano}</h3>
     
     <button class="expandir" type="button">+</button>
    `;

    const botaoRemoverCliente = document.createElement("button");
    botaoRemoverCliente.classList.add("botaoRemover");
    botaoRemoverCliente.textContent = "Remover";
    botaoRemoverCliente.addEventListener("click", () => {
      removerCliente(cliente.id);
    });
    card.appendChild(botaoRemoverCliente);

    const botaoExpandir = card.querySelector(".expandir");
    botaoExpandir.addEventListener("click", () => {
      card.classList.toggle("expandido");

      if (card.classList.contains("expandido")) {
        botaoExpandir.textContent = "-";
        const detalhes = document.createElement("div");
        detalhes.classList.add("detalhes-cliente");

        detalhes.innerHTML = `
          <h3>CEP: ${cliente.CEP}</h3>
          <h3>Rua: ${cliente.rua}</h3>
          <h3>Bairro: ${cliente.bairro}</h3>
          <h3>Cidade: ${cliente.cidade}</h3>
          <h3>UF: ${cliente.UF}</h3>
          <h3>Usuário: ${cliente.usuario}</h3>
        `;

        const botaoAlterar = document.createElement("button");
        botaoAlterar.textContent = "Alterar dados";
        botaoAlterar.classList.add("botaoAlterar");
        botaoAlterar.addEventListener("click", () => {
          preencherFormularioParaEdicao(cliente);
          detalhes.remove();
          card.classList.remove("expandido");
          botaoExpandir.textContent = "+";
        });

        detalhes.appendChild(botaoAlterar);
        card.appendChild(detalhes);
      } else {
        const detalhes = card.querySelector(".detalhes-cliente");
        if (detalhes) {
          detalhes.remove();
          botaoExpandir.textContent = "+";
        }
      }
    });

    cardCliente.appendChild(card);
  });
}

buscarClientesPorNome.addEventListener("input", (e) => {
  const clientesASeremBuscados = e.target.value.toLowerCase();
  const clientesFiltrados = cadastroClientesCompleto.filter((lista) => {
    return lista.nome.toLowerCase().startsWith(clientesASeremBuscados);
  });
  listarCards(clientesFiltrados);
});
buscarClientesPorVendedor.addEventListener("input", (e) => {
  const clientesASeremBuscados = e.target.value.toLowerCase();
  const clientesFiltrados = cadastroClientesCompleto.filter((lista) => {
    return lista.usuario.toLowerCase().startsWith(clientesASeremBuscados);
  });
  listarCards(clientesFiltrados);
});

function limparBusca() {
  buscarClientesPorNome.value = "";
  buscarClientesPorVendedor.value = "";
  listarCards();
}

botaoLimparBusca.addEventListener("click", limparBusca);

function removerCliente(id) {
  const cardRemover = document.getElementById(`${id}`);
  if (cardRemover) {
    cardRemover.remove();
  }

  cadastroClientesCompleto = cadastroClientesCompleto.filter(
    (cliente) => cliente.id !== id,
  );
  localStorage.setItem("clientes_db", JSON.stringify(cadastroClientesCompleto));
}

const sair = (e) => {
  e.preventDefault();
  sessionStorage.removeItem("usuario");
  // window.location.href = "index.html";
  location.reload();
};

botaoSair.addEventListener("click", sair);

function mostrarPrograma() {
  containerLogin.style.display = "none";
  headerContainer.style.display = "block";
  usuarioLogadoDiv.style.display = "flex";
  clientes.style.display = "flex";
  cabecalhoClientesContainer.style.display = "flex";

  formularioCadastrarCliente.style.display = "flex";
  cardsClientes.style.display = "flex";

  footerContainer.style.display = "block";

  const usuarioLogado = sessionStorage.getItem("usuario");
  usuarioLogadoParagrafo.textContent = `Operador(a) atual: ${usuarioLogado}`;
  listarCards();
}

window.addEventListener("DOMContentLoaded", () => {
  const usuarioLogado = sessionStorage.getItem("usuario");
  if (usuarioLogado) {
    mostrarPrograma();
  }
});

function mostrarSpinner(mensagem) {
  return new Promise((resolve) => {
    spinner.style.display = "flex";
    spinnerText.textContent = mensagem;
    if (mensagem.includes("aprovado")) {
      spinnerText.style.color = "green";
    } else if (mensagem.includes("não aprovado")) {
      spinnerText.style.color = "red";
    } else {
      spinnerText.style.color = "";
    }
    if (
      mensagem === "Cliente cadastrado com sucesso!" ||
      mensagem === "Cliente alterado com sucesso!"
    ) {
      if (loader) loader.style.display = "none";
      const botaoConfirmarCadastro = document.createElement("button");
      botaoConfirmarCadastro.textContent = "OK";
      botaoConfirmarCadastro.addEventListener("click", () => {
        esconderSpinner();
        resolve();
      });
      spinner.appendChild(botaoConfirmarCadastro);
    } else {
      if (loader) loader.style.display = "block";
    }
  });
}

function esconderSpinner() {
  spinner.style.display = "none";
  const existeBotaoOk = spinner.querySelector("button");
  if (existeBotaoOk) {
    existeBotaoOk.remove();
  }
}
