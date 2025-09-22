import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Upload, MapPin, Camera, FileSpreadsheet, Map as MapIcon } from "lucide-react";
import Papa from "papaparse";
import { useToast } from "@/hooks/use-toast";

interface DataPoint {
  lat: number;
  lng: number;
  precisao: number;
  id: string;
}

interface DataUploadProps {
  onDataUpdate: (data: DataPoint[]) => void;
}

const DataUpload = ({ onDataUpdate }: DataUploadProps) => {
  const [dataPoints, setDataPoints] = useState<DataPoint[]>([]);
  const csvInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();


  const handleCSVUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const csvData = results.data as any[];
        const allPoints: DataPoint[] = csvData
          .filter((row) => row.lat && row.long && row.precisao)
          .map((row, index) => ({
            lat: parseFloat(row.lat),
            lng: parseFloat(row.long),
            precisao: parseFloat(row.precisao),
            id: `csv-${Date.now()}-${index}`,
          }));

        const filteredPoints = allPoints.filter(point => point.precisao > 70);
        
        setDataPoints(filteredPoints);
        onDataUpdate(filteredPoints);
        
        toast({
          title: "Sucesso",
          description: `${filteredPoints.length} pontos válidos importados (precisão > 70%)! ${allPoints.length - filteredPoints.length} pontos filtrados.`,
        });
      },
      error: () => {
        toast({
          title: "Erro",
          description: "Erro ao processar o arquivo CSV. Verifique se contém as colunas: lat, long, precisao",
          variant: "destructive",
        });
      },
    });
  };

  const generateMap = () => {
    if (dataPoints.length === 0) {
      toast({
        title: "Aviso",
        description: "Faça upload de um arquivo CSV primeiro.",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* CSV Upload */}
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-coffee-medium" />
            Upload de Dados CSV
          </CardTitle>
          <CardDescription>
            Faça upload de um arquivo CSV com colunas 'lat', 'long' e 'precisao'
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleCSVUpload}
            />
            <Button
              variant="outline"
              onClick={() => csvInputRef.current?.click()}
              className="flex-1"
            >
              <Upload className="h-4 w-4 mr-2" />
              Selecionar Arquivo CSV
            </Button>
            <Button onClick={generateMap} disabled={dataPoints.length === 0}>
              <MapIcon className="h-4 w-4 mr-2" />
              Gerar Mapa
            </Button>
          </div>
          <div className="text-sm text-muted-foreground">
            <p>O CSV deve conter as colunas:</p>
            <ul className="list-disc list-inside ml-4">
              <li><strong>lat</strong> - Latitude</li>
              <li><strong>long</strong> - Longitude</li>
              <li><strong>precisao</strong> - Valor percentual (0-100)</li>
            </ul>
            <p className="mt-2 text-amber-600">
              Apenas registros com precisão maior que 70% serão exibidos no mapa.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Data Summary */}
      {dataPoints.length > 0 && (
        <Card className="bg-gradient-earth shadow-soft">
          <CardHeader>
            <CardTitle>Dados Processados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-coffee-dark">
              {dataPoints.length} pontos válidos
            </div>
            <p className="text-coffee-medium">
              Precisão maior que 70% - Prontos para visualização no mapa
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DataUpload;