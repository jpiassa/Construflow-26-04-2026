// ============================================================
// masks.ts — Máscaras e validações para formulários Construflow
// Evolution Empreendimentos
// ============================================================

const onlyDigits = (v: string): string => v.replace(/\D/g, '');

// ─── Telefone Fixo: (00) 0000-0000 — máx 10 dígitos ──────
export function maskTelefoneFixo(value: string): string {
  const d = onlyDigits(value).slice(0, 10);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
}
export function isValidTelefoneFixo(v: string): boolean {
  return onlyDigits(v).length === 10;
}

// ─── Telefone Celular: (00) 00000-0000 — máx 11 dígitos ──
export function maskTelefoneCelular(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (!d) return '';
  if (d.length <= 2) return `(${d}`;
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
export function isValidTelefoneCelular(v: string): boolean {
  return onlyDigits(v).length === 11;
}

// ─── CPF: 000.000.000-00 — máx 11 dígitos ────────────────
export function maskCPF(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (!d) return '';
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}
export function isValidCPF(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += parseInt(d[i]) * (10 - i);
  let rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  if (rest !== parseInt(d[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += parseInt(d[i]) * (11 - i);
  rest = (sum * 10) % 11;
  if (rest === 10 || rest === 11) rest = 0;
  return rest === parseInt(d[10]);
}

// ─── CNI: 000.000.000-00 — máx 11 dígitos ────────────────
export function maskCNI(value: string): string {
  return maskCPF(value);
}
export function isValidCNI(v: string): boolean {
  return onlyDigits(v).length === 11;
}

// ─── CNPJ: 00.000.000/0000-00 — máx 14 dígitos ───────────
export function maskCNPJ(value: string): string {
  const d = onlyDigits(value).slice(0, 14);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  if (d.length <= 12) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}/${d.slice(8, 12)}-${d.slice(12)}`;
}
export function isValidCNPJ(v: string): boolean {
  return onlyDigits(v).length === 14;
}

// ─── CEP: 00.000-000 — máx 8 dígitos ─────────────────────
export function maskCEP(value: string): string {
  const d = onlyDigits(value).slice(0, 8);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}-${d.slice(5)}`;
}
export function isValidCEP(v: string): boolean {
  return onlyDigits(v).length === 8;
}

// ─── CNO da Obra: 00.000.00000-00 — máx 12 dígitos ───────
export function maskCNO(value: string): string {
  const d = onlyDigits(value).slice(0, 12);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 10) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 10)}-${d.slice(10)}`;
}
export function isValidCNO(v: string): boolean {
  return onlyDigits(v).length === 12;
}

// ─── Data: dd/mm/aaaa — máx 8 dígitos ────────────────────
export function maskData(value: string): string {
  const d = onlyDigits(value).slice(0, 8);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}
export function isValidData(value: string): boolean {
  const d = onlyDigits(value);
  if (d.length !== 8) return false;
  const day = parseInt(d.slice(0, 2));
  const month = parseInt(d.slice(2, 4));
  const year = parseInt(d.slice(4, 8));
  if (month < 1 || month > 12) return false;
  if (day < 1) return false;
  if (year < 1900 || year > 2100) return false;
  const daysInMonth = new Date(year, month, 0).getDate();
  return day <= daysInMonth;
}
export function dataToISO(value: string): string {
  const d = onlyDigits(value);
  if (d.length !== 8) return '';
  return `${d.slice(4, 8)}-${d.slice(2, 4)}-${d.slice(0, 2)}`;
}
export function isoToData(value: string): string {
  if (!value) return '';
  const parts = value.split('-');
  if (parts.length !== 3) return value;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

// ─── PIS/PASEP: 000.00000.00-0 — máx 11 dígitos ──────────
export function maskPIS(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (!d) return '';
  if (d.length <= 3) return d;
  if (d.length <= 8) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 10) return `${d.slice(0, 3)}.${d.slice(3, 8)}.${d.slice(8)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 8)}.${d.slice(8, 10)}-${d.slice(10)}`;
}
export function isValidPIS(v: string): boolean {
  return onlyDigits(v).length === 11;
}

// ─── Numeração: ponto milhar + vírgula decimal (2 casas) ─
export function maskNumeracao(value: string): string {
  let v = value.replace(/[^\d,]/g, '');
  const parts = v.split(',');
  let intPart = parts[0];
  const decPart = parts.length > 1 ? parts[1].slice(0, 2) : null;
  intPart = intPart.replace(/^0+(\d)/, '$1') || '0';
  intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (decPart !== null) return `${intPart},${decPart}`;
  return intPart;
}
export function numeracaoToNumber(value: string): number {
  if (!value) return 0;
  return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0;
}
export function numberToNumeracao(value: number, decimals = 2): string {
  return value.toLocaleString('pt-BR', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

// ─── Moeda: formato monetário pt-BR ───────────────────────
export function maskMoeda(value: string): string {
  const d = onlyDigits(value).slice(0, 15);
  if (!d || d === '0') return '';
  const num = parseInt(d, 10);
  return (num / 100).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}
export function moedaToNumber(value: string): number {
  if (!value) return 0;
  return parseFloat(value.replace(/\./g, '').replace(',', '.')) || 0;
}

// ─── Percentual: 000,00 ───────────────────────────────────
export function maskPercentual(value: string): string {
  let v = value.replace(/[^\d,]/g, '');
  const parts = v.split(',');
  if (parts.length > 2) v = parts[0] + ',' + parts.slice(1).join('');
  if (v.includes(',')) {
    const [int, dec] = v.split(',');
    return `${int.slice(0, 3)},${dec.slice(0, 2)}`;
  }
  return v.slice(0, 3);
}

// ─── Matrícula: 0001 ──────────────────────────────────────
export function maskMatricula(value: string): string {
  return onlyDigits(value).slice(0, 4).padStart(4, '0');
}
export function generateMatricula(existingCodes: string[]): string {
  const max = existingCodes.reduce((acc, code) => {
    const n = parseInt(onlyDigits(code) || '0', 10);
    return Math.max(acc, n);
  }, 0);
  return String(max + 1).padStart(4, '0');
}

// ─── RG / Identidade: 00.000.000-0 ───────────────────────
export function maskRG(value: string): string {
  const d = onlyDigits(value).slice(0, 9);
  if (!d) return '';
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}-${d.slice(8)}`;
}

