const PAGINA_SUCESSO = "paginaSucesso.html";

const formulario = document.querySelector(".registro-form");
const nome = document.querySelector("#nome");
const nascimento = document.querySelector("#nascimento");
const cpf = document.querySelector("#cpf");
const email = document.querySelector("#email");
const telefone = document.querySelector("#telefone");
const termos = document.querySelector("#termos");
const termosErro = document.getElementById("termos-erro");

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

formulario.noValidate = true;


function configurarValidacao(campo, validar) {
    const erro = document.getElementById(`${campo.id}-erro`);
    const sucesso = document.getElementById(`${campo.id}-sucesso`);
    let espera;

    function limparAvisos() {
        clearTimeout(espera);
        erro.hidden = true;
        sucesso.hidden = true;
        campo.removeAttribute("aria-invalid");
    }

    function checar(obrigatorio = false) {
        limparAvisos();

        const vazio = !campo.value.trim();
        if (vazio && !obrigatorio) return false;

        const valido = !vazio && validar();
        erro.hidden = valido;
        sucesso.hidden = !valido;
        campo.setAttribute("aria-invalid", String(!valido));
        return valido;
    }

    campo.addEventListener("input", () => {
        limparAvisos();
        if (campo.value.trim()) espera = setTimeout(checar, 500);
    });
    campo.addEventListener("blur", () => checar());
    formulario.addEventListener("reset", limparAvisos);

    return checar;
}


function aplicarMascara(campo, limite, formatar) {
    campo.addEventListener("input", () => {
        const digitado = campo.value;
        const formatado = formatar(digitado.replace(/\D/g, "").slice(0, limite));
        if (digitado === formatado) return;

        const digitosAteCursor = digitado.slice(0, campo.selectionStart).replace(/\D/g, "").length;
        campo.value = formatado;

        let cursor = 0;
        let digitosPercorridos = 0;
        while (cursor < formatado.length && digitosPercorridos < digitosAteCursor) {
            if (/\d/.test(formatado[cursor])) digitosPercorridos++;
            cursor++;
        }
        campo.setSelectionRange(cursor, cursor);
    });
}

function telefoneValido(valor) {
  
    return /^\d{10,11}$/.test(valor.replace(/\D/g, ""));
}

function cpfValido(valor) {
    const digitos = valor.replace(/\D/g, "");
    if (digitos.length !== 11 || /^(\d)\1{10}$/.test(digitos)) return false;

   
    for (const quantidade of [9, 10]) {
        let soma = 0;
        for (let i = 0; i < quantidade; i++) {
            soma += Number(digitos[i]) * (quantidade + 1 - i);
        }
        if ((soma * 10) % 11 % 10 !== Number(digitos[quantidade])) return false;
    }
    return true;
}

function nascimentoValido(valor) {
    if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) return false;

    const [dia, mes, ano] = valor.split("/").map(Number);
    const data = new Date(0);
    data.setFullYear(ano, mes - 1, dia); 
    data.setHours(0, 0, 0, 0);

    return ano > 0
        && data.getFullYear() === ano
        && data.getMonth() === mes - 1
        && data.getDate() === dia   
        && data <= new Date();     
}


nome.addEventListener("input", () => {
    const valor = nome.value.normalize("NFC").replace(/[^\p{L}\p{M} ]/gu, "");
    if (nome.value !== valor) nome.value = valor;
});

aplicarMascara(telefone, 11, digitos => digitos
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/^(\(\d{2}\) \d)(\d{8})$/, "$1 $2"));

aplicarMascara(cpf, 11, digitos => digitos.match(/\d{1,3}/g)?.join(".") ?? "");

aplicarMascara(nascimento, 8, digitos => digitos.replace(
    /^(\d{2})(\d{1,2})(\d{1,4})?$/,
    (_, dia, mes, ano) => ano ? `${dia}/${mes}/${ano}` : `${dia}/${mes}`
));


const validadores = [
    configurarValidacao(email, () => emailRegex.test(email.value.trim()) && !email.validity.typeMismatch),
    configurarValidacao(telefone, () => telefoneValido(telefone.value)),
    configurarValidacao(cpf, () => cpfValido(cpf.value)),
    configurarValidacao(nascimento, () => nascimentoValido(nascimento.value)),
];


function limparTermos() {
    termosErro.hidden = true;
    termos.removeAttribute("aria-invalid");
}

function validarTermos() {
    limparTermos();
    if (termos.checked) return true;

    termosErro.hidden = false;
    termos.setAttribute("aria-invalid", "true");
    return false;
}

termos.addEventListener("change", () => {
    if (termos.checked) limparTermos();
});
formulario.addEventListener("reset", limparTermos);

window.addEventListener("unload", function() {});

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();


    const resultados = [...validadores.map(checar => checar(true)), validarTermos()];

    if (resultados.every(Boolean)) {
        window.location.replace(PAGINA_SUCESSO);
    }

    formulario.querySelector('[aria-invalid="true"]')?.focus();
});
