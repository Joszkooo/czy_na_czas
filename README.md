# Czy na czas?

Jednoekranowa strona, która odpowiada na jedno pytanie: **czy dziś przyszła wypłata?**
Pracownicy mogą dopisywać dzisiejszą wymówkę zarządu.

## Uruchomienie

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run test     # testy logiki kalendarzowej
npm run build    # build produkcyjny
```

## Docker

Zbudowanie i uruchomienie aplikacji produkcyjnej:

```bash
docker compose up --build -d
```

Aplikacja będzie dostępna pod adresem <http://localhost:3000>. Stan z `data/db.json`
jest przechowywany w nazwanym wolumenie `czy_na_czas_app_data`, więc przetrwa wymianę
kontenera. Logi i zatrzymanie usługi:

```bash
docker compose logs -f app
docker compose down
```

Port hosta można zmienić bez edycji pliku Compose, np. w PowerShellu:

```powershell
$env:PORT=8080; docker compose up --build -d
```

Usunięcie również zapisanych danych wymaga jawnego użycia `docker compose down -v`.

## Jak liczony jest werdykt

`lib/payday.ts` to czysta funkcja bez I/O:

1. Nominalny dzień wypłaty (`payDay`) jest przycinany do długości miesiąca — 31 w lutym to 28.
2. Jeśli wypada w weekend lub polskie święto (łącznie z ruchomymi: Wielkanoc, Boże Ciało, Zesłanie Ducha Św.), termin **cofa się** do poprzedniego dnia roboczego — tak jak realnie działa przelew.
3. Werdykt:
   - ktoś kliknął „Wpłynęła!" dzisiaj → **TAK**
   - dziś jest termin, brak potwierdzenia → **DZIŚ POWINNA**
   - po terminie → **NIE**, z licznikiem dni zwłoki
   - przed terminem → **JESZCZE NIE**, z odliczaniem

Dzień „dzisiaj" liczony jest zawsze w strefie `Europe/Warsaw`, niezależnie od strefy serwera.

Usuwanie w UI jest za oknem potwierdzenia — nie ma logowania, więc każdy może usunąć każdy wpis.

## Dane

Wszystko siedzi w `data/db.json`:

```json
{ "payDay": 10, "confirmations": { "2026-08-19": true }, "excuses": [] }
```

Zmiana dnia wypłaty = edycja `payDay` w tym pliku. Zapisy idą przez kolejkę w `lib/db.ts`
i lądują na dysku atomowo (zapis do pliku tymczasowego + `rename`), więc dwa równoległe
requesty się nie nadpiszą.

**Uwaga przy deployu:** plikowy zapis nie zadziała na platformach z read-only filesystem
(np. Vercel). Tam trzeba podmienić `lib/db.ts` na bazę — reszta kodu nie musi się zmieniać.

## API

| Metoda | Ścieżka | Ciało | Opis |
|---|---|---|---|
| `GET` | `/api/excuses` | — | Lista wymówek, najnowsze pierwsze |
| `POST` | `/api/excuses` | `{ text, author? }` | Dodaje wymówkę na dzisiaj (max 280 zn.; pusty autor → „Anonim") |
| `POST` | `/api/payday` | `{ confirmed: boolean }` | Ustawia/cofa potwierdzenie wypłaty na dzisiaj |
| `DELETE` | `/api/excuses/{id}` | — | Usuwa wymówkę (`204`), `404` gdy id nie istnieje |
