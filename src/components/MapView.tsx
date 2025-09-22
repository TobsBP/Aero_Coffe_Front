import { useEffect, useRef, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Map, Thermometer, Layers, MapPin } from "lucide-react";

// Fix leaflet default markers
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png",
  iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png",
});

interface DataPoint {
  lat: number;
  lng: number;
  precisao: number;
  id: string;
}

interface MapViewProps {
  dataPoints: DataPoint[];
}

// Custom marker icons
const healthyIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-green.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const diseaseIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const MapView = ({ dataPoints }: MapViewProps) => {
  const mapRef = useRef<any>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const heatmapLayerRef = useRef<any>(null);

  const center = dataPoints.length > 0 
    ? [dataPoints[0].lat, dataPoints[0].lng] as [number, number]
    : [-15.7942, -47.8822] as [number, number]; // Default to Brasília

  // Efeito para gerenciar o heatmap
  useEffect(() => {
    if (!mapRef.current || dataPoints.length === 0) return;

    const map = mapRef.current;

    if (showHeatmap) {
      // Remover heatmap existente
      if (heatmapLayerRef.current) {
        map.removeLayer(heatmapLayerRef.current);
      }

      // Criar dados do heatmap baseado na precisão
      const heatData = dataPoints.map(point => [
        point.lat, 
        point.lng, 
        point.precisao / 100 // Normalizar precisão para 0-1
      ]);

      // Criar nova camada de heatmap
      const HeatmapLayer = (L as any).heatLayer(heatData, {
        radius: 20,
        blur: 15,
        maxZoom: 17,
      });

      heatmapLayerRef.current = HeatmapLayer;
      HeatmapLayer.addTo(map);
    } else {
      // Remover heatmap se não estiver sendo mostrado
      if (heatmapLayerRef.current) {
        map.removeLayer(heatmapLayerRef.current);
        heatmapLayerRef.current = null;
      }
    }

    return () => {
      if (heatmapLayerRef.current) {
        map.removeLayer(heatmapLayerRef.current);
      }
    };
  }, [showHeatmap, dataPoints]);

  // Determinar ícone baseado na precisão
  const getMarkerIcon = (precisao: number) => {
    return precisao >= 85 ? healthyIcon : diseaseIcon;
  };

  const getPrecisionColor = (precisao: number) => {
    if (precisao >= 90) return "text-green-600";
    if (precisao >= 80) return "text-yellow-600";
    return "text-red-600";
  };

  if (dataPoints.length === 0) {
    return (
      <Card className="shadow-soft">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Map className="h-5 w-5 text-coffee-medium" />
            Mapa de Calor
          </CardTitle>
          <CardDescription>
            Adicione coordenadas para visualizar o mapa
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12 text-muted-foreground">
            <Map className="h-16 w-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg">Nenhum dado disponível</p>
            <p>Adicione coordenadas GPS para gerar o mapa de calor</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-soft">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-coffee-medium" />
              Mapa Interativo - Análise por IA
            </CardTitle>
            <CardDescription>
              {dataPoints.length} pontos válidos (precisão &gt; 70%)
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant={showHeatmap ? "default" : "outline"}
              size="sm"
              onClick={() => setShowHeatmap(!showHeatmap)}
            >
              <Layers className="h-4 w-4 mr-2" />
              {showHeatmap ? "Pontos" : "Heatmap"}
            </Button>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                Baixa Precisão
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                Alta Precisão
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="h-[500px] rounded-lg overflow-hidden shadow-soft">
          <MapContainer
            center={center}
            zoom={10}
            style={{ height: "100%", width: "100%" }}
            ref={mapRef}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {!showHeatmap && dataPoints.map((point) => (
              <Marker
                key={point.id}
                position={[point.lat, point.lng]}
                icon={getMarkerIcon(point.precisao)}
              >
                <Popup className="custom-popup">
                  <div className="p-3 min-w-[250px]">
                    <div className="mb-3">
                      <h3 className="font-semibold text-coffee-dark flex items-center gap-2">
                        <MapPin className="h-4 w-4" />
                        Ponto de Análise
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        Lat: {point.lat.toFixed(6)}, Lng: {point.lng.toFixed(6)}
                      </p>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="bg-muted/50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium">Precisão da IA:</span>
                          <span className={`font-bold ${getPrecisionColor(point.precisao)}`}>
                            {point.precisao.toFixed(1)}%
                          </span>
                        </div>
                        
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${
                              point.precisao >= 90 ? 'bg-green-500' :
                              point.precisao >= 80 ? 'bg-yellow-500' : 'bg-red-500'
                            }`}
                            style={{ width: `${point.precisao}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
                        point.precisao >= 85 
                          ? "bg-green-100 text-green-800" 
                          : "bg-red-100 text-red-800"
                      }`}>
                        {point.precisao >= 85 ? "Alta Confiança" : "Baixa Confiança"}
                      </div>
                      
                      <div className="text-xs text-muted-foreground">
                        <p>Processado: {new Date().toLocaleDateString("pt-BR")}</p>
                        <p>ID: {point.id}</p>
                      </div>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </CardContent>
    </Card>
  );
};

export default MapView;