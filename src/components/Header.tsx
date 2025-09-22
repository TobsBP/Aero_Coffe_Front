import { Coffee, Leaf } from "lucide-react";

const Header = () => {
  return (
    <header className="bg-black shadow-coffee border-b border-coffee-medium/20">
      <div className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Coffee className="h-8 w-8 text-primary-foreground" />
              <Leaf className="h-5 w-5 text-accent absolute -top-1 -right-1" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-primary-foreground">
                Aero Café
              </h1>
              <p className="text-primary-foreground/80 text-sm">
                Monitoramento de doenças em folhas de café
              </p>
            </div>
          </div>
          <div className="hidden md:flex items-center gap-4 text-primary-foreground/80 text-sm">
            <span>Sistema de Análise Agrícola</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;