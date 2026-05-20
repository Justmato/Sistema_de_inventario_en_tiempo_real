import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, CameraOff } from 'lucide-react';
import { Button } from '../ui/Button';

interface BarcodeScannerProps {
  onScan: (code: string) => void;
  onError?: (msg: string) => void;
}

export function BarcodeScanner({ onScan, onError }: BarcodeScannerProps) {
  const [active, setActive] = useState(false);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const lastScan = useRef('');

  useEffect(() => {
    if (!active) return;

    const scanner = new Html5Qrcode('barcode-reader');
    scannerRef.current = scanner;

    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 10, qrbox: { width: 250, height: 150 } },
        (decoded) => {
          if (decoded !== lastScan.current) {
            lastScan.current = decoded;
            onScan(decoded);
          }
        },
        () => {},
      )
      .catch((err) => {
        onError?.('No se pudo acceder a la cámara');
        setActive(false);
        console.error(err);
      });

    return () => {
      scanner.stop().catch(() => {});
      scannerRef.current = null;
    };
  }, [active, onScan, onError]);

  return (
    <div className="space-y-4">
      <div
        id="barcode-reader"
        className={`rounded-xl overflow-hidden bg-brand-900 ${active ? 'block' : 'hidden'}`}
        style={{ minHeight: active ? 300 : 0 }}
      />
      {!active && (
        <div className="flex flex-col items-center justify-center py-16 bg-brand-50 rounded-xl border-2 border-dashed border-brand-200">
          <Camera className="w-12 h-12 text-brand-400 mb-4" />
          <p className="text-brand-600 font-medium">Escáner de código de barras / QR</p>
          <p className="text-sm text-brand-400 mt-1">Activa la cámara para escanear productos</p>
        </div>
      )}
      <Button
        variant={active ? 'danger' : 'primary'}
        onClick={() => setActive(!active)}
        className="w-full"
      >
        {active ? (
          <><CameraOff className="w-4 h-4" /> Detener escáner</>
        ) : (
          <><Camera className="w-4 h-4" /> Iniciar escáner</>
        )}
      </Button>
    </div>
  );
}