// ─── CTPS Número: 7 dígitos ───────────────────────────────
export function maskCTPSNumero(value: string): string {
  return onlyDigits(value).slice(0, 7);
}

// ─── CTPS Série: 4 dígitos ────────────────────────────────
export function maskCTPSSerie(value: string): string {
  return onlyDigits(value).slice(0, 4);
}

// ─── Agência bancária: 0000-0 (com dígito verificador) ───
// Formato: até 4 dígitos + hífen + 1 dígito verificador
export function maskAgencia(value: string): string {
  const d = onlyDigits(value).slice(0, 5);
  if (!d) return '';
  if (d.length <= 4) return d;
  return `${d.slice(0, 4)}-${d.slice(4)}`;
}
export function isValidAgencia(v: string): boolean {
  return onlyDigits(v).length >= 4 && onlyDigits(v).length <= 5;
}

// ─── Conta bancária: 00000000-0 (com dígito verificador) ─
// Formato: até 10 dígitos + hífen + 1 dígito verificador
export function maskConta(value: string): string {
  const d = onlyDigits(value).slice(0, 11);
  if (!d) return '';
  if (d.length <= 1) return d;
  return `${d.slice(0, -1)}-${d.slice(-1)}`;
}
export function isValidConta(v: string): boolean {
  return onlyDigits(v).length >= 5;
}

// ─── Arredondamento correto ───────────────────────────────
export function arredondar(value: number, casas = 2): number {
  const factor = Math.pow(10, casas);
  return Math.round((value + Number.EPSILON) * factor) / factor;
}

// ─── Validação obrigatório ────────────────────────────────
export function isRequired(value: string): boolean {
  return value.trim().length > 0;
}

// ─── Mensagens de erro padrão ─────────────────────────────
export const errorMessages = {
  required: 'Campo obrigatório',
  telefoneFixo: 'Telefone inválido — use (00) 0000-0000',
  telefoneCelular: 'Celular inválido — use (00) 00000-0000',
  cpf: 'CPF inválido — use 000.000.000-00',
  cni: 'CNI inválido — use 000.000.000-00',
  cnpj: 'CNPJ inválido — use 00.000.000/0000-00',
  cep: 'CEP inválido — use 00.000-000',
  cno: 'CNO inválido — use 00.000.00000-00',
  data: 'Data inválida — use dd/mm/aaaa',
  pis: 'PIS/PASEP inválido — use 000.00000.00-0',
  agencia: 'Agência inválida — use 0000-0',
  conta: 'Conta inválida — use 00000000-0',
  numeracao: 'Numeração inválida',
};
