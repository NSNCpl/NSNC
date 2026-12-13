/* Uzupełnij wyłącznie konfiguracją publicznej aplikacji Firebase Web.
 * Klucze Firebase Web nie są hasłami; dostęp zabezpieczają firestore.rules.
 * Bez tych wartości portal działa w trybie demonstracyjnym (localStorage).
 */
window.APP_CONFIG = {
  firebase: {
    apiKey: "", authDomain: "", projectId: "", storageBucket: "",
    messagingSenderId: "", appId: ""
  },
  teamEmails: ["zespol@example.pl"], // Zastąp maksymalnie czterema adresami zespołu.
  teamEmail: "zespol@example.pl", // Adres do wysyłki zdjęć i kontaktu.
  notify: { url: "" }, // Adres Workera; pozostaw pusty do czasu wdrożenia.
  publicBaseUrl: ""
};
