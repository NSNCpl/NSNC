# NS.NC — portal dla lokalnych mikrofirm

Statyczny portal uczniowskiego projektu społecznego: audyt widoczności (7 bloków, 29 pod-pytań / 33 pkt), formularz danych do strony, publiczny katalog, poradniki i panel zespołu. Frontend to czysty HTML/CSS/JS; nie ma bundlera ani zależności npm. Bez skonfigurowanych kluczy działa w **trybie demonstracyjnym localStorage**.

## Start lokalny i testy

```sh
npm test
python3 -m http.server 8080 --bind 0.0.0.0
```

Otwórz `http://localhost:8080`. Testy używają wyłącznie `node:test` i `node:assert` (44 testy). GitHub Actions uruchamia `npm test` na pushu i pull requeście.

> Tryb demonstracyjny nie wysyła żadnych danych do zespołu. Wyczyść dane demonstracyjne przez usunięcie kluczy `nsnc_*` z localStorage.

## Konfiguracja Firebase (przed przyjęciem prawdziwych danych)

1. Utwórz projekt Firebase bez podawania danych płatniczych, włącz Firestore w lokalizacji `europe-west3` i Authentication → E-mail/hasło. Utwórz maksymalnie cztery zweryfikowane konta zespołu ręcznie; portal nie ma publicznej rejestracji.
2. W `firebase-config.js` wklej wartości web-app: `apiKey`, `authDomain`, `projectId`, `storageBucket`, `messagingSenderId`, `appId`. Uzupełnij maksymalnie cztery adresy `teamEmails`, adres zespołu `teamEmail`, adres Workera w `notify.url` oraz `publicBaseUrl`.
3. W `firestore.rules` zamień `zespol@example.pl` na dokładnie te same adresy zespołu. Zastosuj reguły (Firebase Console → Firestore → Rules). Wdróż indeks z `firestore.indexes.json`, jeśli Firebase Console poprosi.
4. Hosting Firebase i Firebase Storage nie są używane. Zgłoszenia i firmy są w Firestore; zdjęć w dokumentach nie ma. Link do formularza zawiera 128-bitowy losowy token jako identyfikator dokumentu audytu. Reguły pozwalają użyć tokena do utworzenia i poprawienia prywatnego zgłoszenia firmy, nie udostępniają audytów ani firm oczekujących osobom publicznym. Po publikacji zespół usuwa tokeny z dokumentu publicznej firmy.
5. Reguły Firestore nie potrafią same deduplikować zgłoszeń z różnych urządzeń. W trybie demo powtórzenie nazwy i kontaktu jest pomijane; w Firestore identyfikatory są losowe, więc wielokrotne zgłoszenia tej samej osoby należy rozpoznać w kolejce zespołu.

Firebase SDK jest dociągany z publicznego CDN **tylko po wypełnieniu konfiguracji Firebase**. W pustej konfiguracji strona pozostaje lekka i nie pobiera SDK.

## Cloudflare Worker → Discord

Utwórz Worker z kodu `worker/index.js`. Dodaj zmienne/sekrety:

- `DISCORD_WEBHOOK_URL` — jako secret, webhook kanału zespołu;
- `ALLOWED_ORIGINS` — adres witryny, np. `https://twoja-domena.pl,https://www.twoja-domena.pl`.

Wpisz publiczny adres Workera z końcówką `/zgloszenie` do `APP_CONFIG.notify.url`. Powiadomienie zawiera wyłącznie nazwę firmy (maks. 80 znaków), wynik, falę i czas — **bez telefonu i e-maila**. Worker odpowiada 200 także przy niedostępnym Discordzie; zapis zgłoszenia jest niezależny od powiadomienia. Nie wpisuj webhooka Discorda do plików frontendu.

## Umami i prywatność

W `index.html` odkomentuj skrypt Umami i wpisz identyfikator witryny z instancji hostowanej w UE. Funkcja `track()` emituje zdarzenia aplikacji do `window.umami` albo `window.plausible`. Jeżeli używana instancja wymaga dodatkowego endpointu beacon, ustaw `APP_CONFIG.analyticsEndpoint`.

Formularz danych zapisuje roboczy szkic w localStorage przeglądarki (w tym kontakt), aby nie zgubić go przy utracie połączenia; wprowadź link do usuwania szkicu i instrukcję wyczyszczenia danych dla wspólnych urządzeń. Przed startem uzupełnij w stopce/kontakcie prawdziwe dane administratora, kontakt do zespołu, zasady retencji i procedurę realizacji żądań. Tekst strony jest wzorem projektu, nie poradą prawną. Nie zbieramy zdjęć w formularzu; przesyłane są pocztą elektroniczną poza Firestore.

## GitHub Pages i domena

1. Ustaw repozytorium jako publiczne i w GitHub → Settings → Pages wybierz wdrożenie z katalogu głównego gałęzi `main`. W tym projekcie nie zmieniaj aktywnej gałęzi roboczej podczas pracy.
2. Wgraj `firestore.rules` do Firebase, skonfiguruj Firebase Auth/Firestore, Umami i Workera **zanim** udostępnisz formularz. Wartości demonstracyjne `example.org` i `zespol@example.pl` zastąp własnymi.
3. Przed konfiguracją DNS edytuj `robots.txt`, `sitemap.xml`, `firebase-config.js`, `firestore.rules` oraz Umami ID pod własną domenę.
4. W Pages wpisz własną domenę. U rejestratora dodaj rekordy A apex `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` oraz CNAME `www` na `twoj-login.github.io`. Włącz „Enforce HTTPS” po propagacji DNS.
5. `404.html` jest kopią aplikacji SPA, `.nojekyll` wyłącza przetwarzanie Jekyll. Przekierowania tras działają przez hash (`#/audyt`, `#/katalog` itd.).

## Ograniczenia i kontrola przed startem

- Portal nie dostarcza usług hostingowych ani domeny firmom. Generator pobiera ZIP z `index.html` oraz opcjonalnymi zdjęciami w osobnym folderze `images/`; bez zdjęć HTML ma limit 300 kB, cała zawartość strony 1,5 MB, ZIP 2 MB. GitHub Pages hostuje wyłącznie portal, nie podstrony firm. Opcjonalny canonical wymaga wpisania adresu docelowego przez zespół.
- Obecny panel umożliwia wygenerowanie pliku i oznaczenie firmy jako opublikowanej po wpisaniu publicznego adresu. Zespół nadal musi ręcznie sprawdzić 16 punktów, przekazać plik i instrukcję; generator nie publikuje strony za firmę.
- Statystyki audytów są prywatne. W trybie produkcyjnym widok publiczny nie pokazuje ich sum ani średniej, jeśli nie ma ich lokalnie — nie ujawniamy przez to kontaktów zgłaszających.
- Hosting na GitHub Pages i dostępność Firebase/Cloudflare zależą od ich warunków, limitów i bieżącej konfiguracji. Darmowy plan/domena nie jest gwarancją niezmiennych limitów.
- Sprawdź widok na telefonie, wszystkie linki i formularze testowym zgłoszeniem, reguły bezpieczeństwa oraz alerty w konsoli przed ogłoszeniem projektu.
