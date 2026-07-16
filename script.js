const display = document.getElementById('display');
const formulaDiv = document.getElementById('formula');
const indRad = document.getElementById('ind-rad');
const indDeg = document.getElementById('ind-deg');

let currentInput = '0';
let formula = '';
let isRadian = true;
let lastActionWasEqual = false;

// Visual click wave (ripple) effects on all buttons
document.querySelectorAll('button').forEach(btn => {
    btn.addEventListener('click', function(e) {
        let rip = document.createElement('span');
        rip.classList.add('ripple');
        this.appendChild(rip);
        
        let rect = this.getBoundingClientRect();
        rip.style.left = `${e.clientX - rect.left}px`;
        rip.style.top = `${e.clientY - rect.top}px`;

        setTimeout(() => rip.remove(), 400);
    });
});

function toggleAngleMode() {
    isRadian = !isRadian;
    if (isRadian) {
        indRad.classList.add('active');
        indDeg.classList.remove('active');
    } else {
        indDeg.classList.add('active');
        indRad.classList.remove('active');
    }
}

function clearAll() {
    currentInput = '0';
    formula = '';
    updateScreen();
}

function backspace() {
    if (lastActionWasEqual) {
        clearAll();
        return;
    }
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateScreen();
}

function appendValue(val) {
    if (lastActionWasEqual) {
        currentInput = (val === '.') ? '0.' : val;
        formula = '';
        lastActionWasEqual = false;
    } else {
        if (currentInput === '0' && val !== '.') {
            currentInput = val;
        } else {
            if (val === '.' && currentInput.includes('.')) return;
            currentInput += val;
        }
    }
    updateScreen();
}

function appendFunc(funcName) {
    if (lastActionWasEqual) {
        formula = funcName;
        currentInput = '0';
        lastActionWasEqual = false;
    } else {
        if (currentInput !== '0') {
            formula += currentInput + '×' + funcName;
        } else {
            formula += funcName;
        }
        currentInput = '0';
    }
    updateScreen();
}

function appendOp(op) {
    if (lastActionWasEqual) {
        formula = currentInput + op;
        currentInput = '0';
        lastActionWasEqual = false;
    } else {
        formula += currentInput + op;
        currentInput = '0';
    }
    updateScreen();
}

function updateScreen() {
    display.textContent = currentInput;
    formulaDiv.textContent = formula;
}

function evaluateMath() {
    try {
        let fullExpr = formula + currentInput;
        if (!fullExpr) return;

        let parsedExpr = fullExpr
            .replace(/×/g, '*')
            .replace(/÷/g, '/')
            .replace(/π/g, 'Math.PI')
            .replace(/e/g, 'Math.E')
            .replace(/(\d+)%/g, '($1*0.01)');

        parsedExpr = parsedExpr.replace(/fact\((\d+)\)/g, (_, n) => {
            let num = parseInt(n);
            let fact = 1;
            for (let i = 2; i <= num; i++) fact *= i;
            return fact;
        });

        const angleFactor = isRadian ? 1 : Math.PI / 180;

        parsedExpr = parsedExpr.replace(/sin\(([^)]+)\)/g, (_, a) => `Math.sin((${a}) * ${angleFactor})`);
        parsedExpr = parsedExpr.replace(/cos\(([^)]+)\)/g, (_, a) => `Math.cos((${a}) * ${angleFactor})`);
        parsedExpr = parsedExpr.replace(/tan\(([^)]+)\)/g, (_, a) => `Math.tan((${a}) * ${angleFactor})`);

        parsedExpr = parsedExpr.replace(/ln\(([^)]+)\)/g, 'Math.log($1)');
        parsedExpr = parsedExpr.replace(/log\(([^)]+)\)/g, 'Math.log10($1)');
        parsedExpr = parsedExpr.replace(/sqrt\(([^)]+)\)/g, 'Math.sqrt($1)');

        while (parsedExpr.includes('^')) {
            parsedExpr = parsedExpr.replace(/([0-9.]+|\([^)]+\))\^([0-9.]+|\([^)]+\))/g, 'Math.pow($1,$2)');
        }

        const evalResult = Function(`"use strict"; return (${parsedExpr})`)();

        if (isNaN(evalResult) || !isFinite(evalResult)) {
            currentInput = 'Error';
        } else {
            currentInput = Number(evalResult.toFixed(10)).toString();
        }

        formula = fullExpr + '=';
        lastActionWasEqual = true;
        updateScreen();
    } catch (err) {
        currentInput = 'Error';
        updateScreen();
    }
}

// Physical Keyboard Binder
window.addEventListener('keydown', (e) => {
    if (e.key >= '0' && e.key <= '9') appendValue(e.key);
    if (e.key === '.') appendValue('.');
    if (e.key === '+') appendOp('+');
    if (e.key === '-') appendOp('-');
    if (e.key === '*') appendOp('×');
    if (e.key === '/') appendOp('÷');
    if (e.key === '(') appendValue('(');
    if (e.key === ')') appendValue(')');
    if (e.key === 'Enter') evaluateMath();
    if (e.key === 'Backspace') backspace();
    if (e.key === 'Escape') clearAll();
});