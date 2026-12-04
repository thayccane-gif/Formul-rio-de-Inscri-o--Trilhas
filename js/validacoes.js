const formulario = document.querySelector(".registro-form");
const email = document.querySelector("#email");
const telefone = document.querySelector("#telefone");
const cpf = document.querySelector("#cpf");
const nome = document.querySelector("#nome");
const nascimento = document.querySelector("#nascimento");

const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const regexCpf = /^\d{3}\.\d{3}\.\d{3}\-\d{2}$/;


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

    function validarCampo() {
        limparAvisos();
        if (!campo.value.trim())
             return;

        const valido = validar();
        erro.hidden = valido;
        sucesso.hidden = !valido;
        campo.setAttribute("aria-invalid", String(!valido));
    }

    campo.addEventListener("input", () => {
        limparAvisos();
        if (campo.value.trim()) espera = setTimeout(validarCampo, 500);
    });

    campo.addEventListener("blur", () => {
        if (campo.value) validarCampo();
    });

    formulario.addEventListener("reset", limparAvisos);
    return validarCampo;
}

function aplicarMascara(campo, limite, formatar) {
    campo.addEventListener("input", () => {
        const valorDigitado = campo.value;
        const digitos = valorDigitado.replace(/\D/g, "").slice(0, limite);
        const formatado = formatar(digitos);

        if (valorDigitado === formatado) return;

        const digitosAteCursor = valorDigitado.slice(0, campo.selectionStart).replace(/\D/g, "").length;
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

nome.addEventListener("input", () => {
    const valor = nome.value.normalize("NFC").replace(/[^\p{L}\p{M} ]/gu, "");
    if (nome.value !== valor) nome.value = valor;
});

aplicarMascara(telefone, 11, digitos => digitos
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/^(\(\d{2}\) \d)(\d{8})$/, "$1 $2"));
aplicarMascara(cpf, 11, digitos => digitos.match(/\d{1,3}/g)?.join(".") ?? "");
aplicarMascara(nascimento, 8, digitos => digitos.replace(/^(\d{2})(\d{1,2})(\d{1,4})?$/, (_, dia, mes, ano) =>
    ano ? `${dia}/${mes}/${ano}` : `${dia}/${mes}`
));

function cpfValido(valor) {
    if (!regexCpf.test(valor.replace(/\.(\d{2})$/, "-$1"))) return false;

    const digitos = valor.replace(/\D/g, "");
    if (/^(\d)\1{10}$/.test(digitos)) return false;

    for (let quantidade = 9; quantidade <= 10; quantidade++) {
        let soma = 0;
        for (let indice = 0; indice < quantidade; indice++) {
            soma += Number(digitos[indice]) * (quantidade + 1 - indice);
        }

        const verificador = (soma * 10) % 11 % 10;
        if (verificador !== Number(digitos[quantidade])) return false;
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

const validarEmail = configurarValidacao(email, () => emailRegex.test(email.value.trim()) && !email.validity.typeMismatch);
const validarTelefone = configurarValidacao(telefone, () => /^\(\d{2}\) (?:\d{8}|\d \d{8})$/.test(telefone.value));
const validarCpf = configurarValidacao(cpf, () => cpfValido(cpf.value));
const validarNascimento = configurarValidacao(nascimento, () => nascimentoValido(nascimento.value));

formulario.addEventListener("submit", (evento) => {
    evento.preventDefault();
    validarEmail();
    validarTelefone();
    validarCpf();
    validarNascimento();
    formulario.querySelector('[aria-invalid="true"]')?.focus();
});
