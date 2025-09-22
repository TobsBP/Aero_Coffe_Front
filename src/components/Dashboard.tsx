import { useState } from "react";
import Header from "./Header";
import DataUpload from "./DataUpload";
import MapView from "./MapView";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BarChart3, Database, Map, Upload } from "lucide-react";

interface DataPoint {
  lat: number;
  lng: number;
  precisao: number;
  id: string;
}

const Dashboard = () => {
  const [dataPoints, setDataPoints] = useState<DataPoint[]>([]);
  const [showMap, setShowMap] = useState(false);

  const handleDataUpdate = (data: DataPoint[]) => {
    setDataPoints(data);
    if (data.length > 0) {
      setShowMap(true);
    }
  };

  const generateHeatmap = () => {
    if (dataPoints.length === 0) {
      return;
    }
    setShowMap(true);
  };

  const totalPoints = dataPoints.length;
  const highPrecisionPoints = dataPoints.filter(p => p.precisao >= 85).length;
  const lowPrecisionPoints = totalPoints - highPrecisionPoints;
  const averageAccuracy = totalPoints > 0 ? 
    (dataPoints.reduce((sum, point) => sum + point.precisao, 0) / totalPoints).toFixed(1) : 0;

  return (
    <div className="min-h-screen bg-gradient-earth">
      <Header />

      <div className="container mx-auto px-4 py-8 space-y-8">
        {/* Statistics Cards */}
        {dataPoints.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <Database className="h-8 w-8 text-coffee-medium" />
                  <div>
                    <p className="text-2xl font-bold text-coffee-dark">{totalPoints}</p>
                    <p className="text-sm text-muted-foreground">Pontos Válidos</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-green-600">{highPrecisionPoints}</p>
                    <p className="text-sm text-muted-foreground">Alta Precisão</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center">
                    <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-red-600">{lowPrecisionPoints}</p>
                    <p className="text-sm text-muted-foreground">Baixa Precisão</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-8 w-8 text-coffee-medium" />
                  <div>
                    <p className="text-2xl font-bold text-coffee-dark">
                      {averageAccuracy}%
                    </p>
                    <p className="text-sm text-muted-foreground">Precisão Média</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Main Content */}
        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Coleta de Dados
            </TabsTrigger>
            <TabsTrigger value="map" className="flex items-center gap-2">
              <Map className="h-4 w-4" />
              Visualização
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <DataUpload onDataUpdate={handleDataUpdate} />
            
            {dataPoints.length > 0 && !showMap && (
              <Card className="shadow-coffee border-coffee-medium/20">
                <CardHeader className="text-center">
                  <CardTitle>Dados Prontos para Análise</CardTitle>
                  <CardDescription>
                    {dataPoints.length} pontos coletados. Gere o mapa de calor para visualizar.
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-center">
                  <Button onClick={generateHeatmap} size="lg" className="bg-gradient-hero shadow-coffee">
                    <BarChart3 className="h-5 w-5 mr-2" />
                    Gerar Mapa de Calor
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="map" className="space-y-6">
            <MapView dataPoints={dataPoints} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Dashboard;