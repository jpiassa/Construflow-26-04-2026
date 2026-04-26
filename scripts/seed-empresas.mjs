/**
 * Limpa a coleção 'empresas' mantendo/criando apenas "Juliano Piassa".
 *
 * Uso:
 *   node scripts/seed-empresas.mjs <email> <senha>
 *
 * Exemplo:
 *   node scripts/seed-empresas.mjs jpiassa@gmail.com SuaSenha123
 */
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import {
  getFirestore,
  collection,
  getDocs,
  deleteDoc,
  addDoc,
  doc,
} from 'firebase/firestore';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const config  = require('../firebase-applet-config.json');

const [,, email, password] = process.argv;
if (!email || !password) {
  console.error('Uso: node scripts/seed-empresas.mjs <email> <senha>');
  process.exit(1);
}

const app  = initializeApp(config);
const auth = getAuth(app);
const db   = getFirestore(app, config.firestoreDatabaseId);

const JULIANO = {
  razao:         'Juliano Piassa',
  fantasia:      'Juliano Piassa',
  cnpj:          '',
  ramo:          '',
  responsavel:   'Juliano Piassa',
  tipo:          'Colaborador',
  ativo:         true,
  score:         0,
  colaboradores: [],
  createdAt:     new Date().toISOString(),
};

async function main() {
  console.log(`Autenticando como ${email}...`);
  await signInWithEmailAndPassword(auth, email, password);
  console.log('Autenticado.');

  const col  = collection(db, 'empresas');
  const snap = await getDocs(col);
  const docs = snap.docs.map(d => ({ id: d.id, data: d.data() }));
  console.log(`Documentos na coleção: ${docs.length}`);

  const existente = docs.find(d =>
    (d.data.razao    || '').toLowerCase().includes('juliano piassa') ||
    (d.data.fantasia || '').toLowerCase().includes('juliano piassa') ||
    (d.data.nome     || '').toLowerCase().includes('juliano piassa')
  );

  const paraRemover = docs.filter(d => d !== existente);
  for (const d of paraRemover) {
    await deleteDoc(doc(db, 'empresas', d.id));
    console.log(`  Deletado: [${d.id}] ${d.data.razao || d.data.fantasia || d.data.nome || '(sem nome)'}`);
  }

  if (existente) {
    console.log(`  Mantido:  [${existente.id}] ${existente.data.razao || existente.data.fantasia || existente.data.nome}`);
  } else {
    const ref = await addDoc(col, JULIANO);
    console.log(`  Criado:   [${ref.id}] Juliano Piassa`);
  }

  console.log('\nConcluído. Coleção "empresas" contém apenas Juliano Piassa.');
  process.exit(0);
}

main().catch(err => {
  console.error('Erro:', err.message || err);
  process.exit(1);
});
