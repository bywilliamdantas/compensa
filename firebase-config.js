// Configuração pública do app Web do Firebase. Não é senha: o acesso aos dados é controlado pelas regras do Firestore.
window.FIREBASE = {
  apiKey: "AIzaSyBpOSl1m-BLsXBxSiLDm0dGHSxma2Xonj0",
  authDomain: "compensa-precos.firebaseapp.com",
  projectId: "compensa-precos",
  storageBucket: "compensa-precos.firebasestorage.app",
  messagingSenderId: "65465861576",
  appId: "1:65465861576:web:486b519bc0c526d668acfd"
};
// Chave de site do reCAPTCHA Enterprise (App Check). Também é pública. Sem ela a IA não responde.
window.RECAPTCHA = "6LeHrlEuAAAAAE1fxW7MwMltwoJJi6FlyuE_DkAg";
// Modelos do Firebase AI Logic, do preferido ao reserva. Se um sair do ar ou atingir o limite, o app tenta o próximo.
window.MODELOS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
