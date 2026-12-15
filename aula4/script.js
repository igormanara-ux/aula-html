const servicos = [
  { nome: "Corte social", preco: 35 },
  { nome: "Barba", preco: 25 },
  { nome: "Pezinho", preco: 15 },
];

const lista = document.querySelector("#lista-servicos");
const totalTexto = document.querySelector("#total");
const botao = document.querySelector("#botao-aberto");
const resposta = document.querySelector("#resposta");

let total = 0

function criarItem(servico) {
  const item = document.createElement("li");
  item.textContent = `${servico.nome} · R$ ${servico.preco}`;

  item.addEventListener("click", () => {
    item.classList.toggle("escolhido");
    if (item.classList.contains("escolhido")) {
      total = total + servico.preco;
    } else {
      total = total - servico.preco;
    }
    totalTexto.textContent = `Total: R$ ${total}`;
  });

  return item;
}

for (const servico of servicos) {
  const item = criarItem(servico);
  lista.appendChild(item);
}

function estaAberto(hora) {
  if (hora >= 9 && hora < 20) {
    return true;
  }
  return false;
}

botao.addEventListener("click", () => {
  const agora = new Date().getHours();

  if (estaAberto(agora)) {
    resposta.textContent = "Aberto agora! Pode vir.";
  } else {
    resposta.textContent = "Fechado. Abrimos às 9h.";
  }
});