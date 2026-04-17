const resultEl = document.getElementById("result");
const historyEl = document.getElementById("history");
const buttons = document.querySelectorAll(".buttons button");
const modeToggle = document.getElementById("modeToggle");
const copyBtn = document.getElementById("copyBtn");
const pasteBtn = document.getElementById("pasteBtn");

let expression = "";
let history = JSON.parse(localStorage.getItem("calcHistory")) || [];
let justEvaluated = false;

//..
function updateDisplay() {
    resultEl.textContent = expression || "0";
}

function renderHistory() {
    historyEl.innerHTML = history.map(h => `<div>${h}</div>`).join("");
}

function addHistory(entry) {
    history.unshift(entry);
    history = history.slice(0, 2);
    localStorage.setItem("calcHistory", JSON.stringify(history));
    renderHistory();
}

function clearHistory() {
    history = [];
    localStorage.removeItem("calcHistory");
    renderHistory();
}

renderHistory();

//..

function tokenize(expr) {
    return expr.match(/(\d+\.?\d*|\+|\-|\*|\/|\(|\)|\^)/g);
}

function precedence(op) {
    if (op === "+" || op === "-") return 1;
    if (op === "*" || op === "/") return 2;
    if (op === "^") return 3;
    return 0;
}

function applyOp(a, b, op) {
    a = parseFloat(a);
    b = parseFloat(b);

    if (op === "+") return a + b;
    if (op === "-") return a - b;
    if (op === "*") return a * b;
    if (op === "/") {
        if (b === 0) throw "Divide by zero";
        return a / b;
    }
    if (op === "^") return Math.pow(a, b);
}

function evaluate(expr) {
    const tokens = tokenize(expr);
    if (!tokens) throw "Invalid";

    const values = [];
    const ops = [];

    for (let t of tokens) {
        if (!isNaN(t)) {
            values.push(t);
        } else if (t === "(") {
            ops.push(t);
        } else if (t === ")") {
            while (ops.length && ops[ops.length - 1] !== "(") {
                let op = ops.pop();
                let b = values.pop();
                let a = values.pop();
                values.push(applyOp(a, b, op));
            }
            ops.pop();
        } else {
            while (
                ops.length &&
                precedence(ops[ops.length - 1]) >= precedence(t)
            ) {
                let op = ops.pop();
                let b = values.pop();
                let a = values.pop();
                values.push(applyOp(a, b, op));
            }
            ops.push(t);
        }
    }

    while (ops.length) {
        let op = ops.pop();
        let b = values.pop();
        let a = values.pop();
        values.push(applyOp(a, b, op));
    }

    return values[0];
}

//..

function handleInput(val) {
    try {
        if (val === "AC") {
            expression = "";
            clearHistory();
            justEvaluated = false;

        } else if (val === "⌫") {
            expression = expression.slice(0, -1);

        } else if (val === "=") {
            if (!expression) return;
            const res = evaluate(expression);
            addHistory(`${expression} = ${res}`);
            expression = res.toString();
            justEvaluated = true;

        } else if (val === "√") {
            if (!expression) return;
            const res = evaluate(expression);
            if (res < 0) throw "Invalid root";
            expression = Math.sqrt(res).toString();

        } else if (val === "x²") {
            if (!expression) return;
            const res = evaluate(expression);
            expression = Math.pow(res, 2).toString();

        } else if (val === "%") {
            if (!expression) return;
            const res = evaluate(expression);
            expression = (res / 100).toString();

        } else if (val === "+/-") {
            if (!expression) return;
            const res = evaluate(expression);
            expression = (-res).toString();

        } else {
            
            if (justEvaluated) {
                if ("+-*/".includes(val)) {
                    expression += val;
                } else {
                    expression = val;
                }
                justEvaluated = false;
            } else {
                expression += val;
            }
        }

    } catch (e) {
        expression = "Error";
    }

    updateDisplay();
}

//..

buttons.forEach(btn => {
    btn.addEventListener("click", () => handleInput(btn.textContent));
});

//..

document.addEventListener("keydown", e => {
    if ("0123456789.+-*/()".includes(e.key)) handleInput(e.key);
    if (e.key === "Enter") handleInput("=");
    if (e.key === "Backspace") handleInput("⌫");
    if (e.key === "Escape") handleInput("AC");
});

//..

modeToggle.onclick = () => document.body.classList.toggle("dark");


copyBtn.onclick = () => {
    const text = resultEl.textContent;

    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text);
    } else {
        const tempInput = document.createElement("textarea");
        tempInput.value = text;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand("copy");
        document.body.removeChild(tempInput);
    }
};


pasteBtn.onclick = async () => {
    try {
        let text = "";

        if (navigator.clipboard && window.isSecureContext) {
            text = await navigator.clipboard.readText();
        } else {
            text = prompt("Paste your value here:");
        }

        if (text && /^[0-9+\-*/().^ ]+$/.test(text)) {
            expression += text;
            updateDisplay();
        }
    } catch {
        alert("Paste not allowed by browser");
    }
};