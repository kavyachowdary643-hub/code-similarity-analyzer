// Python code analysis - normalization, tokenization, AST-like comparison
// Runs entirely client-side with custom parsing

interface Token {
  type: string;
  value: string;
}

interface ASTNode {
  type: string;
  children: ASTNode[];
  depth: number;
}

// Remove comments and normalize whitespace
function stripComments(code: string): string {
  const lines = code.split('\n');
  const result: string[] = [];
  let inMultiline = false;
  let multiDelim = '';

  for (const line of lines) {
    let processed = line;

    if (inMultiline) {
      const endIdx = processed.indexOf(multiDelim);
      if (endIdx !== -1) {
        processed = processed.substring(endIdx + 3);
        inMultiline = false;
      } else {
        continue;
      }
    }

    // Remove triple-quote docstrings/comments
    for (const delim of ['"""', "'''"]) {
      const first = processed.indexOf(delim);
      if (first !== -1) {
        const second = processed.indexOf(delim, first + 3);
        if (second !== -1) {
          processed = processed.substring(0, first) + processed.substring(second + 3);
        } else {
          processed = processed.substring(0, first);
          inMultiline = true;
          multiDelim = delim;
        }
      }
    }

    // Remove single-line comments
    const hashIdx = processed.indexOf('#');
    if (hashIdx !== -1) {
      // Check it's not inside a string
      let inStr = false;
      let strChar = '';
      for (let i = 0; i < hashIdx; i++) {
        if (!inStr && (processed[i] === '"' || processed[i] === "'")) {
          inStr = true;
          strChar = processed[i];
        } else if (inStr && processed[i] === strChar && processed[i - 1] !== '\\') {
          inStr = false;
        }
      }
      if (!inStr) {
        processed = processed.substring(0, hashIdx);
      }
    }

    const trimmed = processed.trimEnd();
    if (trimmed.length > 0) {
      result.push(trimmed);
    }
  }
  return result.join('\n');
}

// Normalize variable names to generic tokens
function normalizeVariables(code: string): string {
  const pythonKeywords = new Set([
    'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await',
    'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
    'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is',
    'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try',
    'while', 'with', 'yield', 'print', 'range', 'len', 'int', 'str',
    'float', 'list', 'dict', 'set', 'tuple', 'input', 'type', 'self',
    'super', 'open', 'enumerate', 'zip', 'map', 'filter', 'sorted',
    'reversed', 'sum', 'min', 'max', 'abs', 'round', 'isinstance',
    'append', 'extend', 'pop', 'remove', 'insert', 'index', 'count',
    'sort', 'reverse', 'keys', 'values', 'items', 'get', 'update',
    'join', 'split', 'strip', 'replace', 'find', 'format', 'upper',
    'lower', 'startswith', 'endswith', '__init__', '__str__', '__repr__',
    '__name__', '__main__',
  ]);

  const builtins = new Set(['print', 'range', 'len', 'int', 'str', 'float', 'input', 'type', 'isinstance', 'super', 'open', 'enumerate', 'zip', 'map', 'filter', 'sorted', 'reversed', 'sum', 'min', 'max', 'abs', 'round']);

  const varMap = new Map<string, string>();
  let varCounter = 1;
  let funcCounter = 1;

  // Identify function names first
  const funcNames = new Set<string>();
  const funcDefRegex = /def\s+([a-zA-Z_]\w*)/g;
  let match;
  while ((match = funcDefRegex.exec(code)) !== null) {
    funcNames.add(match[1]);
  }

  // Identify class names
  const classNames = new Set<string>();
  const classDefRegex = /class\s+([a-zA-Z_]\w*)/g;
  while ((match = classDefRegex.exec(code)) !== null) {
    classNames.add(match[1]);
  }

  const getToken = (name: string): string => {
    if (pythonKeywords.has(name) || builtins.has(name)) return name;
    if (varMap.has(name)) return varMap.get(name)!;

    let token: string;
    if (funcNames.has(name)) {
      token = `func${funcCounter++}`;
    } else if (classNames.has(name)) {
      token = `Class${varCounter}`;
      varCounter++;
    } else {
      token = `var${varCounter++}`;
    }
    varMap.set(name, token);
    return token;
  };

  // Replace identifiers
  const result = code.replace(/\b([a-zA-Z_]\w*)\b/g, (match) => {
    if (pythonKeywords.has(match) || builtins.has(match)) return match;
    return getToken(match);
  });

  return result;
}

