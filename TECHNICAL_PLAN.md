# IsoTool - Teknisk Plan

Detta dokument beskriver den tekniska arkitekturen och planen för utvecklingen av IsoTool med Next.js.

## 1. Datastrukturer

Initialt kommer vi att använda en enkel filbaserad JSON-databas för att lagra data. Datastrukturerna nedan representerar hur objekten kommer att se ut.

### InsulationMaterial
Representerar en specifik typ av isoleringsmaterial med pris. Detta ersätter den hårdkodade `options`-arrayen.

```json
{
  "id": "mat_123",
  "type": "Öppet Bjälklag",
  "thickness": 200,
  "pricePerSqm": 156.00
}
```

### Customer
Representerar en kund.

```json
{
  "id": "cust_123",
  "name": "Företagsnamn AB",
  "contactPerson": "Anna Andersson",
  "email": "anna@foretag.se",
  "phone": "070-123 45 67"
}
```

### Project
Representerar ett isoleringsprojekt. Kopplat till en kund och kan ha en eller flera offerter.

```json
{
  "id": "proj_123",
  "customerId": "cust_123",
  "address": "Storgatan 5, Boden",
  "name": "Isolering av vind, Villa Storgatan",
  "status": "Offererad",
  "createdAt": "2025-08-06T10:00:00Z"
}
```

### Quote
Representerar en offert för ett specifikt projekt.

```json
{
  "id": "quote_123",
  "projectId": "proj_123",
  "area": 120,
  "materialId": "mat_123",
  "travelDistance": 55,
  "materialCost": 18720.00,
  "travelCost": 3000.00,
  "totalPrice": 21720.00,
  "createdAt": "2025-08-06T10:05:00Z"
}
```

## 2. API-rutter (Next.js API Routes)

API:et kommer att byggas under `/app/api/`.

### `POST /api/calculate`
Beräknar pris för en ny offert utan att spara den. Ersätter logiken som nu finns i frontend.
- **Request Body:** `{ "type": "Öppet Bjälklag", "thickness": 200, "area": 120, "address": "Storgatan 5, Boden" }`
- **Response Body:** `{ "materialCost": 18720.00, "travelCost": 3000.00, "totalPrice": 21720.00 }`

### `GET /api/materials`
Hämtar alla tillgängliga isoleringsmaterial.
- **Response Body:** `[ { "id": "mat_123", ... }, ... ]`

### Projekt-hantering (CRUD)
- `GET /api/projects`: Hämtar alla projekt.
- `POST /api/projects`: Skapar ett nytt projekt.
- `GET /api/projects/[id]`: Hämtar ett specifikt projekt.
- `PUT /api/projects/[id]`: Uppdaterar ett projekt.
- `DELETE /api/projects/[id]`: Raderar ett projekt.

### Kund-hantering (CRUD)
- `GET /api/customers`: Hämtar alla kunder.
- `POST /api/customers`: Skapar en ny kund.
...och så vidare för fullständig CRUD.

## 3. Frontend-komponenter

Komponenterna kommer att byggas i `/components` och sidorna i `/app`.

### Befintliga Komponenter att Refaktorera
- **`PriceCalculator.jsx`**: Ska anpassas för att hämta materialdata från `/api/materials` och skicka beräkningsanrop till `/api/calculate`. API-nyckeln för Google Maps ska tas bort och hanteras på serversidan.

### Nya Komponenter
- **`ProjectDashboard.jsx`**: En översiktsvy som listar alla projekt med deras status. Använder `GET /api/projects`.
- **`ProjectView.jsx`**: En detaljvy för ett enskilt projekt. Visar all information, offerter och dokumentation.
- **`ProjectForm.jsx`**: Ett formulär för att skapa och redigera projekt. Använder `POST` och `PUT` till `/api/projects`.
- **`CustomerList.jsx`**: En lista över alla kunder.
- **`CustomerForm.jsx`**: Ett formulär för att skapa och redigera kunder.
- **`Layout.jsx`**: En huvudlayout för applikationen med navigering (meny, sidofält).

## 4. Miljövariabler

En `.env.local`-fil kommer att skapas för att hantera hemligheter.
- `GOOGLE_MAPS_API_KEY`: API-nyckeln för Google Maps Distance Matrix API.
