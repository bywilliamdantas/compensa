// Configuração pública do app Web do Firebase. Não é senha: o acesso aos dados é controlado pelas regras do Firestore.
window.FIREBASE = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: ""
};
// Chave de site do reCAPTCHA Enterprise (App Check). Também é pública. Sem ela a IA não responde.
window.RECAPTCHA = "";
// Modelos do Firebase AI Logic, do preferido ao reserva. Se um sair do ar ou atingir o limite, o app tenta o próximo.
window.MODELOS = ["gemini-4-hydrogen", "gemini-3.8-flash", "gemini-3.5-flash-lite"];