// Generate structural tokens from code
function tokenize(code: string): Token[] {
  const tokens: Token[] = [];
  const lines = code.split('\n');

  for (const line of lines) {
    const indent = line.length - line.trimStart().length;
    const trimmed = line.trim();

    if (!trimmed) continue;

    // Structural tokens
    if (trimmed.startsWith('def ')) tokens.push({ type: 'FUNC_DEF', value: 'def' });
    else if (trimmed.startsWith('class ')) tokens.push({ type: 'CLASS_DEF', value: 'class' });
    else if (trimmed.startsWith('if ')) tokens.push({ type: 'IF', value: 'if' });
    else if (trimmed.startsWith('elif ')) tokens.push({ type: 'ELIF', value: 'elif' });
    else if (trimmed.startsWith('else:')) tokens.push({ type: 'ELSE', value: 'else' });
    else if (trimmed.startsWith('for ')) tokens.push({ type: 'FOR', value: 'for' });
    else if (trimmed.startsWith('while ')) tokens.push({ type: 'WHILE', value: 'while' });
    else if (trimmed.startsWith('return ') || trimmed === 'return') tokens.push({ type: 'RETURN', value: 'return' });
    else if (trimmed.startsWith('try:')) tokens.push({ type: 'TRY', value: 'try' });
    else if (trimmed.startsWith('except')) tokens.push({ type: 'EXCEPT', value: 'except' });
    else if (trimmed.startsWith('finally:')) tokens.push({ type: 'FINALLY', value: 'finally' });
    else if (trimmed.startsWith('with ')) tokens.push({ type: 'WITH', value: 'with' });
    else if (trimmed.startsWith('import ') || trimmed.startsWith('from ')) tokens.push({ type: 'IMPORT', value: 'import' });
    else if (trimmed.includes('=') && !trimmed.includes('==')) tokens.push({ type: 'ASSIGN', value: '=' });
    else if (trimmed.includes('(')) tokens.push({ type: 'CALL', value: 'call' });
    else tokens.push({ type: 'STMT', value: 'stmt' });

    // Track operators
    if (trimmed.includes('+')) tokens.push({ type: 'OP_ADD', value: '+' });
    if (trimmed.includes('-') && !trimmed.startsWith('#')) tokens.push({ type: 'OP_SUB', value: '-' });
    if (trimmed.includes('*')) tokens.push({ type: 'OP_MUL', value: '*' });
    if (trimmed.includes('/')) tokens.push({ type: 'OP_DIV', value: '/' });
    if (trimmed.includes('==')) tokens.push({ type: 'OP_EQ', value: '==' });
    if (trimmed.includes('!=')) tokens.push({ type: 'OP_NEQ', value: '!=' });
    if (trimmed.includes('<=')) tokens.push({ type: 'OP_LTE', value: '<=' });
    if (trimmed.includes('>=')) tokens.push({ type: 'OP_GTE', value: '>=' });

    tokens.push({ type: 'INDENT', value: String(indent) });
  }

  return tokens;
}

