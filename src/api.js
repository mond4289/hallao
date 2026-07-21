/**
 * api.js — ຈຸດດຽວທີ່ຕິດຕໍ່ Apps Script backend ທັງໝົດ
 * ວາງໄຟລ໌ນີ້ໄວ້ໃນ src/api.js ຂອງໂປຣເຈັກ React
 *
 * ສຳຄັນ: ໃຊ້ Content-Type: 'text/plain;charset=utf-8' (ບໍ່ແມ່ນ 'application/json')
 * ເພື່ອຫຼີກລ່ຽງບໍ່ໃຫ້ browser ສົ່ງ CORS preflight (OPTIONS request) ໄປຫາ Apps Script
 * ເພາະ Apps Script Web App ບໍ່ຮອງຮັບ preflight — ຖ້າສົ່ງແບບ application/json ຈະ error ທັນທີ
 */

const API_URL = 'https://script.google.com/macros/s/AKfycbz75JrCM4yJNcX0ZZBIcDQVqE4VTIDKWrPYZ8ZIS1g1FKm3xqAUvfY1kvTk1nv75Lg_/exec'

async function callApi(action, params = {}) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({ action, ...params }),
  });
  const data = await res.json();
  return data; // { success: true/false, ...ຂໍ້ມູນ }
}

/* ---------------- ບັນຊີຜູ້ໃຊ້ ---------------- */
export const register = (p) => callApi('register', p);
// p = { username, password, firstName, lastName, gender, age }

export const checkUsername = (username) => callApi('checkUsername', { username });

export const login = (username, password) => callApi('login', { username, password });

export const verifyIdentity = (p) => callApi('verifyIdentity', p);
// p = { username, firstName, lastName, gender, age }

export const resetPassword = (username, newPassword) =>
  callApi('resetPassword', { username, newPassword });

export const updateProfile = (p) => callApi('updateProfile', p);
// p = { userId, firstName, lastName, gender, age, avatarUrl }

/* ---------------- ຂໍ້ມູນບົດຮຽນ ---------------- */
// moduleName = 'alphabet' | 'vocab' | 'sentence' | 'typing'
export const getLevels = (moduleName) => callApi('getLevels', { module: moduleName });

/* ---------------- ຄວາມຄືບໜ້າ Alphabet/Vocab/Sentence ---------------- */
export const getProgress = (userId, moduleName) =>
  callApi('getProgress', { userId, module: moduleName });

export const saveProgress = (userId, moduleName, level, stars) =>
  callApi('saveProgress', { userId, module: moduleName, level, stars });

/* ---------------- ຄວາມຄືບໜ້າ ຝຶກພິມ ---------------- */
export const getTypingProgress = (userId) => callApi('getTypingProgress', { userId });

export const saveTypingResult = (userId, level, timeMs) =>
  callApi('saveTypingResult', { userId, level, timeMs });


/* ============================================================
   ຕົວຢ່າງການໃຊ້ໃນ component:

   import { login, getLevels } from './api';

   async function handleLogin(username, password){
     const res = await login(username, password);
     if(res.success){
       localStorage.setItem('user', JSON.stringify(res.user));
       // ໄປໜ້າ home
     } else if(res.error === 'WRONG_PASSWORD'){
       // ສະແດງ error ລະຫັດຜ່ານຜິດ
     } else if(res.error === 'USER_NOT_FOUND'){
       // ສະແດງ error ບໍ່ພົບບັນຊີ
     }
   }

   async function loadAlphabetLevels(){
     const res = await getLevels('alphabet');
     if(res.success) setLevels(res.levels); // [{level:1, items:[...]}, {level:2, items:[...]}]
   }
   ============================================================ */
