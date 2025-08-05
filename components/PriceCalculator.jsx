import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";

export default function PriceCalculator() {
  // State for form inputs
  const [selectedType, setSelectedType] = useState("");
  const [selectedThickness, setSelectedThickness] = useState("");
  const [area, setArea] = useState(10);
  const [address, setAddress] = useState("");

  // State for data fetched from API
  const [materials, setMaterials] = useState([]);
  const [calculationResult, setCalculationResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch materials on component mount
  useEffect(() => {
    const fetchMaterials = async () => {
      try {
        const response = await fetch("/api/materials");
        if (!response.ok) {
          throw new Error("Could not fetch materials");
        }
        const data = await response.json();
        setMaterials(data);
        // Set default values once materials are loaded
        if (data.length > 0) {
          const defaultType = data[0].type;
          setSelectedType(defaultType);
          const defaultThickness = data.filter(m => m.type === defaultType)[0].thickness;
          setSelectedThickness(defaultThickness);
        }
      } catch (err) {
        setError("Kunde inte ladda materialdata. Försök ladda om sidan.");
      }
    };
    fetchMaterials();
  }, []);

  const handleCalculate = async () => {
    setIsLoading(true);
    setCalculationResult(null);
    setError(null);
    try {
      const response = await fetch("/api/calculate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: selectedType,
          thickness: parseInt(selectedThickness),
          area: area,
          address: address,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Ett fel uppstod vid beräkningen.");
      }
      setCalculationResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  // Derived options for UI
  const typeOptions = [...new Set(materials.map((m) => m.type))];
  const thicknessOptions = materials
    .filter((m) => m.type === selectedType)
    .map((m) => m.thickness);

  return (
    <div className="max-w-xl mx-auto mt-10 p-6">
      <h1 className="text-3xl font-bold mb-6 text-center">Prisräknare – Lösull</h1>
      <Card className="mb-4">
        <CardContent className="space-y-6 p-6">
          {error && <p className="text-red-500 text-center">{error}</p>}
          <div>
            <label className="block mb-2 text-sm font-medium">Typ av isolering</label>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger>
                <SelectValue placeholder="Välj typ" />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((type) => (
                  <SelectItem key={type} value={type}>{type}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium">Tjocklek (mm)</label>
            <Select
              value={selectedThickness.toString()}
              onValueChange={(val) => setSelectedThickness(val)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Välj tjocklek" />
              </SelectTrigger>
              <SelectContent>
                {thicknessOptions.map((t) => (
                  <SelectItem key={t} value={t.toString()}>{t} mm</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium">Yta (m²)</label>
            <Input
              type="number"
              value={area}
              min={1}
              onChange={(e) => setArea(parseFloat(e.target.value) || 1)}
            />
          </div>
          <div>
            <label className="block mb-2 text-sm font-medium">Arbetsplatsens adress (för resekostnad)</label>
            <Input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Ex. Storgatan 5, Boden"
            />
          </div>

          <div className="flex justify-center">
             <Button onClick={handleCalculate} disabled={isLoading}>
              {isLoading ? "Beräknar..." : "Beräkna Pris"}
            </Button>
          </div>

          {calculationResult && (
            <div className="border-t pt-4 mt-4 space-y-2">
              <h3 className="text-lg font-semibold text-center">Beräknat Pris</h3>
               <p className="text-sm text-gray-600">Beräknat avstånd: {calculationResult.distance.toFixed(1)} km</p>
              <div className="text-lg space-y-1">
                <p>Materialkostnad: <strong>{calculationResult.materialCost.toFixed(2)} kr</strong></p>
                <p>Etableringskostnad: <strong>{calculationResult.travelCost.toFixed(2)} kr</strong></p>
                <p className="mt-2 text-xl">Totalt pris (exkl. moms): <strong>{calculationResult.totalPrice.toFixed(2)} kr</strong></p>
              </div>
               <div className="text-center mt-4">
                  <Button>Skicka offertförfrågan</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
