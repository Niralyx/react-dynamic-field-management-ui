import type {
  CustomFieldDefinition,
  FieldTypedValue,
} from "../types/customFields.types";

/**
 * Safely evaluates simple arithmetic expressions referencing sibling field keys,
 * e.g. "base_salary + annual_bonus" or "contract_months * monthly_rate".
 */
export function evaluateFormulaExpression(
  expression: string | undefined,
  values: Record<string, FieldTypedValue>,
): number | string | null {
  if (!expression || !expression.trim()) return null;

  const trimmed = expression.trim();
  const tokens = trimmed.match(/[A-Za-z_][A-Za-z0-9_]*|\d+(?:\.\d+)?|[+\-*/()]/g);
  if (!tokens || tokens.length === 0) return null;

  const resolved: string[] = tokens.map((tok) => {
    if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(tok)) {
      const val = values[tok];
      const num = Number(val ?? 0);
      return Number.isNaN(num) ? "0" : String(num);
    }
    return tok;
  });

  // Shunting-yard RPN evaluator for +, -, *, /, parentheses
  const output: Array<number | string> = [];
  const ops: string[] = [];
  const precedence: Record<string, number> = { "+": 1, "-": 1, "*": 2, "/": 2 };

  for (const tok of resolved) {
    if (!Number.isNaN(Number(tok))) {
      output.push(Number(tok));
    } else if (tok === "(") {
      ops.push(tok);
    } else if (tok === ")") {
      while (ops.length > 0 && ops[ops.length - 1] !== "(") {
        const op = ops.pop();
        if (op) output.push(op);
      }
      ops.pop();
    } else if (tok in precedence) {
      while (
        ops.length > 0 &&
        ops[ops.length - 1] !== "(" &&
        (precedence[ops[ops.length - 1]] ?? 0) >= precedence[tok]
      ) {
        const op = ops.pop();
        if (op) output.push(op);
      }
      ops.push(tok);
    }
  }
  while (ops.length > 0) {
    const op = ops.pop();
    if (op && op !== "(") output.push(op);
  }

  const stack: number[] = [];
  for (const item of output) {
    if (typeof item === "number") {
      stack.push(item);
    } else {
      const b = stack.pop() ?? 0;
      const a = stack.pop() ?? 0;
      if (item === "+") stack.push(a + b);
      else if (item === "-") stack.push(a - b);
      else if (item === "*") stack.push(a * b);
      else if (item === "/") stack.push(b === 0 ? 0 : a / b);
    }
  }

  const result = stack[0];
  if (result === undefined || Number.isNaN(result)) return 0;
  return Math.round(result * 100) / 100;
}

export function getComputedFieldValue(
  field: CustomFieldDefinition,
  values: Record<string, FieldTypedValue>,
  recordIndex = 104,
): FieldTypedValue {
  if (field.type === "formula" || field.type === "calculated") {
    return evaluateFormulaExpression(field.config.formulaExpression, values);
  }
  if (field.type === "autonumber") {
    const prefix = field.config.autoNumberPrefix || "ORG-";
    return `${prefix}${String(recordIndex).padStart(4, "0")}`;
  }
  return values[field.key] ?? null;
}
