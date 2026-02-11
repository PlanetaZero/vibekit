import React, { useState, useEffect } from 'react';
import { X, Download, Smartphone } from 'lucide-react';
import { Button } from './button';
import { cn } from '@/lib/utils';
import { useInstallPWA } from '@/hooks/useInstallPWA';

export function InstallBanner() {
  const { canInstall, isInstalled, install } = useInstallPWA();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    if (isInstalled) {
      setIsVisible(false);
      return;
    }

    if (!canInstall) {
      setIsVisible(false);
      return;
    }

    // Verificar si el banner fue cerrado previamente
    const dismissed = localStorage.getItem('install-banner-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed, 10);
      const daysSinceDismissed = (Date.now() - dismissedTime) / (1000 * 60 * 60 * 24);
      // Mostrar de nuevo después de 7 días
      if (daysSinceDismissed < 7) {
        setIsVisible(false);
        return;
      }
    }

    setIsVisible(true);
  }, [canInstall, isInstalled]);

  const handleInstall = async () => {
    const success = await install();
    if (success) {
      setIsVisible(false);
    }
  };

  const handleDismiss = () => {
    setIsVisible(false);
    localStorage.setItem('install-banner-dismissed', Date.now().toString());
  };

  // No mostrar si ya está instalada o no puede instalarse
  if (isInstalled || !isVisible || !canInstall) {
    return null;
  }

  return (
    <div
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50 p-4 bg-gradient-to-r from-cyan-500/10 via-indigo-500/10 to-purple-500/10",
        "border-t border-primary/20 backdrop-blur-md shadow-lg",
        "animate-in slide-in-from-bottom duration-300"
      )}
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1">
          <div className="p-2 bg-primary/20 rounded-lg">
            <Smartphone className="w-5 h-5 text-primary" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-sm text-foreground">
              Instala VibeKit
            </h3>
            <p className="text-xs text-muted-foreground">
              Accede rápidamente desde tu pantalla de inicio. Funciona offline y más rápido.
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button
            onClick={handleInstall}
            size="sm"
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Download className="w-4 h-4 mr-2" />
            Instalar
          </Button>
          <button
            onClick={handleDismiss}
            className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            aria-label="Cerrar"
          >
            <X className="w-4 h-4 text-muted-foreground" />
          </button>
        </div>
      </div>
    </div>
  );
}

