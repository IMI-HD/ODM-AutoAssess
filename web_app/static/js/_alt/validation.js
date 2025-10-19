// Definiere die verschiedenen Operationen
const functionOperations = new Set(["isItemSet()"]); // Funktionsaufrufe wie isItemSet
const logicalOperations = new Set(["if", "else", "or", "and", "!=", ">=", "<=", ">", "<", "in", "not", "=="]);
const mathematicalOperations = new Set(["+", "-", "*", "/", "**", "%"]);

// Kombiniere alle Operationen in einen Set für die Validierung
const allowedOperations = new Set([
    ...mathematicalOperations,
    ...logicalOperations,
    ...functionOperations
]);

// Funktion zur Erkennung von Funktionsaufrufen (z.B. 'isItemSet')
function isFunctionCall(token) {
    return functionOperations.has(token); // Verwendung von has statt includes
}

// Validierungsfunktion
function validateText(text) {
    const tokens = tokenize(text);
    if (!tokens) return false; // Tokenisierung fehlgeschlagen

    return validateTokens(tokens);
}

// Tokenisierung des Eingabetexts
function tokenize(text) {
    const operandPattern = /"(.*?)"|Item\d+|(-?\d+(\.\d+)?)/; // Text, Item, Zahlen
    const operatorPattern = new RegExp(`(${Array.from(allowedOperations).map(op => op.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`);
    const tokenPattern = new RegExp(`(${operandPattern.source}|${operatorPattern.source}|[,():])`, 'g'); // Beachte `,` und `(`, `)` im Pattern
    const tokens = text.match(tokenPattern);
    if (!tokens) {
        alert("Tokenization failed. Please check your expression.");
        return null;
    }
    return tokens;
}

// Validierung der Tokens
function validateTokens(tokens) {
    const validationRules = [
        validateIfStatement,
        validateElseStatement,
        validateFunctionCalls,
        validateOperators,
        validateOperands
    ];

    for (const rule of validationRules) {
        const result = rule(tokens);
        if (result !== true) {
            alert(result);
            return false;
        }
    }

    return true;
}

// Regel zur Validierung von 'if'-Bedingungen
function validateIfStatement(tokens) {
    let depth = 0;
    for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].toLowerCase() === 'if') {
            depth++;
            if (tokens[i + 1] !== '(') return `Expected '(' after 'if' at token index ${i}.`;
            const closingIndex = findMatchingParen(tokens, i + 1);
            if (closingIndex === -1) return `Missing closing parenthesis for 'if' at token index ${i}.`;
            if (tokens[closingIndex + 1] !== ':') return `Expected ':' after 'if' condition at token index ${closingIndex + 1}.`;
            i = closingIndex; // Aktualisiere den Index
            depth--;
        }
    }
    return depth === 0 ? true : "Unmatched 'if' statements.";
}

// Regel zur Validierung von 'else'-Bedingungen
function validateElseStatement(tokens) {
    for (let i = 0; i < tokens.length; i++) {
        if (tokens[i].toLowerCase() === 'else') {
            if (tokens[i + 1] !== ':') return `Expected ':' after 'else' at token index ${i + 1}.`;
        }
    }
    return true;
}

// Regel zur Validierung von Funktionsaufrufen
function validateFunctionCalls(tokens) {
    for (let i = 0; i < tokens.length; i++) {
        if (isFunctionCall(tokens[i])) {
            if (tokens[i + 1] !== '(') return `Expected '(' after function call '${tokens[i]}' at token index ${i}.`;
            const closingIndex = findMatchingParen(tokens, i + 1);
            if (closingIndex === -1) return `Missing closing parenthesis for function '${tokens[i]}' at token index ${i}.`;

            // Ermitteln der Funktionsparameter zwischen der öffnenden und schließenden Klammer
            const functionParams = tokens.slice(i + 2, closingIndex);
            if (!validateFunctionParams(functionParams)) return `Invalid function parameters for '${tokens[i]}' at token index ${i}.`;
            
            i = closingIndex; // Aktualisiere den Index
        }
    }
    return true;
}

// Regel zur Validierung von Funktionsparametern
function validateFunctionParams(params) {
    const validParamPattern = /^(Item\d+|(-?\d+(\.\d+)?)|"[^"]*")$/; // Gültige Parameter sind Items, Zahlen oder Strings
    for (const param of params) {
        if (param !== ',' && !validParamPattern.test(param)) {
            return `Invalid parameter '${param}' detected.`;
        }
    }
    return true;
}

// Regel zur Validierung von Operatoren
function validateOperators(tokens) {
    const operatorTokens = Array.from(allowedOperations).filter(op => 
        // Schließe Funktionsaufrufe und Schlüsselwörter (if, else) aus
        !functionOperations.has(op) && !['if', 'else'].includes(op)
    );

    for (let i = 0; i < tokens.length; i++) {
        if (operatorTokens.includes(tokens[i])) {
            // Überprüfen, ob der Operator am Anfang oder nach einem weiteren Operator steht
            if (i === 0 || operatorTokens.includes(tokens[i - 1])) {
                return `Invalid use of operator '${tokens[i]}' at token index ${i}.`;
            }
        }
    }
    return true;
}

// Regel zur Validierung von Operanden
function validateOperands(tokens) {
    const operandPattern = /"(.*?)"|Item\d+|(-?\d+(\.\d+)?)/;

    for (let i = 0; i < tokens.length; i++) {
        // Überprüfen, ob der Token eine Klammer ist
        if (tokens[i] === '(' || tokens[i] === ')' || tokens[i] === ':' || tokens[i] === ',') {
            continue; // Klammern sind keine Operanden
        }

        // Prüfen, ob der Token in den erlaubten Operationen ist oder einem gültigen Operand entspricht
        if (!allowedOperations.has(tokens[i])) {
            if (!tokens[i].match(operandPattern)) {
                return `Unknown token detected: '${tokens[i]}' at token index ${i}.`;
            }
        }
    }
    return true;
}

// Hilfsfunktion zur Suche nach der schließenden Klammer
function findMatchingParen(tokens, startIndex) {
    let openParens = 0;
    for (let i = startIndex; i < tokens.length; i++) {
        if (tokens[i] === '(') openParens++;
        if (tokens[i] === ')') {
            openParens--;
            if (openParens === 0) return i;
        }
    }
    return -1;
}

// Beispiel für die Nutzung
// const str = "if ( Item1 == \"0\" and isItemSet(Item2) ): if ( Item3 == \"1\" and Item4 == \"1\" ): result = \"Bitte melden Sie ein Psychosomatisches Konsil an.\" else: result = \"Aktuell besteht kein Bedarf für ein Psychosomatisches Konsil.\" else: result = \"Eine Beurteilung ist noch nicht möglich.\"";
// validateText(str);
