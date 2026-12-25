// Optional Pages integration. No connection is made without a Web app config.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js';
import {
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js';
import {
  getFirestore,
  collection,
  getDocs,
  writeBatch,
  doc,
} from 'https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js';
let auth, db;
export async function connect(callback) {
  const app = initializeApp(window.guandanConfig, 'guandan-trainer');
  auth = getAuth(app);
  db = getFirestore(app);
  onAuthStateChanged(auth, (u) => callback(u ? { uid: u.uid, email: u.email } : null));
}
export function login() {
  return signInWithPopup(auth, new GoogleAuthProvider());
}
export function logout() {
  return signOut(auth);
}
function ref(uid) {
  return collection(db, 'guandanPlayers', uid, 'attempts');
}
export async function read(uid) {
  const sets = await getDocs(ref(uid));
  if (auth.currentUser?.uid !== uid) throw Error('User changed');
  return sets.docs.map((d) => JSON.parse(d.data().record));
}
export async function save(records, uid) {
  for (let i = 0; i < records.length; i += 100) {
    if (auth.currentUser?.uid !== uid) throw Error('User changed');
    const batch = writeBatch(db);
    for (const r of records.slice(i, i + 100)) {
      batch.set(doc(ref(uid), r.id), { record: JSON.stringify(r) });
    }
    await batch.commit();
  }
}