// Build pseudo-AST from indentation structure
function buildAST(code: string): ASTNode {
  const lines = code.split('\n').filter(l => l.trim());
  const root: ASTNode = { type: 'MODULE', children: [], depth: -1 };
  const stack: ASTNode[] = [root];

  for (const line of lines) {
    const indent = line.length - line.trimStart().length;
    const trimmed = line.trim();
    let type = 'STMT';

    if (trimmed.startsWith('def ')) type = 'FUNC_DEF';
    else if (trimmed.startsWith('class ')) type = 'CLASS_DEF';
    else if (trimmed.startsWith('if ')) type = 'IF';
    else if (trimmed.startsWith('elif ')) type = 'ELIF';
    else if (trimmed.startsWith('else:')) type = 'ELSE';
    else if (trimmed.startsWith('for ')) type = 'FOR';
    else if (trimmed.startsWith('while ')) type = 'WHILE';
    else if (trimmed.startsWith('return')) type = 'RETURN';
    else if (trimmed.startsWith('try:')) type = 'TRY';
    else if (trimmed.startsWith('except')) type = 'EXCEPT';
    else if (trimmed.includes('=') && !trimmed.includes('==')) type = 'ASSIGN';
    else if (trimmed.includes('(')) type = 'CALL';

    const node: ASTNode = { type, children: [], depth: indent };

    // Find parent
    while (stack.length > 1 && stack[stack.length - 1].depth >= indent) {
      stack.pop();
    }

    stack[stack.length - 1].children.push(node);
    stack.push(node);
  }

  return root;
}

// Flatten AST to sequence of types for comparison
function flattenAST(node: ASTNode): string[] {
  const result: string[] = [node.type];
  for (const child of node.children) {
    result.push(...flattenAST(child));
  }
  result.push('END_' + node.type);
  return result;
}

// LCS-based similarity
function lcsLength(a: string[], b: string[]): number {
  const m = a.length;
  const n = b.length;
  // Use space-optimized LCS
  let prev = new Array(n + 1).fill(0);
  let curr = new Array(n + 1).fill(0);

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        curr[j] = prev[j - 1] + 1;
      } else {
        curr[j] = Math.max(prev[j], curr[j - 1]);
      }
    }
    [prev, curr] = [curr, prev];
    curr.fill(0);
  }

  return prev[n];
}

export interface AnalysisResult {
  similarity: number;
  normalizedCode1: string;
  normalizedCode2: string;
  structuralTokens1: Token[];
  structuralTokens2: Token[];
  astSequence1: string[];
  astSequence2: string[];
  verdict: 'original' | 'suspicious' | 'plagiarized';
}

export function analyzeCode(code1: string, code2: string): AnalysisResult {
  // Step 1: Strip comments
  const clean1 = stripComments(code1);
  const clean2 = stripComments(code2);

  // Step 2: Normalize variables
  const norm1 = normalizeVariables(clean1);
  const norm2 = normalizeVariables(clean2);

  // Step 3: Tokenize
  const tokens1 = tokenize(norm1);
  const tokens2 = tokenize(norm2);

  // Step 4: Build AST and flatten
  const ast1 = buildAST(clean1);
  const ast2 = buildAST(clean2);
  const seq1 = flattenAST(ast1);
  const seq2 = flattenAST(ast2);

  // Step 5: Compute similarities
  // Token sequence similarity
  const tokenTypes1 = tokens1.map(t => t.type);
  const tokenTypes2 = tokens2.map(t => t.type);
  const tokenLCS = lcsLength(tokenTypes1, tokenTypes2);
  const tokenSim = (2 * tokenLCS) / (tokenTypes1.length + tokenTypes2.length);

  // AST structural similarity
  const astLCS = lcsLength(seq1, seq2);
  const astSim = (2 * astLCS) / (seq1.length + seq2.length);

  // Weighted combination
  const similarity = Math.round((astSim * 0.6 + tokenSim * 0.4) * 100);

  let verdict: 'original' | 'suspicious' | 'plagiarized';
  if (similarity >= 70) verdict = 'plagiarized';
  else if (similarity >= 40) verdict = 'suspicious';
  else verdict = 'original';

  return {
    similarity,
    normalizedCode1: norm1,
    normalizedCode2: norm2,
    structuralTokens1: tokens1,
    structuralTokens2: tokens2,
    astSequence1: seq1,
    astSequence2: seq2,
    verdict,
  };
}
